import { createCipheriv, createHmac, randomBytes } from "node:crypto";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Readable } from "node:stream";
import { expect, it, vi } from "vitest";
import { neonConnection, runtimeConnections } from "../../packages/database/src/connection";
import { validSignature, verifyCheckout } from "../../apps/functions/src/providers/razorpay";
import { mailer } from "../../apps/functions/src/providers/email";
import { derivatives, sealEvidence } from "../../apps/functions/src/media/storage";
import sharp from "../../apps/functions/node_modules/sharp";
import { encryptedDump, openDump } from "../../apps/functions/scripts/backup.mjs";
import worker from "../../infra/media-worker/index.mjs";

const pooled = "postgresql://fs_customer:fixture@ep-demo-pooler.ap-south-1.aws.neon.tech/test?sslmode=require";
it("requires verified Mumbai TLS and separates pooled traffic from direct migrations", () => {
  const config = neonConnection(pooled, "customer");
  expect(config.ssl).toEqual({ rejectUnauthorized: true, servername: "ep-demo-pooler.ap-south-1.aws.neon.tech" });
  expect(config.connectionString).toBeUndefined();
  expect(config.max).toBe(2);
  const direct = pooled.replace("fs_customer", "fs_migration").replace("-pooler", "");
  expect(neonConnection(direct, "migration").max).toBe(1);
  for (const bad of [pooled.replace("ap-south-1", "ap-southeast-1"), pooled.replace("require", "disable"),
    pooled.replace("fs_customer", "fs_staff"), pooled.replace("-pooler", ""), pooled + "&sslcert=wrong", pooled + "&sslmode=disable"]) {
    expect(() => neonConnection(bad, "customer")).toThrow("Invalid Neon");
  }
  expect(() => neonConnection(pooled.replace("customer", "migration"), "migration")).toThrow();
  expect(() => runtimeConnections({ DATABASE_URL: pooled }, false)).toThrow();
});

it("allows Singapore only with explicit region and review and rejects mixed regions", () => {
  const url = pooled.replace("ap-south-1", "c-7.ap-southeast-1");
  const config = { DATABASE_URL: url, FRAMESETU_DB_REGION: "ap-southeast-1" };
  expect(() => runtimeConnections(config, true)).toThrow("Unapproved");
  const reviewed = { ...config, FRAMESETU_SINGAPORE_REVIEW: "verified" };
  expect(runtimeConnections(reviewed, true).customer?.ssl).toMatchObject({ rejectUnauthorized: true });
  expect(() => runtimeConnections({ ...reviewed, DATABASE_URL: pooled }, true)).toThrow();
  expect(() => runtimeConnections({ ...reviewed, DATABASE_URL: url.replace("c-7.", "untrusted.") }, true)).toThrow();
  expect(() => runtimeConnections({ ...reviewed, DATABASE_URL: url.replace("neon.tech", "neon.tech.example.test") }, true)).toThrow();
  expect(() => runtimeConnections({ ...reviewed, FRAMESETU_DB_REGION: "eu-west-1" }, true)).toThrow();
});

it("verifies the exact signed bytes and separates checkout from webhook signatures", () => {
  const secret = randomBytes(32).toString("hex");
  const body = Buffer.from('{"amount": 99900}');
  const signature = createHmac("sha256", secret).update(body).digest("hex");
  expect(validSignature(body, signature, secret)).toBe(true);
  expect(validSignature(Buffer.from('{"amount":99900}'), signature, secret)).toBe(false);
  expect(validSignature(body, signature.slice(2), secret)).toBe(false);
  const checkout = createHmac("sha256", secret).update("order_test|pay_test").digest("hex");
  expect(verifyCheckout("order_test", "pay_test", checkout, secret)).toBe(true);
  expect(verifyCheckout("order_other", "pay_test", checkout, secret)).toBe(false);
});

it("keeps local email inert and rejects incomplete hosted configuration", async () => {
  expect(await mailer({ FRAMESETU_ENV: "local" })({ to: "test@example.test", subject: "Test", text: "Sample" })).toBe("local-capture");
  expect(() => mailer({ FRAMESETU_ENV: "production" })).toThrow();
});

it("validates image bytes, strips metadata and encrypts evidence with fresh nonces", async () => {
  const source = await sharp({ create: { width: 30, height: 20, channels: 3, background: "red" } })
    .withMetadata().jpeg().toBuffer();
  const result = await derivatives(source, "image/jpeg", 20);
  for (const image of [result.webp, result.avif]) {
    const metadata = await sharp(image).metadata();
    expect(metadata.width).toBe(20);
    expect(metadata.exif).toBeUndefined();
  }
  await expect(derivatives(source, "image/png")).rejects.toThrow();
  await expect(derivatives(Buffer.alloc(4 * 1024 * 1024), "image/png")).rejects.toThrow();
  const key = randomBytes(32);
  const first = sealEvidence("test", source, key);
  expect(first.includes(source)).toBe(false);
  expect(first.equals(sealEvidence("test", source, key))).toBe(false);
});

it("rechecks permission before every media read and fails closed on authorisation errors", async () => {
  const fetcher = vi.fn().mockResolvedValueOnce(new Response(null, { status: 204 }))
    .mockResolvedValueOnce(new Response(null, { status: 404 })).mockRejectedValueOnce(new Error("offline"));
  vi.stubGlobal("fetch", fetcher);
  try {
    const get = vi.fn().mockResolvedValue({ body: "image bytes" });
    const env = { AUTH_ORIGIN: "https://example.test", MEDIA_GATEWAY_SECRET: "fixture", DERIVATIVES: { get } };
    const request = new Request("https://media.example.test/" + crypto.randomUUID() + ".webp");
    expect((await worker.fetch(request, env)).headers.get("cache-control")).toBe("private, no-store");
    expect((await worker.fetch(request, env)).status).toBe(404);
    expect((await worker.fetch(request, env)).status).toBe(404);
    expect(get).toHaveBeenCalledTimes(1);
    expect((await worker.fetch(new Request("https://media.example.test/evidence/file"), env)).status).toBe(404);
  } finally {
    vi.unstubAllGlobals();
  }
});

it("round-trips an encrypted archive and rejects tampering, wrong keys and renamed objects", async () => {
  const directory = await mkdtemp(join(tmpdir(), "framesetu-test-"));
  const file = join(directory, "archive");
  const key = randomBytes(32);
  try {
    await encryptedDump(Readable.from(["test archive"]), file, key, "snapshot");
    const bytes = await readFile(file);
    expect(bytes.subarray(0, 5).toString()).toBe("FSDB2");
    expect(openDump(bytes, key, "snapshot").toString()).toBe("test archive");
    expect(() => openDump(bytes, key, "wrong")).toThrow();
    expect(() => openDump(bytes, randomBytes(32), "snapshot")).toThrow();
    bytes[18] = bytes[18]! ^ 1;
    expect(() => openDump(bytes, key, "snapshot")).toThrow();
  } finally {
    await rm(file, { force: true });
    await rm(directory, { recursive: true });
  }
});

it("reads authenticated PostgreSQL 17 backups and rejects relabelled archives", () => {
  const key = randomBytes(32);
  const nonce = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, nonce);
  cipher.setAAD(Buffer.from("framesetu:pg17:legacy"));
  const archive = Buffer.concat([Buffer.from("FSDB1"), nonce, cipher.update("old archive"), cipher.final(), cipher.getAuthTag()]);
  expect(openDump(archive, key, "legacy").toString()).toBe("old archive");
  archive.write("FSDB2");
  expect(() => openDump(archive, key, "legacy")).toThrow();
});
