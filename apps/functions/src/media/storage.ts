import { createCipheriv, randomBytes, randomUUID } from "node:crypto";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import sharp from "sharp";
import { businessImageLimit } from "@framesetu/operations-contracts";
import { sql, type createDatabase } from "@framesetu/database";

type Database = ReturnType<typeof createDatabase>;
type Format = "webp" | "avif";

export async function derivatives(bytes: Buffer, mime: string, width = 1600) {
  if (!bytes.length || bytes.length > businessImageLimit || width < 1 || width > 1600) throw new Error("Invalid image size");
  const input = sharp(bytes, { limitInputPixels: 32_000_000, failOn: "error" });
  const { format, pages } = await input.metadata();
  if (!format || !["jpeg", "png", "webp"].includes(format) || mime !== "image/" + format || (pages ?? 1) !== 1) {
    throw new Error("Invalid image");
  }
  const resized = input.rotate().resize(width, width, { fit: "inside", withoutEnlargement: true });
  // Sharp drops metadata by default. Bound peak memory by encoding sequentially.
  const webp = await resized.clone().webp({ quality: 85 }).toBuffer();
  const avif = await resized.avif({ quality: 55, effort: 4 }).toBuffer();
  return { webp, avif };
}

export function sealEvidence(id: string, bytes: Buffer, key: Buffer) {
  const nonce = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, nonce);
  cipher.setAAD(Buffer.from("evidence:v1:" + id));
  return Buffer.concat([Buffer.from("FS1"), nonce, cipher.update(bytes), cipher.final(), cipher.getAuthTag()]);
}

let storage: S3Client | undefined;
function upload(bucket: string, key: string, bytes: Buffer, contentType: string) {
  storage ??= new S3Client({
    region: "auto", endpoint: "https://" + process.env.R2_ACCOUNT_ID + ".r2.cloudflarestorage.com",
    credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID!, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY! },
    maxAttempts: 2, requestChecksumCalculation: "WHEN_REQUIRED",
  });
  return storage.send(new PutObjectCommand({
    Bucket: bucket, Key: key, Body: bytes, ContentType: contentType, CacheControl: "private, no-store",
  }), { abortSignal: AbortSignal.timeout(12000) });
}

// The caller must supply a verified session digest. An upload never grants publication rights.
export async function storeAsset(db: Database, session: string, bytes: Buffer, mime: string, evidence: boolean) {
  const { rows: [owner] } = await sql<{ account: string; revision: number }>`
    SELECT s.account, a.revision FROM creator_auth.sessions s
    JOIN creator_auth.studio_access a ON a.account = s.account
    WHERE s.token = ${session} AND s.verified_at IS NOT NULL AND s.created > now() - interval '12 hours'
      AND s.last_seen > now() - interval '30 minutes'`.execute(db);
  if (!owner) throw new Error("Access denied");
  const id = randomUUID();
  const images = await derivatives(bytes, mime);
  if (evidence) {
    const sealed = sealEvidence(id, bytes, Buffer.from(process.env.MEDIA_KEY!, "hex"));
    await upload(process.env.R2_PRIVATE_BUCKET!, "evidence/" + id, sealed, "application/octet-stream");
    return id;
  }
  for (const format of ["webp", "avif"] as const) {
    await upload(process.env.R2_MEDIA_BUCKET!, id + "." + format, images[format], "image/" + format);
  }
  await db.transaction().execute(async trx => {
    await sql`SELECT set_config('framesetu.creator', ${owner.account}, true)`.execute(trx);
    const result = await sql`INSERT INTO operations.media (id, account, revision)
      SELECT ${id}, s.account, a.revision FROM creator_auth.sessions s
      JOIN creator_auth.studio_access a ON a.account = s.account
      WHERE s.token = ${session} AND a.revision = ${owner.revision} AND s.account = ${owner.account}
      AND s.verified_at IS NOT NULL AND s.created > now() - interval '12 hours'
      AND s.last_seen > now() - interval '30 minutes'`.execute(trx);
    if (result.numAffectedRows !== 1n) throw new Error("Session expired");
  });
  return id;
}

export async function mediaAllowed(db: Database, id: string) {
  const { rows } = await sql`SELECT 1 FROM operations.media m
    JOIN operations.publications p ON p.account = m.account AND p.revision = m.revision
    JOIN creator_auth.submissions s ON s.account = p.account AND s.revision = p.revision
    JOIN creator_auth.studio_access a ON a.account = p.account AND a.revision = p.revision
    WHERE m.id = ${id} AND m.screened_at IS NOT NULL AND m.withdrawn_at IS NULL AND m.consent_until > now()
      AND m.service_eligible AND p.enabled AND p.verified AND NOT p.suspended AND p.entitlement_end > now()
      AND s.outcome = 'approved' AND s.withdrawn_at IS NULL AND s.archived_at IS NULL`.execute(db);
  return rows.length === 1;
}

export function mediaUrl(id: string, format: Format) {
  if (!/^[0-9a-f-]{36}$/.test(id) || !["webp", "avif"].includes(format)) throw new Error("Invalid media reference");
  return new URL("/" + id + "." + format, process.env.MEDIA_ORIGIN!).href;
}
