import { createDatabase, sql } from "@framesetu/database";
import { runtimeConnections, type RuntimeRole } from "@framesetu/database/connection";

const pools = new Map<RuntimeRole, ReturnType<typeof createDatabase>>();

export function hostedDatabase(role: RuntimeRole) {
  const pilot = process.env.FRAMESETU_PILOT === "1";
  if (!["production", "staging"].includes(process.env.FRAMESETU_ENV ?? "") ||
    process.env.FRAMESETU_INDIA_RESIDENCY !== "verified" ||
    (pilot ? role !== "customer" : process.env.FRAMESETU_OPERATIONAL !== "1")) {
    throw new Error("Hosted operation unavailable");
  }
  const current = pools.get(role);
  if (current) return current;
  const config = runtimeConnections(process.env, pilot)[role];
  if (!config) throw new Error("Missing runtime role");
  const db = createDatabase(config);
  pools.set(role, db);
  return db;
}

export async function allowRequest(db: ReturnType<typeof createDatabase>, client: string, enquiry: boolean) {
  return db.transaction().execute(async trx => {
    await sql`SELECT pg_advisory_xact_lock(hashtextextended(${client}, 0))`.execute(trx);
    const { rows } = await sql`INSERT INTO operations.request_limits (client, enquiry)
      SELECT ${client}, ${enquiry} WHERE (SELECT count(*) FROM operations.request_limits
        WHERE client = ${client} AND enquiry = ${enquiry} AND created_at > now() - interval '1 hour') < ${enquiry ? 30 : 15}
      RETURNING 1`.execute(trx);
    return rows.length === 1;
  });
}
