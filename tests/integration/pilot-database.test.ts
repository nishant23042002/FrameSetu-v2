// The customer pilot's database setup, run the way it will be on Neon: a database owner that is not a superuser
// creates the logins, and each login then does its own job with only what the two SQL files give it.
import { execFileSync } from "node:child_process";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { afterAll, beforeAll, expect, it } from "vitest";
import { createDatabase, sql } from "../../packages/database/src/index";
import { migrate, readMigrations } from "../../packages/database/src/migrations";
import { customerOperation } from "../../apps/functions/src/customer";
import { allowRequest } from "../../apps/functions/src/hosted";
import { disposablePostgres } from "./postgres";

const database = "framesetu_pilot";
const password = randomBytes(32).toString("hex");
const h = (value: string) => createHash("sha256").update(value).digest("hex");
const pools: ReturnType<typeof createDatabase>[] = [];
let fixture: Awaited<ReturnType<typeof disposablePostgres>>;

function connect(user: string, name = database, secret = password) {
  const db = createDatabase({ host: "127.0.0.1", port: Number(fixture.port), database: name, user, password: secret, max: 2 });
  pools.push(db);
  return db;
}

const inContainer = (command: string, args: string[]) => execFileSync("docker",
  ["exec", "-e", "PGPASSWORD", fixture.container, command, ...args],
  { encoding: "utf8", env: { ...process.env, PGPASSWORD: password }, stdio: "pipe", timeout: 30000 }).trim();

let migration: ReturnType<typeof createDatabase>;
let customer: ReturnType<typeof createDatabase>;
let roles: string;

beforeAll(async () => {
  fixture = await disposablePostgres();
  await sql.raw(`CREATE ROLE neon_owner LOGIN CREATEDB CREATEROLE BYPASSRLS PASSWORD '${password}'`).execute(fixture.db);
  await sql.raw(`CREATE DATABASE ${database} OWNER neon_owner`).execute(fixture.db);
  roles = await readFile("infra/pilot-roles.sql", "utf8");
  const owner = connect("neon_owner");
  await sql.raw(roles).execute(owner);
  await sql.raw(roles).execute(owner);
  for (const login of ["fs_migration", "fs_customer", "fs_backup"]) {
    await sql.raw(`ALTER ROLE ${login} PASSWORD '${password}'`).execute(owner);
  }
  migration = connect("fs_migration");
  await migrate(migration, await readMigrations());
  const grants = await readFile("infra/pilot-grants.sql", "utf8");
  await sql.raw(grants).execute(migration);
  await sql.raw(grants).execute(migration);
  customer = connect("fs_customer");
});

afterAll(async () => {
  try {
    await Promise.all(pools.map(db => db.destroy()));
  } finally {
    await fixture?.close();
  }
});

it("lets the customer login sign in and save, and nothing beyond that", async () => {
  const run = (input: object) => customerOperation(customer, input as never);
  const browser = { credential: h("device"), label: "Edge on Windows", pairing: h("pairing") };
  await run({ operation: "start", token: h("challenge"), phone: h("phone"), client: h("address"), mode: "2factor", proof: "" });
  await run({ operation: "attach", token: h("challenge"), proof: h("code") });
  await run({ operation: "verified", token: h("challenge"), session: h("session"), ...browser });
  expect((await run({ operation: "register", token: h("challenge"), session: h("session"), name: "Test", terms: true, ...browser })).status).toBe("signedIn");
  const saved = await run({ operation: "saved", token: h("session"), request: { action: "save", profiles: ["jay-satve"], scope: h("scope") } });
  expect(saved.saved).toEqual(["jay-satve"]);
  const sample = { action: "save", id: randomUUID(), recipients: [{ profile: "jay-satve", service: "Portrait Photography" }], scope: h("scope") };
  expect((await run({ operation: "pilotEnquiries", token: h("session"), request: sample })).status).toBe("ok");
  expect(await allowRequest(customer, "address", false)).toBe(true);

  expect((await sql`SELECT * FROM customer_auth.saved_profiles`.execute(customer)).rows).toEqual([]);
  for (const statement of ["SELECT * FROM creator_auth.accounts", "SELECT * FROM staff_auth.accounts",
    "DELETE FROM operations.request_limits", "CREATE TABLE public.x (a int)"]) {
    await expect(sql.raw(statement).execute(customer)).rejects.toThrow("permission denied");
  }
});

it("lets the backup login copy every protected row and change none", async () => {
  inContainer("pg_dump", ["-h", "127.0.0.1", "-U", "fs_backup", "-d", database, "--format=custom", "--no-owner", "--no-acl", "-f", "/tmp/pilot.dump"]);
  await sql`CREATE DATABASE restored`.execute(fixture.db);
  inContainer("pg_restore", ["-U", "framesetu_phase0", "-d", "restored", "--no-owner", "--no-acl", "--exit-on-error", "/tmp/pilot.dump"]);
  const counts = inContainer("psql", ["-U", "framesetu_phase0", "-d", "restored", "-At", "-c",
    "SELECT (SELECT count(*) FROM customer_auth.saved_profiles) || '/' || (SELECT count(*) FROM customer_auth.pilot_enquiries)"]);
  expect(counts).toBe("1/1");
  await expect(sql`DELETE FROM customer_auth.saved_profiles`.execute(connect("fs_backup"))).rejects.toThrow("permission denied");
});

it("refuses a login that already belongs to another role", async () => {
  await sql`GRANT pg_read_all_data TO fs_customer`.execute(fixture.db);
  try {
    await expect(sql.raw(roles).execute(connect("neon_owner"))).rejects.toThrow("belongs to another role");
  } finally {
    await sql`REVOKE pg_read_all_data FROM fs_customer`.execute(fixture.db);
  }
});
