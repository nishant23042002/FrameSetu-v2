import { randomUUID } from "node:crypto";
import { sql, type createDatabase } from "@framesetu/database";
import { creatorPackages, packageIssue, type CreatorOffer, type CreatorPackage } from "@framesetu/operations-contracts";
import { protect, unprotect } from "./creator-account";

type Database = ReturnType<typeof createDatabase>;

export async function packageDraft(db: Database, account: string, keyed: (value: string) => string,
  offers: CreatorOffer[], save?: { revision: number; items: CreatorPackage[] }) {
  const key = Buffer.from(keyed("creator-packages:" + account), "hex");
  const { rows } = await sql<{ revision: number; private_details: string }>`SELECT revision, private_details
    FROM creator_auth.package_drafts WHERE account = ${account}`.execute(db);
  const row = rows[0];
  const revision = row?.revision ?? 0;
  if (save && revision !== save.revision) return { conflict: true };
  const items = creatorPackages.parse(save?.items ?? (row ? unprotect(row.private_details, key).items : []))
    .map(item => item.id ? item : { ...item, id: randomUUID() });
  // Keep a removed service's package editable, but require a valid replacement before completion.
  const complete = (Boolean(save) || Boolean(row)) && items.every(item => !packageIssue(item, offers));
  if (!save) return { packages: { items, revision, complete } };
  if (items.some(item => [item.service, ...item.additional].some(id => !offers.some(offer => offer.service === id)))) {
    return { conflict: true };
  }
  await sql`INSERT INTO creator_auth.package_drafts (account, revision, private_details)
    VALUES (${account}, ${revision + 1}, ${protect({ items }, key)})
    ON CONFLICT (account) DO UPDATE SET revision = excluded.revision, private_details = excluded.private_details,
      updated_at = now()`.execute(db);
  return { packages: { items, revision: revision + 1, complete } };
}
