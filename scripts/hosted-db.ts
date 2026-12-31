import { createDatabase, verifyHostedPostgres } from "../packages/database/src/index.ts";
import { databaseRegion, neonConnection } from "../packages/database/src/connection.ts";
import { migrate, readMigrations } from "../packages/database/src/migrations.ts";

const env = process.env;
if (env.VERCEL_ENV || !["staging", "production"].includes(env.FRAMESETU_ENV ?? "") ||
  env.FRAMESETU_INDIA_RESIDENCY !== "verified") throw new Error("Use an approved India migration runner");
const config = neonConnection(env.DIRECT_DATABASE_URL, "migration", databaseRegion(env));
const db = createDatabase(config);
try {
  await verifyHostedPostgres(db, "fs_migration");
  const files = await readMigrations();
  const applied = await migrate(db, files, !process.argv.includes("--apply"));
  console.log("Verified migrations", files.length, "Applied", applied.length);
} catch {
  console.error("Hosted database verification failed. Check connectivity, roles and migration history.");
  process.exitCode = 1;
} finally {
  await db.destroy();
}
