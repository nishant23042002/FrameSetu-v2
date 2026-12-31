import { sql, type createDatabase } from "@framesetu/database";
import { verificationChecks, type CreatorReview, type StaffState, type Verification, type VerificationRequest } from "@framesetu/operations-contracts";
import { unprotect } from "./creator-account";

type Database = ReturnType<typeof createDatabase>;
export type Member = { id: string; grant_id: string; role: "owner" | "reviewer"; name: string; email: string };
type Submission = { account: string; revision: number; snapshot: string };
type Case = Submission & { submitted_at: Date; version: number; escalation: string | null; conflict: boolean };
type Decision = { actor: string; name: string; decision: "recommend" | "approved" | "changes" | "rejected";
  founder: boolean; reason: string; decided_at: Date };

export function snapshot(row: Submission, keyed: (value: string) => string) {
  const key = Buffer.from(keyed("creator-submission:" + row.account + ":" + row.revision), "hex");
  return unprotect(row.snapshot, key) as {
    review: CreatorReview; policy: string; version: string;
    authority: boolean; accurate: boolean; publication: boolean; trial: boolean;
  };
}

function normalize(value: string) {
  return value.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
}

function identity(review: CreatorReview) {
  return [review.account.name, review.business.contact, review.business.name].map(normalize);
}

async function duplicates(db: Database, account: string, review: CreatorReview, keyed: (value: string) => string) {
  const { rows } = await sql<Submission>`
    SELECT account, revision, snapshot FROM creator_auth.submissions
    WHERE account <> ${account} AND withdrawn_at IS NULL AND archived_at IS NULL AND outcome IS DISTINCT FROM 'changes'`.execute(db);
  const business = normalize(review.business.name);
  const email = review.account.email.toLowerCase();
  return rows.filter(row => {
    try {
      const other = snapshot(row, keyed).review;
      return normalize(other.business.name) === business ||
        (email && other.account.email.toLowerCase() === email) ||
        (review.contact.mobile && other.contact.mobile === review.contact.mobile);
    } catch {
      return false;
    }
  }).length;
}

export async function verifyApplication(db: Database, actor: Member, input: VerificationRequest,
  keyed: (value: string) => string): Promise<StaffState> {
  const { account, revision } = input;
  // Read the assignment after the submission lock, including when another transaction just reassigned it.
  const { rows: [locked] } = await sql`
    SELECT 1 FROM creator_auth.submissions WHERE account = ${account} AND revision = ${revision}
      AND withdrawn_at IS NULL AND archived_at IS NULL FOR UPDATE`.execute(db);
  if (!locked) return { status: "invalid" };
  const { rows: [row] } = await sql<Case & { directory_slug: string | null }>`
    SELECT s.account, s.revision, s.snapshot, s.submitted_at, coalesce(q.version, 0) AS version, q.escalation, r.directory_slug,
      EXISTS (SELECT 1 FROM staff_auth.review_conflicts c WHERE c.account = s.account AND c.staff = ${actor.id}) AS conflict
    FROM creator_auth.submissions s
    LEFT JOIN staff_auth.review_rehearsals r ON r.account = s.account
    LEFT JOIN staff_auth.review_queue q ON q.account = s.account AND q.revision = s.revision
    WHERE s.account = ${account} AND s.revision = ${revision} AND s.withdrawn_at IS NULL
      AND (${actor.role === "owner"} OR q.assigned_to = ${actor.grant_id})
    `.execute(db);
  if (!row) return { status: "invalid" };
  const { rows: history } = await sql<Decision>`
    SELECT v.actor, a.name, v.decision, v.founder, v.reason, v.decided_at
    FROM staff_auth.verifications v JOIN staff_auth.accounts a ON a.id = v.actor
    WHERE v.account = ${account} AND v.revision = ${revision} ORDER BY v.decided_at`.execute(db);
  const saved = snapshot(row, keyed);
  const { review } = saved;
  const { business, services, packages, portfolio, contact } = review;
  const names = identity(review);
  const founder = history.some(item => item.founder) ||
    ["bharatthakre", "vijaymore", "nishantsapkal"].some(name => names.includes(name));
  const conflict = row.conflict || names.includes(normalize(actor.name)) ||
    [review.account.email, contact.secondary].some(email => email.toLowerCase() === actor.email);
  const recommendation = history.find(item => item.decision === "recommend");
  const final = history.find(item => item.decision !== "recommend");
  const result: Verification = {
    status: "verification", role: actor.role, name: actor.name, account, revision, rehearsal: row.directory_slug,
    version: row.version, submitted: row.submitted_at.toISOString(), escalation: row.escalation,
    review: { business, services, packages, portfolio }, applicant: review.account.name,
    mobileSuffix: contact.mobileSuffix ?? review.account.mobileSuffix,
    channels: [contact.call && "Call", contact.whatsapp && "WhatsApp", contact.notify && "Notifications"].filter(Boolean) as string[],
    policy: saved.policy, trial: saved.version, founder, duplicateCount: await duplicates(db, account, review, keyed),
  };
  if (recommendation) result.recommendation = {
    name: recommendation.name, reason: recommendation.reason, date: recommendation.decided_at.toISOString(),
  };
  if (final && final.decision !== "recommend") result.decision = {
    name: final.name, reason: final.reason, date: final.decided_at.toISOString(), outcome: final.decision,
  };
  if (conflict) result.blocked = "Conflict of interest. An independent staff member must handle this case.";
  else if (row.escalation) result.blocked = "Resolve the escalation in the queue before recording a decision.";
  else if (actor.role === "reviewer" && recommendation) result.blocked = "Recommendation recorded. The owner will make the final decision.";
  if (input.action === "verification") {
    await sql`INSERT INTO staff_auth.audit (grant_id, action) VALUES (${actor.grant_id}, 'verification-read')`.execute(db);
    return result;
  }
  if (result.blocked || final || row.version !== input.version) return { status: "conflict" };
  const { decision, reason, checks } = input;
  if ((actor.role === "reviewer") !== (decision === "recommend")) return { status: "invalid" };
  const requiresChecks = decision === "approved" || decision === "recommend";
  if (requiresChecks && (checks.length !== verificationChecks.length || !saved.authority || !saved.accurate ||
      !saved.publication || !saved.trial)) return { status: "invalid" };
  const founderCase = founder || input.founder;
  if (decision === "approved" && founderCase && (!recommendation || recommendation.actor === actor.id)) {
    return { status: "conflict" };
  }
  await sql`INSERT INTO staff_auth.verifications (account, revision, actor, grant_id, decision, founder, checks, reason)
    VALUES (${account}, ${revision}, ${actor.id}, ${actor.grant_id}, ${decision}, ${founderCase}, ${checks}, ${reason})`.execute(db);
  await sql`INSERT INTO staff_auth.review_queue (account, revision, version) VALUES (${account}, ${revision}, 1)
    ON CONFLICT (account, revision) DO UPDATE SET version = staff_auth.review_queue.version + 1`.execute(db);
  if (decision !== "recommend") {
    await sql`UPDATE creator_auth.submissions SET outcome = ${decision} WHERE account = ${account} AND revision = ${revision}`.execute(db);
    if (decision === "approved") {
      await sql`INSERT INTO creator_auth.studio_access (account, revision) VALUES (${account}, ${revision})`.execute(db);
    }
  }
  return { ...result, version: row.version + 1, founder: founderCase,
    ...(decision === "recommend" ? { recommendation: { name: actor.name, reason, date: new Date().toISOString() },
      blocked: "Recommendation recorded. The owner will make the final decision." } :
      { decision: { outcome: decision, name: actor.name, reason, date: new Date().toISOString() } }) };
}
