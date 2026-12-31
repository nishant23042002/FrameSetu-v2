import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { sql, type createDatabase } from "./index.ts";

type Database = ReturnType<typeof createDatabase>;

export async function readMigrations(directory = "database/migrations") {
  const names = (await readdir(directory)).filter(name => name.endsWith(".sql")).sort();
  return Promise.all(names.map(async (name, index) => {
    if (!/^[0-9]{3}_[a-z0-9_]+\.sql$/.test(name) || Number(name.slice(0, 3)) !== index + 1) {
      throw new Error("Missing, duplicate or invalid migration number: " + name);
    }
    const source = (await readFile(join(directory, name), "utf8")).replaceAll("\r\n", "\n");
    const body = source.trim().match(/^BEGIN;([\s\S]+)COMMIT;$/);
    if (!body || /\b(?:BEGIN|COMMIT|ROLLBACK)\s*;/i.test(body[1]!)) {
      throw new Error("Expected one transaction in " + name);
    }
    return { name, checksum: createHash("sha256").update(source).digest("hex"), body: body[1]! };
  }));
}

export async function migrate(db: Database, migrations: Awaited<ReturnType<typeof readMigrations>>, checkOnly = false) {
  return db.transaction().execute(async trx => {
    await sql`SELECT pg_advisory_xact_lock(hashtext('framesetu:migrations'))`.execute(trx);
    if (!checkOnly) await sql`CREATE TABLE IF NOT EXISTS public.schema_migrations (
      name text PRIMARY KEY, checksum text NOT NULL, applied_at timestamptz NOT NULL DEFAULT now()
    )`.execute(trx);
    const { rows } = await sql<{ name: string; checksum: string }>`
      SELECT name, checksum FROM public.schema_migrations ORDER BY name`.execute(trx);
    if (!rows.length) {
      const { rows: schemas } = await sql`SELECT 1 FROM pg_namespace
        WHERE nspname IN ('customer_auth', 'creator_auth', 'staff_auth')`.execute(trx);
      if (schemas.length) throw new Error("Existing untracked schema. Verify its history before adopting this runner.");
    }
    for (const [index, row] of rows.entries()) {
      const expected = migrations[index];
      if (row.name !== expected?.name || row.checksum !== expected.checksum) {
        throw new Error("Migration history mismatch: " + row.name);
      }
    }
    const pending = migrations.slice(rows.length);
    if (checkOnly && pending.length) throw new Error("Pending migrations");
    for (const migration of pending) {
      // Only trusted, checked-in migration files reach this runner.
      await sql.raw(migration.body).execute(trx);
      await sql`INSERT INTO public.schema_migrations (name, checksum)
        VALUES (${migration.name}, ${migration.checksum})`.execute(trx);
    }
    return pending.map(migration => migration.name);
  });
}
