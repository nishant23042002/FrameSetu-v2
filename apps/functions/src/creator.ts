import { timingSafeEqual } from "node:crypto";
import { Secret, TOTP } from "otpauth";
import { sql } from "@framesetu/database";
import type { localDatabase } from "./customer.ts";
import type { CreatorAccount, CreatorAccountFields } from "@framesetu/operations-contracts";
import { accountDraft } from "./creator-account.ts";

type Database = ReturnType<typeof localDatabase>;
type Device = { id: string; label: string; current: boolean; active: boolean; lastUsed: string };
export type CreatorResult = {
  status: "guest" | "code" | "setup" | "factor" | "signedIn" | "wrong" | "expired" | "limited" | "unavailable" | "blocked" | "conflict";
  draft?: CreatorAccount;
  devices?: Device[];
  setupKey?: string;
  setupUri?: string;
  expiresIn?: number;
  attemptsLeft?: number;
  prepared?: string[];
  devCode?: string;
  retryAfter?: number;
};

export async function issueCreatorCode(db: Database, phone: string, token: string, proof: string, mobileSuffix: string): Promise<CreatorResult> {
  return db.transaction().execute(async (trx) => {
    await sql`SELECT pg_advisory_xact_lock(hashtextextended(${phone}, 0))`.execute(trx);
    const { rows } = await sql<{ wait: number }>`SELECT greatest(0, ceil(extract(epoch FROM greatest(
      max(created) + interval '60 seconds',
      (SELECT created + interval '1 hour' FROM creator_auth.codes WHERE phone = ${phone}
        ORDER BY created DESC OFFSET 4 LIMIT 1)
    ) - now())))::int AS wait FROM creator_auth.codes WHERE phone = ${phone}`.execute(trx);
    if (rows[0]!.wait) return { status: "limited", retryAfter: rows[0]!.wait };
    await sql`UPDATE creator_auth.codes SET used = true WHERE phone = ${phone} AND NOT used`.execute(trx);
    await sql`INSERT INTO creator_auth.codes (phone, token, proof, mobile_suffix) VALUES (${phone}, ${token}, ${proof}, ${mobileSuffix})`.execute(trx);
    return { status: "code" };
  });
}

export async function verifyCreatorCode(db: Database, token: string, proof: string, session: string, credential: string): Promise<CreatorResult> {
  return db.transaction().execute(async (trx) => {
    const { rows } = await sql<{ phone: string; proof: string; mobile_suffix: string | null }>`UPDATE creator_auth.codes SET attempts = attempts + 1
      WHERE token = ${token} AND NOT used AND attempts < 5 AND created > now() - interval '5 minutes'
      RETURNING phone, proof, mobile_suffix`.execute(trx);
    const code = rows[0];
    if (!code) return { status: "expired" };
    if (!timingSafeEqual(Buffer.from(code.proof), Buffer.from(proof))) return { status: "wrong" };
    await sql`UPDATE creator_auth.codes SET used = true WHERE token = ${token}`.execute(trx);
    const account = await sql<{ id: string }>`INSERT INTO creator_auth.accounts (phone, mobile_suffix) VALUES (${code.phone}, ${code.mobile_suffix})
      ON CONFLICT (phone) DO UPDATE SET mobile_suffix = coalesce(excluded.mobile_suffix, creator_auth.accounts.mobile_suffix) RETURNING id`.execute(trx);
    const id = account.rows[0]!.id;
    const known = await sql<{ id: string }>`UPDATE creator_auth.devices SET last_used = now()
      WHERE account = ${id} AND credential = ${credential} AND last_used > now() - interval '30 days' RETURNING id`.execute(trx);
    const device = known.rows[0]?.id ?? null;
    await sql`INSERT INTO creator_auth.sessions (token, account, device, verified_at)
      VALUES (${session}, ${id}, ${device}, CASE WHEN ${device}::uuid IS NOT NULL THEN now() END)`.execute(trx);
    return { status: device ? "signedIn" : "factor" };
  });
}

type Action =
  | { action: "readAccount" }
  | { action: "saveAccount"; revision: number; fields: CreatorAccountFields }
  | { action: "status" | "navigation" | "logout" | "everywhere" | "dashboard" }
  | { action: "prepare"; step: string; ready: boolean }
  | { action: "replaceTestFactor"; phone: string; version: string }
  | { action: "remove"; id: string }
  | { action: "factor"; code: string; next: string; remember: boolean; credential: string; label: string };

export async function creatorSecurity(db: Database, token: string, input: Action, keyed: (value: string) => string, mode: "dummy" | "sms" = "dummy"): Promise<CreatorResult> {
  return db.transaction().execute(async (trx) => {
    const { rows } = await sql<{ account: string; device: string | null; verified: boolean; lastStep: string | null; attempts: number; expiresIn: number; version: string; replacement: string | null; phone: string }>`
      SELECT s.account, s.device, s.verified_at IS NOT NULL AS verified, a.last_step AS "lastStep", s.attempts,
        a.phone, a.factor_version AS version, s.replacement_version AS replacement,
        ceil(extract(epoch FROM s.created + interval '5 minutes' - now()))::int AS "expiresIn"
      FROM creator_auth.sessions s JOIN creator_auth.accounts a ON a.id = s.account
      WHERE s.token = ${token} AND s.last_seen > now() - interval '30 minutes'
        AND s.created > now() - interval '12 hours'
        AND (s.verified_at IS NOT NULL OR s.created > now() - interval '5 minutes')
      FOR UPDATE OF a, s`.execute(trx);
    const session = rows[0];
    if (!session) return { status: "guest" };
    const { account, device, verified, lastStep } = session;
    if (input.action === "replaceTestFactor") {
      if (mode !== "dummy" || verified || lastStep === null || input.phone !== session.phone) return { status: "blocked" };
      await sql`UPDATE creator_auth.sessions SET replacement_version = ${input.version} WHERE token = ${token}`.execute(trx);
      session.replacement = input.version;
    }
    if (input.action === "navigation") return { status: verified ? "signedIn" : "guest" };
    if (!verified && (input.action === "dashboard" || input.action === "prepare" || input.action === "readAccount" || input.action === "saveAccount")) return { status: "guest" };
    if (input.action === "logout") {
      await sql`DELETE FROM creator_auth.sessions WHERE token = ${token}`.execute(trx);
      return { status: "guest" };
    }
    if (!verified) {
      if (session.attempts >= 5) return { status: "expired" };
      const version = session.replacement ?? session.version;
      const secret = Secret.fromHex(keyed("creator-authenticator:" + account + version).slice(0, 40));
      const authenticator = new TOTP({ secret, issuer: "FrameSetu", label: mode === "sms" ? "Creator SMS test" : "Creator Dev" });
      if (input.action !== "factor") {
        const expiresIn = session.expiresIn;
        return lastStep === null || session.replacement
          ? { status: "setup", setupKey: secret.base32, setupUri: authenticator.toString(), expiresIn }
          : { status: "factor", expiresIn };
      }
      const timestamp = Date.now();
      const delta = authenticator.validate({ token: input.code, timestamp, window: 1 });
      const step = Math.floor(timestamp / 30000) + (delta ?? 0);
      if (delta === null || (!session.replacement && lastStep !== null && step <= Number(lastStep))) {
        await sql`UPDATE creator_auth.sessions SET attempts = attempts + 1 WHERE token = ${token}`.execute(trx);
        const attemptsLeft = 4 - session.attempts;
        return attemptsLeft ? { status: "wrong", attemptsLeft } : { status: "expired" };
      }
      if (session.replacement) {
        await sql`DELETE FROM creator_auth.sessions WHERE account = ${account} AND token <> ${token}`.execute(trx);
        await sql`DELETE FROM creator_auth.devices WHERE account = ${account}`.execute(trx);
      }
      await sql`UPDATE creator_auth.accounts SET last_step = ${step}, factor_version = ${version} WHERE id = ${account}`.execute(trx);
      const trusted = input.remember ? await sql<{ id: string }>`INSERT INTO creator_auth.devices (account, credential, label)
        VALUES (${account}, ${input.credential}, ${input.label})
        ON CONFLICT (account, credential) DO UPDATE SET last_used = now() RETURNING id`.execute(trx) : null;
      await sql`UPDATE creator_auth.sessions SET token = ${input.next}, verified_at = now(), last_seen = now(), replacement_version = NULL,
        device = ${trusted?.rows[0]?.id ?? null} WHERE token = ${token}`.execute(trx);
      return { status: "signedIn" };
    }
    if (input.action === "everywhere") {
      await sql`DELETE FROM creator_auth.sessions WHERE account = ${account}`.execute(trx);
      await sql`DELETE FROM creator_auth.devices WHERE account = ${account}`.execute(trx);
      await sql`UPDATE creator_auth.codes SET used = true WHERE phone = (SELECT phone FROM creator_auth.accounts WHERE id = ${account})`.execute(trx);
      return { status: "guest" };
    }
    if (input.action === "remove") {
      await sql`DELETE FROM creator_auth.devices WHERE account = ${account} AND id = ${input.id} AND id IS DISTINCT FROM ${device}`.execute(trx);
    }
    await sql`UPDATE creator_auth.sessions SET last_seen = now() WHERE token = ${token}`.execute(trx);
    if (input.action === "readAccount" || input.action === "saveAccount" || input.action === "dashboard" || input.action === "prepare") {
      const contact = await sql<{ mobile_suffix: string | null }>`SELECT mobile_suffix FROM creator_auth.accounts WHERE id = ${account}`.execute(trx);
      const result = await accountDraft(trx, account, contact.rows[0]!.mobile_suffix, keyed, input.action === "saveAccount" ? input : undefined);
      if (result.conflict) return { status: "conflict" };
      if (input.action === "readAccount" || input.action === "saveAccount") return { status: "signedIn", draft: result.draft };
      if (input.action === "prepare") {
        if (input.ready) {
          await sql`INSERT INTO creator_auth.preparation (account, step) VALUES (${account}, ${input.step}) ON CONFLICT DO NOTHING`.execute(trx);
        } else {
          await sql`DELETE FROM creator_auth.preparation WHERE account = ${account} AND step = ${input.step}`.execute(trx);
        }
      }
      const prepared = await sql<{ step: string }>`SELECT step FROM creator_auth.preparation WHERE account = ${account} AND step <> 'account'`.execute(trx);
      const steps = prepared.rows.map(({ step }) => step);
      if (result.draft?.complete) steps.push("account");
      return { status: "signedIn", prepared: steps };
    }
    const list = await sql<Device>`SELECT d.id, d.label, d.id IS NOT DISTINCT FROM ${device} AS current,
      d.last_used::text AS "lastUsed", EXISTS (SELECT 1 FROM creator_auth.sessions s WHERE s.device = d.id
      AND s.last_seen > now() - interval '30 minutes' AND s.created > now() - interval '12 hours') AS active
      FROM creator_auth.devices d WHERE d.account = ${account} AND d.last_used > now() - interval '30 days'
      ORDER BY current DESC, d.last_used DESC`.execute(trx);
    return { status: "signedIn", devices: list.rows };
  });
}
