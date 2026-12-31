import { sql, type createDatabase } from "@framesetu/database";
import { creatorOffers, servicesComplete, type CreatorOffer } from "@framesetu/operations-contracts";
import { protect, unprotect } from "./creator-account";

type Database = ReturnType<typeof createDatabase>;

export async function serviceDraft(db: Database, account: string, keyed: (value: string) => string,
  save?: { offers: CreatorOffer[]; revision: number }) {
  const key = Buffer.from(keyed("creator-services:" + account), "hex");
  const { rows } = await sql<{ revision: number; private_details: string }>`SELECT revision, private_details
    FROM creator_auth.service_drafts WHERE account = ${account}`.execute(db);
  const row = rows[0];
  const revision = row?.revision ?? 0;
  if (save && save.revision !== revision) return { conflict: true };
  const offers = creatorOffers.parse(save?.offers ?? (row ? unprotect(row.private_details, key).offers : []));
  const complete = servicesComplete(offers);
  if (!save) return { services: { offers, revision, complete } };

  // The session transaction locks the creator account before checking the draft revision.
  await sql`INSERT INTO creator_auth.service_drafts (account, revision, private_details, complete)
    VALUES (${account}, ${revision + 1}, ${protect({ offers }, key)}, ${complete})
    ON CONFLICT (account) DO UPDATE SET revision = excluded.revision, private_details = excluded.private_details,
      complete = excluded.complete, updated_at = now()`.execute(db);
  return { services: { offers, revision: revision + 1, complete } };
}
