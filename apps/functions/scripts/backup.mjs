import { createCipheriv, createDecipheriv, randomBytes, randomUUID } from "node:crypto";
import { spawn, execFileSync } from "node:child_process";
import { once } from "node:events";
import { createReadStream, createWriteStream } from "node:fs";
import { mkdtemp, rm, rmdir, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { pipeline } from "node:stream/promises";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { createDatabase, verifyHostedPostgres } from "../../../packages/database/src/index.ts";
import { databaseRegion, neonConnection } from "../../../packages/database/src/connection.ts";

// Keep the original authenticated context for existing PostgreSQL 17 snapshots.
const archiveVersions = new Map([["FSDB1", 17], ["FSDB2", 18]]);
const header = Buffer.from("FSDB2");
const maxSize = 512 * 1024 * 1024;

export function requirePostgresTools() {
  for (const tool of ["pg_dump", "pg_restore"]) {
    const version = execFileSync(tool, ["--version"], { encoding: "utf8" });
    if (!version.startsWith(tool + " (PostgreSQL) 18.")) throw new Error("Expected PostgreSQL 18 " + tool);
  }
}

export async function encryptedDump(stream, destination, key, objectName) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  cipher.setAAD(Buffer.from("framesetu:pg18:" + objectName));
  const output = createWriteStream(destination, { flags: "wx", mode: 0o600 });
  output.write(Buffer.concat([header, iv]));
  await pipeline(stream, cipher, output, { end: false });
  output.end(cipher.getAuthTag());
  await once(output, "finish");
}

// Authenticate before passing any plaintext to pg_restore. Bound restore memory to the upload limit.
export function openDump(bytes, key, objectName) {
  const version = archiveVersions.get(bytes.subarray(0, 5).toString("latin1"));
  if (bytes.length < 34 || bytes.length > maxSize || !version) throw new Error("Invalid archive");
  const cipher = createDecipheriv("aes-256-gcm", key, bytes.subarray(5, 17));
  cipher.setAAD(Buffer.from("framesetu:pg" + version + ":" + objectName));
  cipher.setAuthTag(bytes.subarray(-16));
  return Buffer.concat([cipher.update(bytes.subarray(17, -16)), cipher.final()]);
}

async function backup(env) {
  if (!["production", "staging"].includes(env.FRAMESETU_ENV) || env.VERCEL_ENV ||
    env.FRAMESETU_INDIA_RESIDENCY !== "verified" || !/^[a-f0-9]{64}$/.test(env.BACKUP_KEY ?? "") ||
    !/^[a-f0-9]{32}$/.test(env.R2_ACCOUNT_ID ?? "") || !env.BACKUP_R2_ACCESS_KEY_ID ||
    !env.BACKUP_R2_SECRET_ACCESS_KEY || !env.BACKUP_R2_BUCKET ||
    [env.R2_MEDIA_BUCKET, env.R2_PRIVATE_BUCKET].includes(env.BACKUP_R2_BUCKET)) throw new Error("Invalid backup configuration");
  const target = neonConnection(env.BACKUP_DATABASE_URL, "backup", databaseRegion(env));
  requirePostgresTools();
  const db = createDatabase(target);
  try {
    await verifyHostedPostgres(db, "fs_backup");
  } finally {
    await db.destroy();
  }
  const dir = await mkdtemp(join(tmpdir(), "framesetu-encrypted-"));
  const file = join(dir, "snapshot");
  const name = env.FRAMESETU_ENV + "/" + new Date().toISOString().slice(0, 10) + "/" + randomUUID() + ".dump.enc";
  try {
    const child = spawn("pg_dump", ["--format=custom", "--no-owner", "--no-acl", "--no-password", "--lock-wait-timeout=10s"], {
      env: { PATH: env.PATH, PGHOST: target.host, PGDATABASE: target.database, PGUSER: target.user,
        PGPASSWORD: target.password, PGSSLMODE: "verify-full", PGSSLROOTCERT: "system", PGCONNECT_TIMEOUT: "10" },
      stdio: ["ignore", "pipe", "ignore"], timeout: 600000,
    });
    const [exit] = await Promise.all([once(child, "close"), encryptedDump(child.stdout, file, Buffer.from(env.BACKUP_KEY, "hex"), name)]);
    const { size } = await stat(file);
    if (exit[0] !== 0 || size < 34 || size > maxSize) throw new Error("Invalid snapshot");
    const storage = new S3Client({
      endpoint: "https://" + env.R2_ACCOUNT_ID + ".r2.cloudflarestorage.com", region: "auto",
      credentials: { accessKeyId: env.BACKUP_R2_ACCESS_KEY_ID, secretAccessKey: env.BACKUP_R2_SECRET_ACCESS_KEY },
      maxAttempts: 1, requestChecksumCalculation: "WHEN_REQUIRED",
    });
    try {
      await storage.send(new PutObjectCommand({ Bucket: env.BACKUP_R2_BUCKET, Key: name, Body: createReadStream(file),
        ContentLength: size, ContentType: "application/octet-stream", IfNoneMatch: "*" }), { abortSignal: AbortSignal.timeout(180000) });
      console.log("Encrypted snapshot uploaded", name, size);
    } finally {
      storage.destroy();
    }
  } finally {
    await rm(file, { force: true });
    await rmdir(dir);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const checkOnly = process.argv.includes("--check-tools");
  try {
    if (checkOnly) {
      requirePostgresTools();
      console.log("PostgreSQL 18 pg_dump and pg_restore verified");
    } else {
      await backup(process.env);
    }
  } catch {
    console.error(checkOnly ? "Install PostgreSQL 18 pg_dump and pg_restore on the runner." :
      "Backup failed. Check runner, database, archive bounds and storage permissions.");
    process.exitCode = 1;
  }
}
