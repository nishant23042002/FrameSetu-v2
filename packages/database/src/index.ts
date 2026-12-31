import { Kysely, PostgresDialect, sql } from "kysely";
import { Pool, type PoolConfig } from "pg";
export { sql } from "kysely";

export function createDatabase(config: PoolConfig) {
  const pool = new Pool(config);
  // An idle connection can disappear during a serverless freeze or a database restart.
  pool.on("error", () => console.warn("Idle PostgreSQL connection lost"));
  return new Kysely<Record<string, never>>({
    dialect: new PostgresDialect({ pool }),
  });
}

export async function verifyHostedPostgres(db: ReturnType<typeof createDatabase>, role: "fs_migration" | "fs_backup") {
  const { rows: [server] } = await sql<{ version: number; user: string }>`
    SELECT current_setting('server_version_num')::int AS version, current_user AS "user"
  `.execute(db);
  if (!server || Math.floor(server.version / 10000) !== 18 || server.user !== role) {
    throw new Error("Expected PostgreSQL 18 and the dedicated " + role + " login");
  }
}
