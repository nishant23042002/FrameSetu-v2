import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { sql, type createDatabase } from "@framesetu/database";
import { creatorAccountFields, creatorPolicyVersion, type CreatorAccount, type CreatorAccountFields } from "@framesetu/operations-contracts";

type Database = ReturnType<typeof createDatabase>;
type Draft = {
  revision: number;
  private_details: string;
  terms_version: string | null;
  privacy_version: string | null;
};

export function protect(fields: object, key: Buffer) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const data = cipher.update(JSON.stringify(fields));
  return Buffer.concat([iv, cipher.final(), cipher.getAuthTag(), data]).toString("base64");
}

function read(draft: Draft | undefined, key: Buffer, mobileSuffix: string | null): CreatorAccount {
  const terms = draft?.terms_version === creatorPolicyVersion;
  const privacy = draft?.privacy_version === creatorPolicyVersion;
  const fields = { name: "", email: "", language: "en" as const };
  if (!draft) return { ...fields, terms, privacy, revision: 0, mobileSuffix, complete: false };
  const values = creatorAccountFields.parse({ ...unprotect(draft.private_details, key), terms, privacy });
  return { ...values, revision: draft.revision, mobileSuffix, complete: /\p{L}/u.test(values.name) && terms && privacy };
}

export function unprotect(details: string, key: Buffer): Record<string, unknown> {
  const data = Buffer.from(details, "base64");
  const cipher = createDecipheriv("aes-256-gcm", key, data.subarray(0, 12));
  cipher.setAuthTag(data.subarray(12, 28));
  const decoded = Buffer.concat([cipher.update(data.subarray(28)), cipher.final()]);
  return JSON.parse(decoded.toString());
}

export async function accountDraft(db: Database, account: string, mobileSuffix: string | null, keyed: (value: string) => string,
  save?: { fields: CreatorAccountFields; revision: number }) {
  // The caller holds the account lock, so the revision check and consent timestamps share one transaction.
  const key = Buffer.from(keyed("creator-account:" + account), "hex");
  const { rows } = await sql<Draft>`SELECT revision, private_details, terms_version, privacy_version
    FROM creator_auth.account_drafts WHERE account = ${account}`.execute(db);
  const current = read(rows[0], key, mobileSuffix);
  if (!save) return { draft: current };
  if (current.revision !== save.revision) return { conflict: true };
  const fields = creatorAccountFields.parse(save.fields);
  const terms = fields.terms ? creatorPolicyVersion : null;
  const privacy = fields.privacy ? creatorPolicyVersion : null;
  const version = current.revision + 1;
  await sql`INSERT INTO creator_auth.account_drafts (account, revision, private_details, terms_version, accepted_at, privacy_version, acknowledged_at)
    VALUES (${account}, ${version}, ${protect({ name: fields.name, email: fields.email, language: fields.language, recovery: fields.recovery }, key)}, ${terms}, ${fields.terms ? new Date() : null},
      ${privacy}, ${fields.privacy ? new Date() : null})
    ON CONFLICT (account) DO UPDATE SET revision = excluded.revision, private_details = excluded.private_details,
      accepted_at = CASE WHEN creator_auth.account_drafts.terms_version = excluded.terms_version
        THEN creator_auth.account_drafts.accepted_at ELSE excluded.accepted_at END,
      acknowledged_at = CASE WHEN creator_auth.account_drafts.privacy_version = excluded.privacy_version
        THEN creator_auth.account_drafts.acknowledged_at ELSE excluded.acknowledged_at END,
      terms_version = excluded.terms_version, privacy_version = excluded.privacy_version, updated_at = now()`.execute(db);
  return { draft: { ...fields, revision: version, mobileSuffix, complete: /\p{L}/u.test(fields.name) && fields.terms && fields.privacy } };
}
