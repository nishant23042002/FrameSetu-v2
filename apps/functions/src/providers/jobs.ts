import { createHmac } from "node:crypto";
import { sql, type createDatabase } from "@framesetu/database";
import { protect, unprotect } from "../creator-account";
import { type Email, type Mailer } from "./email";

type Database = ReturnType<typeof createDatabase>;
type Job = { id: string; lease_token: string; payload: string; permission: string; dedupe_key: string };

function key(secret: string, dedupe: string, permission: string) {
  return createHmac("sha256", secret).update("mail:v1:" + permission + ":" + dedupe).digest();
}

function recipient(secret: string, to: string) {
  return createHmac("sha256", secret).update("recipient:" + to.trim().toLowerCase()).digest("hex");
}

// Only call inside the transaction that persists the originating business event.
export async function enqueueEmail(trx: Database, secret: string, dedupe: string, permission: string, purpose: string, email: Email) {
  if (!trx.isTransaction || !dedupe || dedupe.length > 160 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.to) ||
    /[\r\n]/.test(email.subject) || email.subject.length > 160 || email.text.length > 4000) throw new Error("Invalid notification");
  const payload = protect({ ...email, purpose }, key(secret, dedupe, permission));
  await sql`INSERT INTO operations.jobs (dedupe_key, permission, payload)
    SELECT ${dedupe}, id, ${payload} FROM operations.email_permissions
    WHERE id = ${permission} AND purpose = ${purpose} AND recipient_hash = ${recipient(secret, email.to)}
      AND revoked_at IS NULL AND expires_at > now()
    ON CONFLICT (dedupe_key) DO NOTHING`.execute(trx);
}

export async function claimJob(db: Database) {
  const { rows } = await sql<Job>`WITH due AS (
    SELECT id FROM operations.jobs WHERE available_at <= now() AND attempts < 3
      AND (state = 'ready' OR (state = 'leased' AND lease_until <= now()))
    ORDER BY available_at, id LIMIT 1 FOR UPDATE SKIP LOCKED
  ) UPDATE operations.jobs j SET state = 'leased', attempts = attempts + 1,
    lease_token = gen_random_uuid(), lease_until = now() + interval '45 seconds'
    FROM due WHERE j.id = due.id RETURNING j.id, j.lease_token, j.payload, j.permission, j.dedupe_key`.execute(db);
  return rows[0];
}

export async function dispatch(db: Database, job: Job, secret: string, send: Mailer) {
  const email = unprotect(job.payload, key(secret, job.dedupe_key, job.permission)) as Email & { purpose: string };
  const { rows } = await sql<{ state: string }>`UPDATE operations.jobs j SET state = CASE WHEN EXISTS (
      SELECT 1 FROM operations.email_permissions p WHERE p.id = j.permission AND p.purpose = ${email.purpose}
        AND (p.purpose <> 'application-received' OR EXISTS (
          SELECT 1 FROM creator_auth.submissions s WHERE s.account = p.account AND s.withdrawn_at IS NULL
            AND s.archived_at IS NULL AND j.dedupe_key = 'application:' || s.account::text || ':' || s.revision::text
        ))
        AND p.recipient_hash = ${recipient(secret, email.to)} AND p.revoked_at IS NULL AND p.expires_at > now()
    ) THEN 'sending' ELSE 'cancelled' END
    WHERE j.id = ${job.id} AND lease_token = ${job.lease_token} AND state = 'leased'
      AND lease_until > now() RETURNING state`.execute(db);
  if (rows[0]?.state !== "sending") return false;
  // A crash after dispatch is ambiguous. Never put a sending job back in the automatic queue.
  let providerReference: string | null = null;
  try {
    providerReference = await send(email);
  } catch {
    // Reconciliation is required before another attempt.
  }
  await sql`UPDATE operations.jobs SET state = ${providerReference ? "sent" : "review"},
    provider_reference = ${providerReference}, lease_until = NULL, payload = CASE WHEN ${!!providerReference} THEN '' ELSE payload END
    WHERE id = ${job.id} AND lease_token = ${job.lease_token} AND state = 'sending'`.execute(db);
  return !!providerReference;
}

export async function runJobs(db: Database, secret: string, send: Mailer) {
  await sql`DELETE FROM operations.request_limits WHERE created_at < now() - interval '2 hours'`.execute(db);
  await sql`UPDATE operations.jobs SET state = 'review' WHERE lease_until <= now()
    AND (state = 'sending' OR (state = 'leased' AND attempts >= 3))`.execute(db);
  let delivered = 0;
  for (let index = 0; index < 4; index++) {
    const job = await claimJob(db);
    if (!job) break;
    if (await dispatch(db, job, secret, send)) delivered++;
  }
  return delivered;
}
