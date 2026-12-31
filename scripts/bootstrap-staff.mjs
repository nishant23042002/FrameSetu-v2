import { spawnSync } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import { closeSync, openSync, unlinkSync, writeFileSync } from "node:fs";

// Local bootstrap only. Once an owner has enrolled, recovery requires independent review.
const output = "staff-passkey.local";
const email = process.argv[2]?.trim().toLowerCase();
const name = process.argv[3]?.trim();
if (email && (!/^[a-z0-9.+_-]+@[a-z0-9.-]+\.test$/.test(email) || !name || name.length > 80)) {
  throw new Error("Fresh databases require a local .test email and a name.");
}
const literal = value => "'" + value.replaceAll("'", "''") + "'";
const initial = email && name ? `
  WITH account AS (
    INSERT INTO staff_auth.accounts (name, email)
    SELECT ${literal(name)}, ${literal(email)} WHERE NOT EXISTS (SELECT 1 FROM staff_auth.grants WHERE role = 'owner')
    RETURNING id
  ), granted AS (
    INSERT INTO staff_auth.grants (account, role) SELECT id, 'owner' FROM account RETURNING id
  ) INSERT INTO staff_auth.review_team (role, grant_id) SELECT 'owner', id FROM granted;
` : "";
const invitation = randomBytes(32).toString("base64url");
const digest = createHash("sha256").update(invitation).digest("hex");
const sql = `
  BEGIN;
  SELECT pg_advisory_xact_lock(hashtext('staff-access'));
  ${initial}
  WITH recipient AS (
    UPDATE staff_auth.accounts a SET invite_digest = '${digest}', invite_expires = now() + interval '24 hours',
      access_version = access_version + 1
    FROM staff_auth.grants g JOIN staff_auth.review_team t ON t.grant_id = g.id
    WHERE t.role = 'owner' AND g.role = 'owner' AND g.revoked_at IS NULL AND g.account = a.id
      AND a.disabled_at IS NULL AND (a.invite_expires IS NULL OR a.invite_expires <= now())
      AND NOT EXISTS (SELECT 1 FROM staff_auth.passkeys WHERE account = a.id)
    RETURNING a.email, g.id
  ), recorded AS (
    INSERT INTO staff_auth.audit (grant_id, action, result) SELECT id, 'bootstrap', 'issued' FROM recipient
  ) SELECT email FROM recipient;
  COMMIT;
`;
if (process.env.VERCEL_ENV || (process.env.FRAMESETU_ENV && process.env.FRAMESETU_ENV !== "local")) {
  throw new Error("Local use only.");
}
const file = openSync(output, "wx", 0o600);
try {
  const result = spawnSync("docker", ["compose", "exec", "-T", "postgres", "psql", "-qAt", "-v", "ON_ERROR_STOP=1",
    "-U", "framesetu_local", "-d", "framesetu_local"], { input: sql, encoding: "utf8" });
  const email = result.stdout?.trim();
  if (result.status !== 0 || !email || !email.includes("@")) throw new Error();
  writeFileSync(file, `Staff sign-in: http://staff.localhost:3000/admin/sign-in\nEmail: ${email}\nInvitation: ${invitation}\nExpires in 24 hours. Delete this file after activation.\n`);
  console.log("Local owner enrollment saved to staff-passkey.local.");
} catch {
  closeSync(file);
  unlinkSync(output);
  console.error("Owner bootstrap unavailable. Check migration 022 and the existing owner slot.");
  process.exit(1);
}
closeSync(file);
