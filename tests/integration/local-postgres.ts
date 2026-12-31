import { disposablePostgres } from "./postgres.ts";
import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";
import { createDatabase, sql } from "../../packages/database/src/index.ts";
import { migrate, readMigrations } from "../../packages/database/src/migrations.ts";

if (existsSync(".env")) loadEnvFile(".env");
const password = process.env.FRAMESETU_LOCAL_DB_PASSWORD;
if (!password || (process.env.FRAMESETU_ENV ?? "local") !== "local") {
  throw new Error("A local development password and local environment are required.");
}

const disposable = process.argv.includes("--disposable") ? await disposablePostgres() : undefined;
const db = disposable?.db ?? createDatabase({
  host: "127.0.0.1", port: 15432, database: "framesetu_local", user: "framesetu_local",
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
  if (!row || !row.version.startsWith((disposable?.major ?? "17") + ".") || row.database !== (disposable ? "framesetu_phase0" : "framesetu_local")) {
    throw new Error("Unexpected local PostgreSQL instance.");
  }
  console.log("Local database verified", row);
  if (process.argv.includes("--migrate")) {
    const applied = await migrate(db, await readMigrations());
    console.log("Applied migrations:", applied.length, applied.join(", "));
  }
} finally {
  if (disposable) await disposable.close();
  else await db.destroy();
}
