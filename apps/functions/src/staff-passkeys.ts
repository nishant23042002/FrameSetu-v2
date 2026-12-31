import { sql, type createDatabase } from "@framesetu/database";
import { generateAuthenticationOptions, generateRegistrationOptions, verifyAuthenticationResponse, verifyRegistrationResponse,
  type AuthenticationResponseJSON, type RegistrationResponseJSON } from "@simplewebauthn/server";
import type { StaffAction, StaffOperation, StaffState } from "@framesetu/operations-contracts";
import { signInLimit } from "./staff-throttle";
import { manage, type Actor } from "./staff-team";

type Database = ReturnType<typeof createDatabase>;
type Account = Actor & { access_version: number; invite_valid: boolean; invite_digest: string | null };
type Challenge = {
  challenge: string; grant_id: string | null; access_version: number | null; session_token: string | null;
  operation: StaffOperation & { registration?: boolean };
};
type Key = { id: string; credential_id: string; public_key: Buffer; counter: string };
export type Context = {
  workforce?: { email: string; subject: string };
  origin: string; current: string; ticket: string; next: string;
  digest: (value: string) => string; keyed: (value: string) => string;
};

async function account(db: Database, grant: string | null, email: string | null, credential: string | null) {
  const { rows: [staff] } = await sql<Account>`
    SELECT a.id, a.email, a.name, a.access_version, a.invite_digest, a.invite_expires > now() AS invite_valid,
      g.role, g.id AS grant_id
    FROM staff_auth.accounts a JOIN staff_auth.grants g ON g.account = a.id
    WHERE a.disabled_at IS NULL AND g.revoked_at IS NULL AND g.role IN ('owner','reviewer')
      AND (g.id = ${grant} OR a.email = ${email} OR EXISTS (
        SELECT 1 FROM staff_auth.passkeys WHERE account = a.id AND credential_id = ${credential} AND revoked_at IS NULL))
    FOR UPDATE OF a, g`.execute(db);
  return staff;
}

async function keys(db: Database, id: string) {
  return (await sql<Key>`SELECT id, credential_id, public_key, counter FROM staff_auth.passkeys
    WHERE account = ${id} AND revoked_at IS NULL FOR UPDATE`.execute(db)).rows;
}

async function issue(db: Database, ctx: Context, op: Challenge["operation"], staff?: Account): Promise<StaffState> {
  const rpID = new URL(ctx.origin).hostname;
  const registration = op.type === "activate" || op.registration === true;
  const devices = staff ? await keys(db, staff.id) : [];
  const credentials = devices.filter(key => op.type !== "revoke" || key.id !== op.id).map(key => ({ id: key.credential_id }));
  const options = registration && staff
    ? await generateRegistrationOptions({
      rpName: ctx.workforce ? "FrameSetu staff" : "FrameSetu staff · Local", rpID, userName: staff.email, userDisplayName: staff.name,
      userID: new TextEncoder().encode(staff.id), attestationType: "none", excludeCredentials: credentials,
      authenticatorSelection: { residentKey: "required", userVerification: "required" }, timeout: 90000,
    })
    : await generateAuthenticationOptions({ rpID, userVerification: "required", timeout: 90000,
      allowCredentials: staff ? credentials : undefined });
  const session = op.type === "login" || op.type === "activate" ? null : ctx.current;
  await sql`DELETE FROM staff_auth.challenges WHERE expires_at <= now() OR ticket = ${ctx.ticket}`.execute(db);
  await sql`INSERT INTO staff_auth.challenges (ticket, challenge, grant_id, access_version, session_token, operation)
    VALUES (${ctx.next}, ${options.challenge}, ${staff?.grant_id ?? null}, ${staff?.access_version ?? null},
      ${session}, ${JSON.stringify(op)}::jsonb)`.execute(db);
  return { status: "challenge", registration, options };
}

export async function startProof(db: Database, ctx: Context, op: StaffOperation, actor?: Actor): Promise<StaffState> {
  if (op.type === "login") {
    const limit = await signInLimit(db, "passkey-login", ctx.keyed);
    if (limit.blocked) return { status: "invalid" };
    await limit.record("challenge");
    return issue(db, ctx, op);
  }
  if (op.type === "activate") {
    const limit = await signInLimit(db, op.email, ctx.keyed);
    if (limit.blocked) {
      await limit.record("blocked");
      return { status: "invalid" };
    }
    const staff = await account(db, null, op.email, null);
    if (!staff?.invite_valid || staff.invite_digest !== ctx.digest(op.invitation) || (await keys(db, staff.id)).length) {
      await limit.record("failure");
      return { status: "invalid" };
    }
    await limit.record("challenge");
    return issue(db, ctx, { ...op, invitation: staff.invite_digest }, staff);
  }
  if (!actor || (op.type !== "add" && op.type !== "revoke" && actor.role !== "owner")) return { status: "invalid" };
  if (actor.role === "owner") {
    const { rows } = await sql`SELECT 1 FROM staff_auth.review_team WHERE grant_id = ${actor.grant_id} AND role = 'owner'`.execute(db);
    if (!rows.length) return { status: "invalid" };
  }
  const staff = await account(db, actor.grant_id, null, null);
  return staff ? issue(db, ctx, op, staff) : { status: "invalid" };
}

async function verify(db: Database, ctx: Context, challenge: Challenge, staff: Account,
  response: Extract<StaffAction, { action: "finish" }>["response"]) {
  const expected = { expectedOrigin: ctx.origin, expectedRPID: new URL(ctx.origin).hostname,
    expectedChallenge: challenge.challenge, requireUserVerification: true };
  const devices = await keys(db, staff.id);
  const op = challenge.operation;
  if (response.id !== response.rawId) return;
  if (op.type === "activate" || (op.type === "add" && op.registration)) {
    if (!response.response.attestationObject || (op.type === "activate" && (devices.length || !staff.invite_valid ||
      staff.invite_digest !== op.invitation))) return;
    const result = await verifyRegistrationResponse({ ...expected, response: response as RegistrationResponseJSON }).catch(() => null);
    if (!result?.verified || !result.registrationInfo.userVerified) return;
    const { credential } = result.registrationInfo;
    const { rows: [key] } = await sql<{ id: string }>`
      INSERT INTO staff_auth.passkeys (account, credential_id, public_key, counter, label)
      VALUES (${staff.id}, ${credential.id}, ${Buffer.from(credential.publicKey)}, ${credential.counter}, ${op.label})
      ON CONFLICT DO NOTHING RETURNING id`.execute(db);
    if (!key) return;
    if (op.type === "activate") {
      await sql`UPDATE staff_auth.accounts SET invite_digest = NULL, invite_expires = NULL, password_hash = NULL,
        factor_version = NULL, last_step = NULL WHERE id = ${staff.id}`.execute(db);
    }
    return key.id;
  }
  const key = devices.find(device => device.credential_id === response.id);
  if (op.type === "revoke" && key?.id === op.id) return;
  if (!key || !response.response.signature || !response.response.authenticatorData) return;
  if (response.response.userHandle !== Buffer.from(staff.id).toString("base64url")) return;
  const result = await verifyAuthenticationResponse({ ...expected, response: response as AuthenticationResponseJSON,
    credential: { id: key.credential_id, publicKey: new Uint8Array(key.public_key), counter: Number(key.counter) },
  }).catch(() => null);
  if (!result?.verified || !result.authenticationInfo.userVerified) return;
  await sql`UPDATE staff_auth.passkeys SET counter = ${result.authenticationInfo.newCounter}, last_used = now()
    WHERE id = ${key.id}`.execute(db);
  return key.id;
}

export async function finishProof(db: Database, ctx: Context, response: Extract<StaffAction, { action: "finish" }>["response"],
  actor?: Actor): Promise<StaffState> {
  const { rows: [challenge] } = await sql<Challenge>`DELETE FROM staff_auth.challenges
    WHERE ticket = ${ctx.ticket} AND expires_at > now() RETURNING *`.execute(db);
  if (!challenge || (challenge.session_token && (challenge.session_token !== ctx.current || actor?.grant_id !== challenge.grant_id))) {
    return { status: "invalid" };
  }
  const op = challenge.operation;
  const staff = await account(db, challenge.grant_id, null, op.type === "login" ? response.id : null);
  if (ctx.workforce && staff?.email !== ctx.workforce.email) return { status: "invalid" };
  const limit = await signInLimit(db, staff?.email ?? "unknown-passkey", ctx.keyed);
  if (limit.blocked) {
    await limit.record("blocked");
    return { status: "invalid" };
  }
  const key = staff && (challenge.access_version === null || staff.access_version === challenge.access_version)
    ? await verify(db, ctx, challenge, staff, response) : undefined;
  if (!staff || !key) {
    await limit.record("failure");
    if (actor) await sql`INSERT INTO staff_auth.audit (grant_id, action, result) VALUES (${actor.grant_id}, ${op.type}, 'denied')`.execute(db);
    return { status: "invalid" };
  }
  if (op.type === "add" && !op.registration) return issue(db, ctx, { ...op, registration: true }, staff);
  if (op.type === "login" || op.type === "activate") {
    await limit.record("verified");
    await sql`UPDATE staff_auth.recoveries SET closed_at = now() WHERE account = ${staff.id} AND closed_at IS NULL`.execute(db);
    await sql`DELETE FROM staff_auth.sessions WHERE token = ${ctx.current}`.execute(db);
    await sql`INSERT INTO staff_auth.sessions (token, grant_id, access_version, verified_at, passkey)
      VALUES (${ctx.next}, ${staff.grant_id}, ${staff.access_version}, now(), ${key})`.execute(db);
    await sql`INSERT INTO staff_auth.audit (grant_id, action) VALUES (${staff.grant_id}, ${op.type === "login" ? "sign-in" : "activate"})`.execute(db);
    return { status: "signedIn", role: staff.role, name: staff.name, email: staff.email, verifiedAt: new Date().toISOString() };
  }
  const state = op.type === "add" ? { status: "updated" as const } : await manage(db, staff, op, ctx.digest);
  await sql`INSERT INTO staff_auth.audit (grant_id, action, target, result)
    VALUES (${staff.grant_id}, ${op.type}, ${"id" in op ? op.id : null}, ${state.status})`.execute(db);
  return state;
}

export async function requestRecovery(db: Database, email: string, ctx: Context): Promise<StaffState> {
  const limit = await signInLimit(db, email, ctx.keyed);
  if (!limit.blocked) {
    const staff = await account(db, null, email, null);
    if (staff && (await keys(db, staff.id)).length) {
      const { rows } = await sql`INSERT INTO staff_auth.recoveries (account) VALUES (${staff.id}) ON CONFLICT DO NOTHING RETURNING id`.execute(db);
      if (rows.length) await sql`INSERT INTO staff_auth.audit (grant_id, action, target, result)
        VALUES (${staff.grant_id}, 'recovery-request', ${staff.id}, 'pending')`.execute(db);
    }
    await limit.record("challenge");
  }
  return { status: "requested" };
}
