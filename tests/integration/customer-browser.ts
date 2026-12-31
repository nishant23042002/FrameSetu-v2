import { execFileSync } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import { sql } from "../../packages/database/src/index.ts";
import { createRequire } from "node:module";
import { migrate, readMigrations } from "../../packages/database/src/migrations.ts";
import { disposablePostgres } from "./postgres.ts";

const preview = process.argv.includes("--preview");
const pilot = preview || process.argv.includes("--pilot");
const fixture = await disposablePostgres();
try {
  await migrate(fixture.db, await readMigrations());
  const require = createRequire(import.meta.url);
  const invitation = randomBytes(32).toString("base64url");
  const digest = createHash("sha256").update(invitation).digest("hex");
  if (!pilot) await sql`
    WITH account AS (INSERT INTO staff_auth.accounts (name, email, invite_digest, invite_expires)
      VALUES ('Browser test', 'staff@example.test', ${digest}, now() + interval '1 day') RETURNING id),
    grant_row AS (INSERT INTO staff_auth.grants (account, role) SELECT id, 'owner' FROM account RETURNING id)
    INSERT INTO staff_auth.review_team (role, grant_id) SELECT 'owner', id FROM grant_row`.execute(fixture.db);
  const args = preview
    ? [require.resolve("../../apps/web/node_modules/next/dist/bin/next"), "dev", "apps/web", "--hostname", "127.0.0.1", "--port", "3417"]
    : [require.resolve("@playwright/test/cli"), "test", "-g", pilot ? "pilot saves" : "My Enquiries only shows|staff idle"];
  execFileSync(process.execPath, args, {
    stdio: "inherit",
    env: {
      ...process.env, FRAMESETU_ENV: "local", FRAMESETU_E2E: "1", FRAMESETU_SHOWCASE: "0",
      FRAMESETU_STAFF_ORIGIN: "http://staff.localhost:3417", FRAMESETU_PUBLIC_ORIGIN: "http://localhost:3417",
      FRAMESETU_PILOT: pilot ? "1" : "0", FRAMESETU_TEST_INVITATION: pilot ? undefined : invitation,
      FRAMESETU_LOCAL_AUTH: "1", FRAMESETU_OTP_MODE: "dummy", FRAMESETU_TEST_DB_PORT: fixture.port,
      FRAMESETU_LOCAL_DB_PASSWORD: fixture.password, FRAMESETU_AUTH_SECRET: randomBytes(32).toString("hex"),
    },
  });
} finally {
  await fixture.close();
}
