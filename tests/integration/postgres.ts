import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import { createDatabase, sql } from "../../packages/database/src/index.ts";

const database = "framesetu_phase0";
// The persistent Compose volume is PostgreSQL 17. Test the hosted major independently.
const postgres18 = "postgres:18-alpine@sha256:8b91ad9fee480dd9c050dd82285299bd6922db2a7cf19afb00fdb936ec561ce5";

function docker(args: string[], env?: NodeJS.ProcessEnv) {
  return execFileSync("docker", args, { env, encoding: "utf8", timeout: 30000 }).trim();
}

// Use pinned images without the development database, port or named volume.
export async function disposablePostgres(major = process.env.FRAMESETU_TEST_PG_MAJOR ?? "18") {
  const password = randomBytes(32).toString("hex");
  if (!["17", "18"].includes(major)) throw new Error("Unsupported test PostgreSQL version");
  const image = major === "18" ? postgres18 :
    docker(["compose", "config", "--images"], { ...process.env, FRAMESETU_LOCAL_DB_PASSWORD: password });
  if (!new RegExp("^postgres:" + major + "-alpine@sha256:[a-f0-9]{64}$").test(image)) {
    throw new Error("Expected pinned PostgreSQL image");
  }
  const container = docker(["run", "--rm", "--detach", "--tmpfs", major === "18" ? "/var/lib/postgresql" : "/var/lib/postgresql/data",
    "--publish", "127.0.0.1::5432", "--env", "POSTGRES_PASSWORD", "--env", "POSTGRES_USER=" + database,
    "--env", "POSTGRES_DB=" + database, image], { ...process.env, POSTGRES_PASSWORD: password });
  if (!/^[a-f0-9]{64}$/.test(container)) throw new Error("Unexpected container identifier");
  const stop = () => docker(["stop", container]);
  try {
    const address = docker(["port", container, "5432/tcp"]);
    const match = /^127\.0\.0\.1:(\d+)$/.exec(address);
    if (!match || match[1] === "15432") throw new Error("Expected a dedicated test port");
    const db = createDatabase({ host: "127.0.0.1", port: Number(match[1]), password,
      user: database, database, connectionTimeoutMillis: 1500, max: 6 });
    try {
      for (let attempt = 0; attempt < 40; attempt++) {
        try {
          const { rows: [row] } = await sql<{ name: string }>`SELECT current_database() AS name`.execute(db);
          if (row?.name !== database) throw new Error("Unexpected database");
          return { db, password, container, major, port: match[1], close: async () => {
            try { await db.destroy(); } finally { stop(); }
          } };
        } catch (error) {
          if (attempt === 39) throw error;
          await delay(250);
        }
      }
    } catch (error) {
      await db.destroy();
      throw error;
    }
    throw new Error("Test database unavailable");
  } catch (error) {
    stop();
    throw error;
  }
}
