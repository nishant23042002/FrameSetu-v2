import sharp from "sharp";
import { sql, type createDatabase } from "@framesetu/database";
import { businessComplete, businessImageLimit, creatorBusinessFields, placeKey, type CreatorBusinessFields } from "@framesetu/operations-contracts";
import { protect, unprotect } from "./creator-account";

type Database = ReturnType<typeof createDatabase>;

export async function preparePhoto(image: string, size: number) {
  if (!image) return "";
  const bytes = Buffer.from(image.split(",")[1]!, "base64");
  if (bytes.length > businessImageLimit) throw new Error("Image too large");
  const source = sharp(bytes, { limitInputPixels: 32_000_000, failOn: "error" });
  const { format, pages } = await source.metadata();
  if (!format || !["jpeg", "png", "webp"].includes(format) || (pages ?? 1) > 1) throw new Error("Invalid photo");
  // Re-encode to remove metadata and keep private drafts small enough for mobile.
  const result = await source.rotate().resize(size, size, { fit: "inside", withoutEnlargement: true }).webp({ quality: 85 }).toBuffer();
  return "data:image/webp;base64," + result.toString("base64");
}

export async function businessDraft(db: Database, account: string, keyed: (value: string) => string,
  save?: { fields: CreatorBusinessFields; revision: number }) {
  const key = Buffer.from(keyed("creator-business:" + account), "hex");
  const { rows } = await sql<{ revision: number; private_details: string }>`SELECT revision, private_details
    FROM creator_auth.business_drafts WHERE account = ${account}`.execute(db);
  const row = rows[0];
  const current = creatorBusinessFields.parse(row ? unprotect(row.private_details, key) : {
    name: "", contact: "", kind: "individual", base: "", coverage: [], introduction: "", portrait: "", cover: "",
  });
  const revision = row?.revision ?? 0;
  if (!save) return { business: { ...current, revision, complete: businessComplete(current) } };
  if (revision !== save.revision) return { conflict: true };
  const fields = creatorBusinessFields.parse(save.fields);
  fields.secondaryBases = (fields.secondaryBases ?? []).filter(town => placeKey(town) !== placeKey(fields.base));
  try {
    if (fields.portrait !== current.portrait) fields.portrait = await preparePhoto(fields.portrait, 480);
    if (fields.cover !== current.cover) fields.cover = await preparePhoto(fields.cover, 1600);
  } catch {
    return { invalid: true };
  }
  const complete = businessComplete(fields);
  // The creator session holds the account lock until this transaction commits.
  await sql`INSERT INTO creator_auth.business_drafts (account, revision, private_details, complete)
    VALUES (${account}, ${revision + 1}, ${protect(fields, key)}, ${complete})
    ON CONFLICT (account) DO UPDATE SET revision = excluded.revision, private_details = excluded.private_details,
      complete = excluded.complete, updated_at = now()`.execute(db);
  return { business: { ...fields, revision: revision + 1, complete } };
}
