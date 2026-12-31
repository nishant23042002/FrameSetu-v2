import { sql, type createDatabase } from "@framesetu/database";
import type { ModerationRequest, QueueRequest, StaffAction, StaffState, VerificationRequest } from "@framesetu/operations-contracts";
import { reviewQueue } from "./review-queue";
import { finishProof, requestRecovery, startProof, type Context } from "./staff-passkeys";
import { team, type Actor } from "./staff-team";

type Database = ReturnType<typeof createDatabase>;
type Session = Actor & { verified_at: Date; expires_at: Date; passkey: string };
type Request = StaffAction | QueueRequest | VerificationRequest | ModerationRequest |
  { action: "status" } | { action: "workspace" } | { action: "team" };

export async function staffAccess(db: Database, input: Request, ctx: Context): Promise<StaffState> {
  return db.transaction().execute(async trx => {
    const { current } = ctx;
    // Serialize staff changes with decisions so a revoked reviewer cannot commit a stale action.
    await sql`SELECT pg_advisory_xact_lock(hashtext('staff-access'))`.execute(trx);
    if (ctx.workforce) {
      const { email, subject } = ctx.workforce;
      const { rows } = await sql`SELECT 1 FROM staff_auth.accounts
        WHERE email = ${email} AND workforce_subject = ${subject} AND disabled_at IS NULL FOR UPDATE`.execute(trx);
      if (!rows.length || (input.action === "recover" && input.email !== email) ||
        (input.action === "begin" && input.operation.type === "activate" && input.operation.email !== email)) {
        return { status: "invalid" };
      }
    }
    const { rows: [session] } = await sql<Session>`
      SELECT a.id, a.email, a.name, g.id AS grant_id, g.role, s.verified_at, s.passkey,
        least(s.last_seen + interval '15 minutes', s.issued_at + interval '8 hours') AS expires_at
      FROM staff_auth.sessions s JOIN staff_auth.grants g ON g.id = s.grant_id
      JOIN staff_auth.accounts a ON a.id = g.account
      JOIN staff_auth.passkeys p ON p.id = s.passkey AND p.account = a.id AND p.revoked_at IS NULL
      WHERE s.token = ${current} AND a.disabled_at IS NULL AND g.revoked_at IS NULL
        AND a.access_version = s.access_version AND s.issued_at > now() - interval '8 hours'
        AND s.last_seen > now() - interval '15 minutes' AND s.verified_at IS NOT NULL
      FOR UPDATE OF a, g, s`.execute(trx);
    if (session && ctx.workforce && session.email !== ctx.workforce.email) return { status: "invalid" };
    if (input.action === "begin") return startProof(trx, ctx, input.operation, session);
    if (input.action === "finish") return finishProof(trx, ctx, input.response, session);
    if (input.action === "recover") return requestRecovery(trx, input.email, ctx);
    if (!session) return { status: current ? "expired" : "guest" };
    if (input.action === "logout" || input.action === "everywhere") {
      if (input.action === "everywhere") {
        await sql`UPDATE staff_auth.accounts SET access_version = access_version + 1 WHERE id = ${session.id}`.execute(trx);
        await sql`DELETE FROM staff_auth.sessions WHERE grant_id IN (SELECT id FROM staff_auth.grants WHERE account = ${session.id})`.execute(trx);
      } else await sql`DELETE FROM staff_auth.sessions WHERE token = ${current}`.execute(trx);
      await sql`INSERT INTO staff_auth.audit (grant_id, action) VALUES (${session.grant_id}, ${input.action})`.execute(trx);
      return { status: "guest" };
    }
    if (input.action !== "status") {
      const { rows: [renewed] } = await sql<{ expires_at: Date }>`
        UPDATE staff_auth.sessions SET last_seen = now() WHERE token = ${current}
        RETURNING least(last_seen + interval '15 minutes', issued_at + interval '8 hours') AS expires_at`.execute(trx);
      session.expires_at = renewed!.expires_at;
    }
    const expiresAt = session.expires_at.toISOString();
    if (input.action === "team") return { ...await team(trx, session), expiresAt };
    if (input.action !== "status" && input.action !== "activity" && input.action !== "workspace") {
      const result = await reviewQueue(trx, session.grant_id, input, ctx.keyed);
      return { ...result, expiresAt };
    }
    const identity = { status: "signedIn" as const, name: session.name, email: session.email,
      role: session.role, verifiedAt: session.verified_at.toISOString(), expiresAt };
    if (input.action === "status" || input.action === "activity") return identity;
    const { rows: devices } = await sql<{ id: string; label: string; created: string; used: string | null; current: boolean }>`
      SELECT id, label, created_at AS created, last_used AS used, id = ${session.passkey} AS current
      FROM staff_auth.passkeys WHERE account = ${session.id} AND revoked_at IS NULL ORDER BY created_at`.execute(trx);
    const { rows: [queue] } = await sql<{ count: number; moderation: number }>`
      SELECT count(s.account)::int AS count, (SELECT count(*)::int FROM staff_auth.moderation_cases c
        WHERE c.archived_at IS NULL AND c.stage IN ('received','investigating','appeal') AND (t.role = 'owner' OR c.assignee = t.grant_id)) AS moderation
      FROM staff_auth.review_team t
      LEFT JOIN creator_auth.submissions s ON s.withdrawn_at IS NULL AND s.outcome IS NULL AND s.archived_at IS NULL AND
        (t.role = 'owner' OR EXISTS (SELECT 1 FROM staff_auth.review_queue q
          WHERE q.account = s.account AND q.revision = s.revision AND q.assigned_to = t.grant_id))
      WHERE t.grant_id = ${session.grant_id} AND t.role = ${session.role} GROUP BY t.grant_id, t.role`.execute(trx);
    const { rows } = await sql<{ action: string; occurred_at: Date }>`
      SELECT action, occurred_at FROM staff_auth.audit
      WHERE grant_id = ${session.grant_id} ORDER BY id DESC LIMIT 6`.execute(trx);
    return {
      ...identity, devices,
      queueCount: queue?.count,
      moderationCount: queue?.moderation,
      activity: rows.map(row => ({ action: row.action, time: row.occurred_at.toISOString() })),
    };
  });
}
