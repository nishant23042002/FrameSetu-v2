import { randomBytes } from "node:crypto";
import { sql, type createDatabase } from "@framesetu/database";
import type { StaffMember, StaffOperation, StaffState } from "@framesetu/operations-contracts";

type Database = ReturnType<typeof createDatabase>;
export type Actor = { id: string; grant_id: string; role: string; name: string; email: string };

export async function team(db: Database, actor: Actor): Promise<StaffState> {
  if (actor.role !== "owner") return { status: "invalid" };
  const { rows } = await sql<StaffMember>`
    SELECT g.id, a.name, a.email, g.role, t.grant_id IS NOT NULL AS assigned,
      (SELECT max(occurred_at) FROM staff_auth.audit WHERE grant_id = g.id AND action IN ('activate','sign-in')) AS "lastSignIn",
      a.invite_expires AS invitation,
      (SELECT count(*)::int FROM staff_auth.passkeys WHERE account = a.id AND revoked_at IS NULL) AS keys,
      (SELECT requested_at FROM staff_auth.recoveries WHERE account = a.id AND closed_at IS NULL) AS recovery
    FROM staff_auth.grants g JOIN staff_auth.accounts a ON a.id = g.account
    LEFT JOIN staff_auth.review_team t ON t.grant_id = g.id
    WHERE g.revoked_at IS NULL AND a.disabled_at IS NULL AND (g.role = 'reviewer' OR g.id = ${actor.grant_id})
      AND (t.grant_id IS NOT NULL OR a.invite_digest IS NOT NULL OR EXISTS
        (SELECT 1 FROM staff_auth.passkeys WHERE account = a.id AND revoked_at IS NULL))
    ORDER BY g.role, assigned DESC, g.granted_at DESC`.execute(db);
  if (!rows.some(member => member.id === actor.grant_id && member.assigned)) return { status: "invalid" };
  return { status: "team", members: rows, name: actor.name };
}

async function handover(db: Database, actor: Actor, previous: string, replacement: string | null) {
  await sql`WITH moved AS (
    UPDATE staff_auth.review_queue q SET assigned_to = ${replacement}, version = version + 1
    FROM creator_auth.submissions s WHERE q.assigned_to = ${previous} AND q.account = s.account AND q.revision = s.revision
      AND s.outcome IS NULL AND s.archived_at IS NULL AND s.withdrawn_at IS NULL
    RETURNING q.*
  ) INSERT INTO staff_auth.review_events (account, revision, version, actor, action, assigned_to, priority, escalation)
    SELECT account, revision, version, ${actor.grant_id}, 'handover', assigned_to, priority, escalation FROM moved`.execute(db);
  await sql`WITH moved AS (
    UPDATE staff_auth.moderation_cases SET assignee = ${replacement}, version = version + 1
    WHERE assignee = ${previous} AND archived_at IS NULL AND stage IN ('received','investigating','appeal')
    RETURNING id, version, restricted
  ) INSERT INTO staff_auth.moderation_events (case_id, version, actor, action, reason, restricted)
    SELECT id, version, ${actor.id}, 'assign', 'Reviewer handover', restricted FROM moved`.execute(db);
  await sql`UPDATE staff_auth.grants SET revoked_at = now() WHERE id = ${previous} AND role = 'reviewer'`.execute(db);
  await sql`UPDATE staff_auth.passkeys SET revoked_at = now() WHERE account = (SELECT account FROM staff_auth.grants WHERE id = ${previous}) AND revoked_at IS NULL`.execute(db);
  await sql`DELETE FROM staff_auth.sessions WHERE grant_id = ${previous}`.execute(db);
  await sql`UPDATE staff_auth.accounts SET invite_digest = NULL, invite_expires = NULL, access_version = access_version + 1
    WHERE id = (SELECT account FROM staff_auth.grants WHERE id = ${previous})`.execute(db);
  await sql`DELETE FROM staff_auth.review_team WHERE grant_id = ${previous}`.execute(db);
}

export async function manage(db: Database, actor: Actor, op: StaffOperation, digest: (value: string) => string): Promise<StaffState> {
  if (op.type === "revoke") {
    const { rows: [key] } = await sql<{ id: string }>`UPDATE staff_auth.passkeys SET revoked_at = now()
      WHERE id = ${op.id} AND account = ${actor.id} AND revoked_at IS NULL
      AND EXISTS (SELECT 1 FROM staff_auth.passkeys WHERE account = ${actor.id} AND revoked_at IS NULL AND id <> ${op.id})
      RETURNING id`.execute(db);
    if (!key) return { status: "conflict" };
    await sql`DELETE FROM staff_auth.sessions WHERE passkey = ${key.id}`.execute(db);
    return { status: "updated" };
  }
  if (actor.role !== "owner") return { status: "invalid" };
  if (op.type === "invite") {
    const invitation = randomBytes(32).toString("base64url");
    const { rows: [recipient] } = await sql<{ id: string }>`
      INSERT INTO staff_auth.accounts (name, email, invite_digest, invite_expires)
      VALUES (${op.name}, ${op.email}, ${digest(invitation)}, now() + interval '24 hours')
      ON CONFLICT (email) DO UPDATE SET invite_digest = excluded.invite_digest, invite_expires = excluded.invite_expires,
        access_version = staff_auth.accounts.access_version + 1
      WHERE staff_auth.accounts.disabled_at IS NULL
        AND EXISTS (SELECT 1 FROM staff_auth.grants WHERE account = staff_auth.accounts.id AND role = 'reviewer' AND revoked_at IS NULL)
        AND NOT EXISTS (SELECT 1 FROM staff_auth.grants WHERE account = staff_auth.accounts.id AND role <> 'reviewer' AND revoked_at IS NULL)
        AND NOT EXISTS (SELECT 1 FROM staff_auth.passkeys WHERE account = staff_auth.accounts.id AND revoked_at IS NULL)
        AND (staff_auth.accounts.invite_expires IS NULL OR staff_auth.accounts.invite_expires <= now())
      RETURNING id`.execute(db);
    if (!recipient) return { status: "conflict" };
    await sql`INSERT INTO staff_auth.grants (account, role) VALUES (${recipient.id}, 'reviewer') ON CONFLICT DO NOTHING`.execute(db);
    return { status: "invited", invitation };
  }
  if (op.type !== "assign" && op.type !== "remove" && op.type !== "recovery") return { status: "invalid" };
  const { rows: [target] } = await sql<{ account: string; active: boolean }>`
    SELECT g.account, EXISTS (SELECT 1 FROM staff_auth.passkeys WHERE account = a.id AND revoked_at IS NULL) AS active
    FROM staff_auth.grants g JOIN staff_auth.accounts a ON a.id = g.account
    WHERE g.id = ${op.id} AND g.role = 'reviewer' AND g.revoked_at IS NULL AND a.disabled_at IS NULL
    FOR UPDATE OF a, g`.execute(db);
  if (!target || target.account === actor.id) return { status: "invalid" };
  if (op.type === "recovery") {
    if (!target.active) return { status: "conflict" };
    await sql`INSERT INTO staff_auth.recoveries (account) VALUES (${target.account}) ON CONFLICT DO NOTHING`.execute(db);
  } else if (op.type === "remove") {
    await handover(db, actor, op.id, null);
  } else {
    const { rows: [slot] } = await sql<{ grant_id: string }>`SELECT grant_id FROM staff_auth.review_team WHERE role = 'reviewer' FOR UPDATE`.execute(db);
    if (!target.active || (slot?.grant_id ?? null) !== op.previous || op.id === op.previous) return { status: "conflict" };
    if (slot) await handover(db, actor, slot.grant_id, op.id);
    await sql`INSERT INTO staff_auth.review_team (role, grant_id) VALUES ('reviewer', ${op.id})`.execute(db);
  }
  return { status: "updated" };
}
