import { sql, type createDatabase } from "@framesetu/database";
import type { ModerationCase, ModerationRequest, StaffState } from "@framesetu/operations-contracts";
import type { Member } from "./verification";

type Database = ReturnType<typeof createDatabase>;
type Case = Omit<ModerationCase, "assigned" | "canDecide" | "events" | "received"> & {
  received_at: Date; assignee: string | null; decided_by: string | null;
};
type Event = { case_id: string; action: string; reason: string; name: string; occurred_at: Date };

async function record(db: Database, actor: Member, row: Pick<Case, "id" | "version" | "restricted">, action: string, reason: string) {
  await sql`INSERT INTO staff_auth.moderation_events (case_id, version, actor, action, reason, restricted)
    VALUES (${row.id}, ${row.version}, ${actor.id}, ${action}, ${reason}, ${row.restricted})`.execute(db);
}

async function changeCase(db: Database, actor: Member, team: Member[], input: Extract<ModerationRequest, { action: "moderate" }>) {
  const { rows: [row] } = await sql<Case>`SELECT * FROM staff_auth.moderation_cases
    WHERE id = ${input.id} AND archived_at IS NULL AND (${actor.role === "owner"} OR assignee = ${actor.grant_id}) FOR UPDATE`.execute(db);
  if (!row || row.version !== input.version) return false;
  const change = input.change;
  const originalDecision = row.stage !== "appeal";
  const owner = actor.role === "owner";
  const active = row.stage === "received" || row.stage === "investigating";
  let reason = "reason" in change ? change.reason : "";
  if (change.type === "assign") {
    if (!owner || !active) return false;
    const member = team.find(item => item.role === change.to);
    if (change.to !== "unassigned" && !member) return false;
    row.assignee = member?.grant_id ?? null;
    reason = member ? "Assigned to " + member.name : "Assignment cleared";
  } else if (change.type === "appeal") {
    if (!owner || row.stage !== "decided") return false;
    const independent = team.find(item => item.id !== row.decided_by);
    if (!independent) return false;
    row.assignee = independent.grant_id;
    row.stage = "appeal";
  } else {
    if (row.assignee !== actor.grant_id) return false;
    if (change.type === "investigate") {
      if (row.stage !== "received") return false;
      row.stage = "investigating";
    } else if (change.type === "restrict") {
      if (!active || row.restricted) return false;
      row.stage = "investigating";
      row.restricted = true;
    } else if (row.stage === "appeal") {
      if (actor.id === row.decided_by || !["uphold", "reverse"].includes(change.type)) return false;
      row.stage = "resolved";
      // Reversal never republishes content. A separate eligibility check is required first.
    } else {
      if (row.stage !== "investigating" || !["dismiss", "uphold"].includes(change.type)) return false;
      row.stage = "decided";
      row.decided_by = actor.id;
      row.restricted = change.type === "uphold" || row.restricted;
    }
  }
  row.version++;
  await sql`UPDATE staff_auth.moderation_cases SET stage = ${row.stage}, version = ${row.version},
    assignee = ${row.assignee}, restricted = ${row.restricted}, decided_by = ${row.decided_by}
    WHERE id = ${row.id}`.execute(db);
  await record(db, actor, row, change.type === "uphold" && originalDecision ? "apply" : change.type, reason);
  return true;
}

export async function moderation(db: Database, actor: Member, team: Member[], input: ModerationRequest): Promise<StaffState> {
  const owner = actor.role === "owner";
  if (input.action === "intake") {
    if (!owner) return { status: "invalid" };
    const urgent = ["Privacy", "Safety", "Image used without permission", "Impersonation"].includes(input.category);
    const { rows: [created] } = await sql<Case>`
      INSERT INTO staff_auth.moderation_cases (id, target, subject, category, evidence, summary, urgent, restricted, stage, assignee)
      VALUES (${input.id}, ${input.target}, ${input.subject}, ${input.category}, ${input.evidence}, ${input.summary},
        ${urgent}, ${urgent}, 'received', ${urgent ? actor.grant_id : null})
      ON CONFLICT (id) DO NOTHING RETURNING id, version, restricted`.execute(db);
    if (!created) return { status: "conflict" };
    await record(db, actor, created, "received", urgent ? "Urgent restriction recorded for owner review." : "");
  }
  if (input.action === "moderate" && !await changeCase(db, actor, team, input)) return { status: "conflict" };
  const { rows } = await sql<Case>`SELECT * FROM staff_auth.moderation_cases
    WHERE archived_at IS NULL AND (${owner} OR assignee = ${actor.grant_id}) ORDER BY stage = 'appeal' DESC, urgent DESC, received_at DESC`.execute(db);
  const { rows: events } = await sql<Event>`
    SELECT e.case_id, e.action, e.reason, e.occurred_at, a.name
    FROM staff_auth.moderation_events e JOIN staff_auth.accounts a ON a.id = e.actor
    JOIN staff_auth.moderation_cases c ON c.id = e.case_id
    WHERE c.archived_at IS NULL AND (${owner} OR c.assignee = ${actor.grant_id}) ORDER BY e.version`.execute(db);
  const cases = rows.map((row): ModerationCase => ({
    id: row.id, subject: row.subject, target: row.target, category: row.category, summary: row.summary,
    evidence: row.evidence, urgent: row.urgent, restricted: row.restricted, sample: row.sample, stage: row.stage,
    version: row.version, received: row.received_at.toISOString(),
    assigned: team.find(item => item.grant_id === row.assignee)?.role ?? "unassigned",
    canDecide: row.assignee === actor.grant_id && row.decided_by !== actor.id,
    events: events.filter(event => event.case_id === row.id).map(event => ({
      action: event.action, reason: event.reason, name: event.name, time: event.occurred_at.toISOString(),
    })),
  }));
  return { status: "moderation", role: actor.role, name: actor.name,
    reviewer: team.find(item => item.role === "reviewer")?.name ?? null, cases };
}
