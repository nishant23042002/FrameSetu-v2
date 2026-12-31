import { timingSafeEqual } from "node:crypto";
import { sql, type createDatabase } from "@framesetu/database";
import { contactFields, type CreatorContactAction, type ContactFields } from "@framesetu/operations-contracts";
import type { CreatorResult } from "./creator";
import { protect, unprotect } from "./creator-account";

type Database = ReturnType<typeof createDatabase>;
type Action = { action: "readContact" } | CreatorContactAction & { code?: string };

export async function contactDraft(db: Database, account: string, keyed: (value: string) => string,
  request?: { session: string; login: string; mode: "dummy" | "sms"; input: Action }): Promise<CreatorResult> {
  const key = Buffer.from(keyed("creator-contact:" + account), "hex");
  const { rows } = await sql<{ revision: number; private_details: string | null; mobile_suffix: string | null }>`
    SELECT d.revision, d.private_details, a.mobile_suffix FROM creator_auth.accounts a
    LEFT JOIN creator_auth.contact_drafts d ON d.account = a.id WHERE a.id = ${account}`.execute(db);
  const row = rows[0]!;
  const revision = row.revision ?? 0;
  const fields = contactFields.parse(row.private_details ? unprotect(row.private_details, key) :
    { notify: false, secondary: "", mobile: "", call: false, whatsapp: false });
  if (!request || request.input.action === "readContact") {
    return { status: "signedIn", contact: { ...fields, revision, mobileSuffix: row.mobile_suffix } };
  }
  const { session, login, mode, input } = request;
  if (input.revision !== revision) return { status: "conflict" };
  let next: ContactFields;
  if (input.action === "saveContact") {
    next = contactFields.parse(input.fields);
    // Only a number verified for this account may receive public permissions.
    if (next.mobile && next.mobile !== fields.mobile) return { status: "invalid" };
  } else {
    if (keyed(`creator:${mode === "dummy" ? "dev" : "sms"}:${input.mobile}`) === login) return { status: "blocked" };
    const phone = keyed("creator-contact-number:" + input.mobile);
    const proof = keyed(`creator-contact-code:${session}:${revision}:${phone}:${input.code}`);
    if (input.action === "startContact") {
      if (!input.code) return { status: "invalid" };
      await sql`SELECT pg_advisory_xact_lock(hashtextextended(${phone}, 0))`.execute(db);
      const { rows: quota } = await sql<{ wait: number }>`SELECT greatest(0, ceil(extract(epoch FROM greatest(
        max(created) + interval '60 seconds',
        (SELECT created + interval '1 hour' FROM creator_auth.contact_codes
          WHERE phone = ${phone} OR account = ${account} ORDER BY created DESC OFFSET 4 LIMIT 1)
      ) - now())))::int AS wait FROM creator_auth.contact_codes WHERE phone = ${phone} OR account = ${account}`.execute(db);
      if (quota[0]!.wait) return { status: "limited", retryAfter: quota[0]!.wait };
      await sql`UPDATE creator_auth.contact_codes SET used = true WHERE account = ${account} AND NOT used`.execute(db);
      await sql`INSERT INTO creator_auth.contact_codes (account, session_token, phone, proof)
        VALUES (${account}, ${session}, ${phone}, ${proof})`.execute(db);
      return { status: "code" };
    }
    const { rows: challenges } = await sql<{ proof: string; attempts: number }>`UPDATE creator_auth.contact_codes
      SET attempts = attempts + 1 WHERE account = ${account} AND session_token = ${session} AND phone = ${phone}
      AND NOT used AND attempts < 5 AND created > now() - interval '5 minutes' RETURNING proof, attempts`.execute(db);
    const challenge = challenges[0];
    if (!challenge) return { status: "expired" };
    if (!timingSafeEqual(Buffer.from(challenge.proof), Buffer.from(proof))) {
      return { status: "wrong", attemptsLeft: 5 - challenge.attempts };
    }
    next = { ...fields, mobile: input.mobile, call: false, whatsapp: false };
  }
  await sql`UPDATE creator_auth.contact_codes SET used = true WHERE account = ${account} AND NOT used`.execute(db);
  await sql`INSERT INTO creator_auth.contact_drafts (account, revision, private_details, confirmed)
    VALUES (${account}, ${revision + 1}, ${protect(next, key)}, ${input.action === "saveContact"})
    ON CONFLICT (account) DO UPDATE SET revision = excluded.revision, private_details = excluded.private_details,
      confirmed = excluded.confirmed, updated_at = now()`.execute(db);
  return { status: "signedIn", contact: { ...next, revision: revision + 1, mobileSuffix: row.mobile_suffix } };
}
