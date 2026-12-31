import { execFileSync, spawn } from "node:child_process";
import { randomBytes, randomUUID } from "node:crypto";
import { once } from "node:events";
import { mkdtemp, readFile, rm, rmdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";
import { encryptedDump, openDump } from "../../apps/functions/scripts/backup.mjs";
import { sql, verifyHostedPostgres } from "../../packages/database/src/index";
import { migrate, readMigrations } from "../../packages/database/src/migrations";
import { disposablePostgres } from "./postgres";

it("restores a PostgreSQL 17 database on 18 and preserves migration history and customer records", async () => {
  const source = await disposablePostgres("17");
  const directory = await mkdtemp(join(tmpdir(), "framesetu-upgrade-"));
  const path = join(directory, "archive.enc");
  let target: Awaited<ReturnType<typeof disposablePostgres>> | undefined;
  try {
    const migrations = await readMigrations();
    await migrate(source.db, migrations);
    const id = randomUUID();
    await sql`INSERT INTO customer_auth.accounts (id, phone, name) VALUES (${id}, 'fixture', 'Sample')`.execute(source.db);
    await expect(verifyHostedPostgres(source.db, "fs_migration")).rejects.toThrow("PostgreSQL 18");

    const key = randomBytes(32);
    const dump = spawn("docker", ["exec", source.container, "pg_dump", "-U", "framesetu_phase0",
      "--format=custom", "--no-owner", "--no-acl", "framesetu_phase0"], { stdio: ["ignore", "pipe", "ignore"] });
    const [exit] = await Promise.all([once(dump, "close"), encryptedDump(dump.stdout, path, key, "upgrade")]);
    expect(exit[0]).toBe(0);
    const archive = openDump(await readFile(path), key, "upgrade");
    target = await disposablePostgres("18");
    execFileSync("docker", ["exec", "-i", target.container, "pg_restore", "-U", "framesetu_phase0",
      "--single-transaction", "--exit-on-error", "--no-owner", "--no-acl", "-d", "framesetu_phase0"],
      { input: archive, timeout: 30000 });
    expect(await migrate(target.db, migrations, true)).toEqual([]);
    expect((await sql`SELECT id, name FROM customer_auth.accounts`.execute(target.db)).rows).toEqual([{ id, name: "Sample" }]);
    await sql`CREATE ROLE fs_migration NOLOGIN`.execute(target.db);
    await sql`CREATE ROLE fs_backup NOLOGIN`.execute(target.db);
    await target.db.transaction().execute(async trx => {
      await sql`SET LOCAL ROLE fs_migration`.execute(trx);
      await verifyHostedPostgres(trx, "fs_migration");
      await expect(verifyHostedPostgres(trx, "fs_backup")).rejects.toThrow("fs_backup");
      await sql`SET LOCAL ROLE fs_backup`.execute(trx);
      await verifyHostedPostgres(trx, "fs_backup");
    });
  } finally {
    await Promise.all([target?.close(), source.close()]);
    await rm(path, { force: true });
    await rmdir(directory);
  }
}, 60000);
