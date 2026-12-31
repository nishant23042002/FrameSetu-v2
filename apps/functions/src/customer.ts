import { createDatabase, sql } from "@framesetu/database";
import { customerOperationRequest, type CustomerOperation, type CustomerResult, type PilotEnquiry, type Device, type Settings } from "@framesetu/operations-contracts";

type Database = ReturnType<typeof createDatabase>;
let database: Database | undefined;

export function localDatabase(password: string) {
  if (process.env.VERCEL_ENV || ![undefined, "local"].includes(process.env.FRAMESETU_ENV) || process.env.NODE_ENV !== "development") throw new Error("Local database disabled");
  if (!password) throw new Error("Missing local database configuration");
  const isolated = process.env.NODE_ENV === "development" && process.env.FRAMESETU_ENV === "local" &&
    process.env.FRAMESETU_E2E === "1" && process.env.FRAMESETU_LOCAL_AUTH === "1";
  const port = isolated ? Number(process.env.FRAMESETU_TEST_DB_PORT) : 15432;
  if (isolated && (!Number.isInteger(port) || port < 32768 || port > 65535)) {
    throw new Error("Expected a disposable database port");
  }
  const name = isolated ? "framesetu_phase0" : "framesetu_local";
  return database ??= createDatabase({
    host: "127.0.0.1", port, database: name, user: name,
    password, max: 4, connectionTimeoutMillis: 4000,
  });
}

export async function customerOperation(db: Database, input: CustomerOperation): Promise<CustomerResult> {
  const request = customerOperationRequest.parse(input);
  const { token } = request;
  return db.transaction().execute(async (trx): Promise<CustomerResult> => {
    if (request.operation === "start") {
      const { phone, client, mode, proof } = request;
      // Lock both quotas in a stable order, including simultaneous calls from different clients.
      for (const key of [phone, client].sort()) {
        await sql`SELECT pg_advisory_xact_lock(hashtextextended(${key}, 0))`.execute(trx);
      }
      // Only codes that never signed anyone in count: unused, expired or entered wrongly. A code entered correctly
      // is marked verified and leaves the limits, so signing in again is never held back.
      const { rows } = await sql<{ retryAfter: number }>`
        WITH recent AS (
          SELECT phone, client, created FROM customer_auth.challenges
          WHERE mode = ${mode} AND NOT verified AND created > now() - interval '1 hour'
            AND (phone = ${phone} OR client = ${client})
        )
        SELECT greatest(0, ceil(extract(epoch FROM greatest(
          (SELECT max(created) + interval '60 seconds' FROM recent WHERE phone = ${phone}),
          (SELECT created + interval '1 hour' FROM recent WHERE phone = ${phone}
            ORDER BY created DESC OFFSET 4 LIMIT 1),
          (SELECT created + interval '1 hour' FROM recent WHERE client = ${client}
            ORDER BY created DESC OFFSET 14 LIMIT 1)
        ) - now())))::int AS "retryAfter"
      `.execute(trx);
      const retryAfter = rows[0]!.retryAfter;
      if (retryAfter > 0) return { status: "limited", retryAfter };
      await sql`UPDATE customer_auth.challenges SET consumed = true WHERE phone = ${phone} AND NOT consumed`.execute(trx);
      await sql`INSERT INTO customer_auth.challenges (token, phone, client, mode, proof)
        VALUES (${token}, ${phone}, ${client}, ${mode}, ${proof})`.execute(trx);
      return { status: "ok" };
    }
    if (request.operation === "pilotEnquiries" || request.operation === "status" || request.operation === "saved" || request.operation === "settings" || request.operation === "devices") {
      // Serialize account-wide revocation and device approval before locking individual sessions.
      if (request.operation === "devices" && request.request.action !== "list") {
        await sql`SELECT id FROM customer_auth.accounts WHERE id =
          (SELECT customer FROM customer_auth.sessions WHERE token = ${token}) FOR UPDATE`.execute(trx);
      }
      const result = await sql<{ customer: string; device: string | null; approved: boolean }>`UPDATE customer_auth.sessions SET last_seen = now()
        WHERE token = ${token} AND last_seen > now() - interval '30 minutes'
        AND created > now() - interval '12 hours'
        AND ((device IS NULL AND created > now() - interval '5 minutes')
          OR EXISTS (SELECT 1 FROM customer_auth.devices WHERE id = device AND expires_at > now()))
        RETURNING customer, device, approved_at IS NOT NULL AS approved`.execute(trx);
      const session = result.rows[0];
      if (!session) return { status: "guest" };
      const { customer, device } = session;
      await sql`SELECT set_config('framesetu.customer', ${customer}, true)`.execute(trx);
      if (!device) {
        if (request.operation === "devices" && request.request.action === "finish") {
          const { credential, session: next } = request.request;
          const { rows } = await sql<{ id: string }>`INSERT INTO customer_auth.devices (customer, credential, label)
            SELECT customer, pending_credential, label FROM customer_auth.sessions
            WHERE token = ${token} AND pending_credential = ${credential}
              AND approved_at IS NOT NULL AND created > now() - interval '5 minutes'
            ON CONFLICT (customer, credential) DO UPDATE SET last_used = now(), expires_at = now() + interval '30 days'
            RETURNING id`.execute(trx);
          if (!rows[0]) return { status: "pending" };
          await sql`DELETE FROM customer_auth.sessions WHERE device = ${rows[0].id}`.execute(trx);
          await sql`UPDATE customer_auth.sessions SET token = ${next}, device = ${rows[0].id},
            pending_credential = NULL, approved_at = NULL, pairing = NULL WHERE token = ${token}`.execute(trx);
          return { status: "signedIn" };
        }
        if (request.operation === "status" || request.operation === "devices") {
          return { status: session.approved ? "approved" : "pending" };
        }
        return { status: "guest" };
      }
      if (request.operation === "status") return { status: "signedIn" };
      if (request.operation === "pilotEnquiries") {
        const action = request.request;
        if (action.action === "save") {
          await sql`SELECT id FROM customer_auth.accounts WHERE id = ${customer} FOR UPDATE`.execute(trx);
          await sql`INSERT INTO customer_auth.pilot_enquiries (customer, id, recipients)
            SELECT ${customer}, ${action.id}, ${JSON.stringify(action.recipients)}::jsonb
            WHERE (SELECT count(*) FROM customer_auth.pilot_enquiries WHERE customer = ${customer}) < 30
            ON CONFLICT (customer, id) DO NOTHING`.execute(trx);
        }
        if (action.action === "remove") {
          await sql`DELETE FROM customer_auth.pilot_enquiries WHERE customer = ${customer} AND id = ${action.id}`.execute(trx);
        }
        const { rows } = await sql<PilotEnquiry>`SELECT id, recipients, created_at::text AS created
          FROM customer_auth.pilot_enquiries WHERE customer = ${customer} ORDER BY created_at DESC, id`.execute(trx);
        if (action.action === "save" && !rows.some(item => item.id === action.id)) return { status: "limited" };
        return { status: "ok", enquiries: rows };
      }
      if (request.operation === "devices") {
        const action = request.request;
        if (action.action === "everywhere") {
          await sql`DELETE FROM customer_auth.sessions WHERE customer = ${customer}`.execute(trx);
          await sql`UPDATE customer_auth.challenges SET consumed = true WHERE NOT consumed AND phone =
            (SELECT phone FROM customer_auth.accounts WHERE id = ${customer})`.execute(trx);
          return { status: "guest" };
        }
        if (action.action === "remove") {
          await sql`DELETE FROM customer_auth.devices WHERE customer = ${customer} AND id = ${action.id} AND id <> ${device}`.execute(trx);
        }
        if (action.action === "approve") {
          const approved = await sql`UPDATE customer_auth.sessions SET approved_at = now(), pairing = NULL
            WHERE customer = ${customer} AND pairing = ${action.pairing} AND device IS NULL
            AND created > now() - interval '5 minutes' AND approved_at IS NULL`.execute(trx);
          if (!approved.numAffectedRows) return { status: "expired" };
        }
        const { rows } = await sql<Device>`SELECT id, label, id = ${device} AS current,
          last_used::text AS "lastUsed", expires_at::text AS expires,
          EXISTS (SELECT 1 FROM customer_auth.sessions s WHERE s.device = d.id
            AND last_seen > now() - interval '30 minutes' AND created > now() - interval '12 hours') AS active
          FROM customer_auth.devices d WHERE customer = ${customer} AND expires_at > now()
          ORDER BY (id = ${device}) DESC, last_used DESC`.execute(trx);
        return { status: "ok", devices: rows };
      }
      if (request.operation === "settings") {
        const change = request.request;
        if (change.action === "name") {
          await sql`UPDATE customer_auth.accounts SET name = ${change.name} WHERE id = ${customer}`.execute(trx);
        }
        if (change.action === "preference") {
          const column = change.key === "areaAlerts" ? "area_alerts" : change.key;
          await sql`UPDATE customer_auth.accounts SET ${sql.ref(column)} = ${change.value} WHERE id = ${customer}`.execute(trx);
        }
        const { rows } = await sql<Settings>`SELECT name, reminders, reviews, area_alerts AS "areaAlerts", news
          FROM customer_auth.accounts WHERE id = ${customer}`.execute(trx);
        return { status: "ok", settings: rows[0] };
      }
      const action = request.request;
      if (action.action === "save") {
        await sql`INSERT INTO customer_auth.saved_profiles (customer, profile)
          SELECT ${customer}::uuid, profile FROM unnest(${action.profiles}::text[]) AS profile
          ON CONFLICT DO NOTHING`.execute(trx);
      }
      if (action.action === "remove") {
        await sql`DELETE FROM customer_auth.saved_profiles WHERE customer = ${customer} AND profile = ${action.profile}`.execute(trx);
      }
      const list = await sql<{ profile: string }>`SELECT profile FROM customer_auth.saved_profiles
        WHERE customer = ${customer} ORDER BY saved_at DESC, profile`.execute(trx);
      return { status: "ok", saved: list.rows.map(({ profile }) => profile) };
    }
    if (request.operation === "logout") {
      await sql`DELETE FROM customer_auth.sessions WHERE token = ${token}`.execute(trx);
      await sql`UPDATE customer_auth.challenges SET consumed = true WHERE token = ${token}`.execute(trx);
      return { status: "guest" };
    }
    const { rows } = await sql<{ phone: string; proof: string; mode: string; verified: boolean; attempts: number }>`
      SELECT phone, proof, mode, verified, attempts FROM customer_auth.challenges
      WHERE token = ${token} AND NOT consumed AND created > now() - interval '5 minutes' FOR UPDATE
    `.execute(trx);
    const challenge = rows[0];
    if (!challenge || challenge.verified !== (request.operation === "register")) return { status: "expired" };
    if (request.operation === "attach") {
      if (challenge.proof || challenge.mode !== "2factor") return { status: "expired" };
      await sql`UPDATE customer_auth.challenges SET proof = ${request.proof} WHERE token = ${token}`.execute(trx);
      return { status: "ok" };
    }
    if (request.operation === "attempt") {
      if (challenge.attempts >= 5 || !challenge.proof) return { status: "expired" };
      await sql`UPDATE customer_auth.challenges SET attempts = attempts + 1 WHERE token = ${token}`.execute(trx);
      return { status: "ok", proof: challenge.proof, mode: challenge.mode };
    }
    const created = request.operation === "register" && await sql`INSERT INTO customer_auth.accounts (phone, name)
      VALUES (${challenge.phone}, ${request.name}) ON CONFLICT (phone) DO NOTHING`.execute(trx);
    const account = await sql<{ id: string }>`SELECT id FROM customer_auth.accounts WHERE phone = ${challenge.phone} FOR UPDATE`.execute(trx);
    if (!account.rows[0]) {
      await sql`UPDATE customer_auth.challenges SET verified = true WHERE token = ${token}`.execute(trx);
      return { status: "register" };
    }
    await sql`UPDATE customer_auth.challenges SET consumed = true, verified = true WHERE token = ${token}`.execute(trx);
    const customer = account.rows[0].id;
    const { credential, label, session, pairing } = request;
    const trusted = created && created.numAffectedRows
      ? await sql<{ id: string }>`INSERT INTO customer_auth.devices (customer, credential, label)
          VALUES (${customer}, ${credential}, ${label}) RETURNING id`.execute(trx)
      : await sql<{ id: string }>`UPDATE customer_auth.devices SET last_used = now(), expires_at = now() + interval '30 days'
          WHERE customer = ${customer} AND credential = ${credential} AND expires_at > now() RETURNING id`.execute(trx);
    const device = trusted.rows[0]?.id;
    if (device) {
      await sql`DELETE FROM customer_auth.sessions WHERE device = ${device}`.execute(trx);
      await sql`INSERT INTO customer_auth.sessions (token, customer, device) VALUES (${session}, ${customer}, ${device})`.execute(trx);
      return { status: "signedIn" };
    }
    await sql`INSERT INTO customer_auth.sessions (token, customer, pending_credential, label, pairing)
      VALUES (${session}, ${customer}, ${credential}, ${label}, ${pairing})`.execute(trx);
    return { status: "pending" };
  });
}
