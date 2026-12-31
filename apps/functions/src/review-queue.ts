import { sql, type createDatabase } from "@framesetu/database";
import { serviceName, type QueueItem, type QueueRequest, type ReviewQueue, type StaffState, type VerificationRequest } from "@framesetu/operations-contracts";
import { snapshot, verifyApplication, type Member } from "./verification";
import { moderation } from "./moderation";
import type { ModerationRequest } from "@framesetu/operations-contracts";

type Database = ReturnType<typeof createDatabase>;
type Entry = {
  account: string; revision: number; submitted_at: Date; snapshot: string;
  version: number; assigned_to: string | null; priority: boolean; escalation: string | null; recommended: boolean;
};

function summary(row: Entry, keyed: (value: string) => string) {
  const { review } = snapshot(row, keyed);
  const offers = review.services.offers;
  return {
    name: review.business.name,
    base: review.business.base,
    services: offers.map(offer => serviceName(offer.service, offers)),
  };
}

async function update(db: Database, actor: Member, reviewer: Member | undefined,
  input: Extract<QueueRequest, { action: "updateQueue" }>) {
  const { account, revision, version, change } = input;
  // Serialize against withdrawal and competing edits, including the first assignment.
  const { rows: [submission] } = await sql`
    SELECT 1 FROM creator_auth.submissions
    WHERE account = ${account} AND revision = ${revision} AND withdrawn_at IS NULL AND outcome IS NULL AND archived_at IS NULL FOR UPDATE`.execute(db);
  if (!submission) return false;
  const { rows: [current] } = await sql<Entry>`
    SELECT assigned_to, priority, escalation, version FROM staff_auth.review_queue
    WHERE account = ${account} AND revision = ${revision}`.execute(db);
  if ((current?.version ?? 0) !== version) return false;
  if (actor.role === "reviewer" && (current?.assigned_to !== actor.grant_id || change.type !== "escalate")) return false;

  let assigned = current?.assigned_to ?? null;
  let urgent = current?.priority ?? false;
  let escalation = current?.escalation ?? null;
  if (change.type === "assign") {
    if (change.target === "reviewer" && !reviewer) return false;
    assigned = change.target === "owner" ? actor.grant_id : change.target === "reviewer" ? reviewer!.grant_id : null;
    if (assigned === current?.assigned_to) return false;
  } else if (change.type === "priority") {
    urgent = change.urgent;
  } else if (change.type === "escalate") {
    if (escalation) return false;
    escalation = change.reason;
  } else {
    if (!escalation) return false;
    escalation = null;
  }
  await sql`INSERT INTO staff_auth.review_queue (account, revision, assigned_to, priority, escalation, version)
    VALUES (${account}, ${revision}, ${assigned}, ${urgent}, ${escalation}, ${version + 1})
    ON CONFLICT (account, revision) DO UPDATE SET assigned_to = excluded.assigned_to,
      priority = excluded.priority, escalation = excluded.escalation, version = excluded.version`.execute(db);
  await sql`INSERT INTO staff_auth.review_events (account, revision, version, actor, action, assigned_to, priority, escalation)
    VALUES (${account}, ${revision}, ${version + 1}, ${actor.grant_id}, ${change.type}, ${assigned}, ${urgent}, ${escalation})`.execute(db);
  return true;
}

export async function reviewQueue(db: Database, grant: string, input: QueueRequest | VerificationRequest | ModerationRequest, keyed: (value: string) => string): Promise<StaffState> {
  const { rows: members } = await sql<Member>`
    SELECT t.grant_id, t.role, a.name, a.id, a.email FROM staff_auth.review_team t
    JOIN staff_auth.grants g ON g.id = t.grant_id AND g.role = t.role AND g.revoked_at IS NULL
    JOIN staff_auth.accounts a ON a.id = g.account AND a.disabled_at IS NULL AND EXISTS (SELECT 1 FROM staff_auth.passkeys WHERE account = a.id AND revoked_at IS NULL)`.execute(db);
  const actor = members.find(member => member.grant_id === grant);
  if (!actor) return { status: "invalid" };
  if (input.action === "moderation" || input.action === "intake" || input.action === "moderate") {
    return moderation(db, actor, members, input);
  }
  if (input.action === "verification" || input.action === "decide") {
    return verifyApplication(db, actor, input, keyed);
  }
  const reviewer = members.find(member => member.role === "reviewer");
  const conflict = input.action === "updateQueue" && !await update(db, actor, reviewer, input);
  const { rows } = await sql<Entry & { directory_slug: string | null }>`
    SELECT s.account, s.revision, s.submitted_at, s.snapshot, q.version, q.assigned_to, q.priority, q.escalation,
      r.directory_slug, EXISTS (SELECT 1 FROM staff_auth.verifications v WHERE v.account = s.account AND v.revision = s.revision
        AND v.decision = 'recommend') AS recommended
    FROM creator_auth.submissions s
    LEFT JOIN staff_auth.review_rehearsals r ON r.account = s.account
    LEFT JOIN staff_auth.review_queue q ON q.account = s.account AND q.revision = s.revision
    WHERE s.withdrawn_at IS NULL AND s.outcome IS NULL AND s.archived_at IS NULL AND (${actor.role === "owner"} OR q.assigned_to = ${grant})
    ORDER BY s.submitted_at, s.account`.execute(db);
  const items = rows.map((row): QueueItem => {
    const assignee: QueueItem["assignee"] = members.find(member => member.grant_id === row.assigned_to)?.role ?? "unassigned";
    const item = {
      account: row.account, revision: row.revision, submitted: row.submitted_at.toISOString(),
      rehearsal: row.directory_slug,
      version: row.version ?? 0, urgent: row.priority ?? false, escalation: row.escalation, assignee, recommended: row.recommended,
    };
    try {
      return { ...item, ...summary(row, keyed) };
    } catch {
      // Older preview submissions can use a different local key. Keep them visible for escalation.
      return { ...item, name: "Snapshot unavailable", base: "", services: [] };
    }
  });
  const result: ReviewQueue = { status: "queue", role: actor.role, name: actor.name, reviewer: reviewer?.name ?? null,
    items, updated: new Date().toISOString(), conflict };
  if (actor.role === "owner") {
    const { rows: [latest] } = await sql<NonNullable<ReviewQueue["rehearsalStatus"]>>`
      SELECT s.account, s.revision, s.outcome, v.reason
      FROM staff_auth.review_rehearsals r JOIN creator_auth.submissions s ON s.account = r.account
      JOIN staff_auth.verifications v ON v.account = s.account AND v.revision = s.revision AND v.decision = s.outcome
      WHERE s.archived_at IS NULL AND s.revision = (SELECT max(revision) FROM creator_auth.submissions WHERE account = r.account)
      ORDER BY s.submitted_at DESC LIMIT 1`.execute(db);
    if (latest) result.rehearsalStatus = latest;
  }
  return result;
}
