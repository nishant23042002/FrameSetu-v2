import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";
import { createDatabase, sql } from "../../packages/database/src/index.ts";

if (existsSync(".env")) loadEnvFile(".env");
const password = process.env.FRAMESETU_LOCAL_DB_PASSWORD;
if (!password || (process.env.FRAMESETU_ENV ?? "local") !== "local") {
  throw new Error("A local development password and local environment are required.");
}

const db = createDatabase({
  host: "127.0.0.1", port: 55432, database: "framesetu_local", user: "framesetu_local",
  password, connectionTimeoutMillis: 5000, max: 1,
});
try {
  const result = await db.transaction().execute(async (trx) => {
    return sql<{ version: string; database: string; tables: number }>`
      SELECT current_setting('server_version') AS version, current_database() AS database,
        (SELECT count(*)::integer FROM pg_tables WHERE schemaname = 'public') AS tables
    `.execute(trx);
  });
  const row = result.rows[0];
  if (!row || !row.version.startsWith("17.") || row.database !== "framesetu_local") {
    throw new Error("Unexpected local PostgreSQL instance.");
  }
  console.log("Local database verified", row);
} finally {
  await db.destroy();
}
