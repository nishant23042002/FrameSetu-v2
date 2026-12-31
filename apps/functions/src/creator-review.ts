import { enqueueEmail } from "./providers/jobs";
import { sql, type createDatabase } from "@framesetu/database";
import { creatorPolicyVersion, trialVersion, type CreatorReview, type CreatorReviewAction, type Submission } from "@framesetu/operations-contracts";
import { accountDraft, protect } from "./creator-account";
import { businessDraft } from "./creator-business";
import { serviceDraft } from "./creator-services";
import { packageDraft } from "./creator-packages";
import { portfolioDraft } from "./creator-portfolio";
import { contactDraft } from "./creator-contact";
import type { CreatorResult } from "./creator";

type Database = ReturnType<typeof createDatabase>;
type DecisionRow = { outcome: "approved" | "changes" | "rejected" | null; reason: string; decided_at: Date };
function decision(row: DecisionRow): Submission["decision"] {
  return row.outcome ? { outcome: row.outcome, reason: row.reason, date: row.decided_at.toISOString() } : undefined;
}
type Action = CreatorReviewAction | { action: "dashboard" } | { action: "readApplicationStatus" } | { action: "readReview" };

// Called under the account row lock shared by all six draft editors.
export async function applicationReview(db: Database, id: string, keyed: (value: string) => string,
  input: Action): Promise<CreatorResult> {
  const { rows: [state] } = await sql<DecisionRow & {
    mobile_suffix: string | null; confirmed: boolean; business_complete: boolean; revision: number; date: Date | null;
  }>`
    SELECT a.mobile_suffix, coalesce(c.confirmed, false) AS confirmed, coalesce(b.complete, false) AS business_complete,
      coalesce(s.revision, 0) AS revision, s.outcome, v.reason, v.decided_at,
      CASE WHEN s.withdrawn_at IS NULL AND s.outcome IS DISTINCT FROM 'changes' THEN s.submitted_at END AS date
    FROM creator_auth.accounts a
    LEFT JOIN creator_auth.contact_drafts c ON c.account = a.id
    LEFT JOIN creator_auth.business_drafts b ON b.account = a.id
    LEFT JOIN LATERAL (SELECT revision, submitted_at, withdrawn_at, outcome FROM creator_auth.submissions
      WHERE account = a.id ORDER BY revision DESC LIMIT 1) s ON true
    LEFT JOIN staff_auth.verifications v ON v.account = a.id AND v.revision = s.revision AND v.decision = s.outcome
    WHERE a.id = ${id}`.execute(db);
  const submitted = state!.date ? { revision: state!.revision, date: state!.date.toISOString(), decision: decision(state!) } : undefined;
  if (input.action === "withdrawApplication") {
    if (submitted?.revision !== input.revision) return { status: "conflict" };
    const result = await sql`UPDATE creator_auth.submissions SET withdrawn_at = now()
      WHERE account = ${id} AND revision = ${input.revision} AND withdrawn_at IS NULL AND outcome IS NULL`.execute(db);
    return { status: result.numAffectedRows === 1n ? "signedIn" : "conflict" };
  }
  if (input.action === "submitApplication" && submitted) return { status: "conflict" };

  const summary = input.action === "dashboard" || input.action === "readApplicationStatus";
  const account = (await accountDraft(db, id, state!.mobile_suffix, keyed)).draft!;
  const business = summary ? undefined : (await businessDraft(db, id, keyed)).business;
  const services = (await serviceDraft(db, id, keyed)).services!;
  const packages = (await packageDraft(db, id, keyed, services.offers)).packages!;
  const portfolio = (await portfolioDraft(db, id, keyed, services.offers, undefined, summary, input.action === "submitApplication")).portfolio!;
  const prepared: string[] = [];
  if (account.complete) prepared.push("account");
  if (business?.complete || (summary && state!.business_complete)) prepared.push("business");
  if (services.complete) prepared.push("services");
  if (packages.complete || !packages.items.length) prepared.push("packages");
  if (portfolio.complete) prepared.push("portfolio");
  if (state!.confirmed) prepared.push("contact");
  if (submitted) prepared.push("review");
  if (input.action === "dashboard") return { status: "signedIn", prepared, submitted };
  if (input.action === "readApplicationStatus") {
    const { rows } = await sql<DecisionRow & { revision: number; submitted_at: Date; withdrawn_at: Date | null }>`
      SELECT s.revision, s.submitted_at, s.withdrawn_at, s.outcome, v.reason, v.decided_at
      FROM creator_auth.submissions s LEFT JOIN staff_auth.verifications v
        ON v.account = s.account AND v.revision = s.revision AND v.decision = s.outcome
      WHERE s.account = ${id} ORDER BY s.revision DESC`.execute(db);
    const history = rows.map(row => ({
      revision: row.revision, date: row.submitted_at.toISOString(), withdrawnAt: row.withdrawn_at?.toISOString() ?? null,
      decision: decision(row),
    }));
    return { status: "signedIn", prepared, submitted, history };
  }

  const contact = (await contactDraft(db, id, keyed)).contact!;
  const revisions = [state!.revision, account.revision, business!.revision, services.revision,
    packages.revision, portfolio.revision, contact.revision, creatorPolicyVersion, trialVersion];
  const revision = keyed("creator-review:" + id + ":" + revisions.join(":"));
  const review: CreatorReview = { account, business: business!, services, packages, portfolio, contact, prepared, revision, submitted };
  if (input.action === "readReview") return { status: "signedIn", review };
  if (revision !== input.revision) return { status: "conflict" };
  if (prepared.length !== 6) return { status: "invalid" };

  const key = Buffer.from(keyed("creator-submission:" + id + ":" + (state!.revision + 1)), "hex");
  const snapshot = protect({ review, policy: creatorPolicyVersion, version: input.version,
    authority: input.authority, accurate: input.accurate, publication: input.publication, trial: input.trial }, key);
  await sql`INSERT INTO creator_auth.submissions (account, revision, snapshot)
    VALUES (${id}, ${state!.revision + 1}, ${snapshot})`.execute(db);
  if (process.env.FRAMESETU_OPERATIONAL === "1" && account.email) {
    const { rows: [permission] } = await sql<{ id: string }>`SELECT id FROM operations.email_permissions
      WHERE account = ${id} AND purpose = 'application-received' AND revoked_at IS NULL AND expires_at > now()
      ORDER BY expires_at DESC LIMIT 1`.execute(db);
    if (permission) {
      await enqueueEmail(db, process.env.EMAIL_JOB_SECRET!, "application:" + id + ":" + (state!.revision + 1),
        permission.id, "application-received", {
          to: account.email, subject: "FrameSetu application received",
          text: "Sign in to FrameSetu to check your application status.",
        });
    }
  }
  return { status: "signedIn" };
}
