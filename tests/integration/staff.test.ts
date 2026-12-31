import { randomBytes, randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { migrate, readMigrations } from "../../packages/database/src/migrations";
import { sql } from "../../packages/database/src/index";
import { verificationChecks } from "../../packages/operations-contracts/src/verification";
import { protect } from "../../apps/functions/src/creator-account";
import { disposablePostgres } from "./postgres";
import { bindTestDatabase } from "./functions";

const { NextRequest } = createRequire(import.meta.url)("../../apps/web/node_modules/next/server");
const origin = "http://staff.localhost:3000";
let fixture: Awaited<ReturnType<typeof disposablePostgres>>;
let db: typeof fixture.db;
let auth: typeof import("../../apps/web/src/app/api/v1/staff/auth/route").POST;
let reviews: typeof import("../../apps/web/src/app/api/v1/staff/reviews/route").POST;
let moderation: typeof import("../../apps/web/src/app/api/v1/staff/moderation/route").POST;
let digest: typeof import("../../apps/web/src/server/customer-auth").digest;
let keyed: typeof import("../../apps/web/src/server/customer-auth").keyed;
let owner: Awaited<ReturnType<typeof invite>>;
let reviewer: Awaited<ReturnType<typeof invite>>;

beforeAll(async () => {
  fixture = await disposablePostgres();
  db = fixture.db;
  bindTestDatabase(db);
  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv("FRAMESETU_ENV", "local");
  vi.stubEnv("VERCEL_ENV", undefined);
  vi.stubEnv("FRAMESETU_SHOWCASE", "0");
  vi.stubEnv("FRAMESETU_STAFF_ORIGIN", origin);
  vi.stubEnv("FRAMESETU_LOCAL_DB_PASSWORD", "isolated-test");
  vi.stubEnv("FRAMESETU_AUTH_SECRET", randomBytes(32).toString("hex"));
  ({ digest, keyed } = await import("../../apps/web/src/server/customer-auth"));
  ({ POST: auth } = await import("../../apps/web/src/app/api/v1/staff/auth/route"));
  ({ POST: reviews } = await import("../../apps/web/src/app/api/v1/staff/reviews/route"));
  ({ POST: moderation } = await import("../../apps/web/src/app/api/v1/staff/moderation/route"));
  await migrate(db, await readMigrations());
  owner = await invite("owner");
  reviewer = await invite("reviewer");
  await sql`INSERT INTO staff_auth.review_team (role, grant_id) VALUES ('owner', ${owner.grant}), ('reviewer', ${reviewer.grant})`.execute(db);
});

afterAll(async () => {
  vi.unstubAllEnvs();
  await fixture?.close();
});

it("installs, upgrades, serialises concurrent runs and rejects drift or partial changes", async () => {
  const isolated = await disposablePostgres();
  try {
    const files = await readMigrations();
    const baseline = files.slice(0, 9);
    expect(await migrate(isolated.db, baseline)).toHaveLength(9);
    const upgrades = await Promise.all([migrate(isolated.db, files), migrate(isolated.db, files)]);
    expect(upgrades.flat()).toHaveLength(files.length - 9);
    expect(await migrate(isolated.db, files)).toEqual([]);
    const changed = [{ ...files[0]!, checksum: "changed" }, ...files.slice(1)];
    await expect(migrate(isolated.db, changed)).rejects.toThrow("Migration history mismatch");
    const broken = { name: "999_failure.sql", checksum: "test", body: "CREATE TABLE partial_test(id int); SELECT 1/0;" };
    await expect(migrate(isolated.db, [...files, broken])).rejects.toThrow();
    const { rows } = await sql`SELECT 1 FROM pg_tables WHERE tablename = 'partial_test'`.execute(isolated.db);
    expect(rows).toEqual([]);
  } finally {
    await isolated.close();
  }
});

async function post(handler: typeof auth, data: object, cookie = "", host = origin) {
  const headers = { host: new URL(host).host, origin: host, "content-type": "application/json", cookie: "fs-dev-staff=" + cookie };
  const response = await handler(new NextRequest(host + "/api/v1/staff", { method: "POST", headers, body: JSON.stringify(data) }));
  return { status: response.status, body: await response.json(), cookie: response.cookies.get("fs-dev-staff")?.value ?? "" };
}

// Business tests start with a verified session. Browser tests exercise the actual WebAuthn ceremony.
async function invite(role: "owner" | "reviewer") {
  const email = randomUUID() + "@example.test";
  const cookie = randomBytes(32).toString("base64url");
  const { rows: [grant] } = await sql<{ id: string }>`
    WITH account AS (INSERT INTO staff_auth.accounts (name, email) VALUES (${role}, ${email}) RETURNING id),
    key AS (INSERT INTO staff_auth.passkeys (account, credential_id, public_key, counter, label)
      SELECT id, ${randomUUID()}, ${randomBytes(32)}, 0, 'test device' FROM account RETURNING id),
    granted AS (INSERT INTO staff_auth.grants (account, role) SELECT id, ${role} FROM account RETURNING id)
    INSERT INTO staff_auth.sessions (token, grant_id, access_version, verified_at, passkey)
      SELECT ${digest(cookie)}, granted.id, 1, now(), key.id FROM granted, key RETURNING grant_id AS id`.execute(db);
  return { cookie, grant: grant!.id, email };
}

it("enforces host, invitation limits, expiry, lockout and revocation", async () => {
  const user = await invite("reviewer");
  const wrong = { action: "begin", operation: { type: "activate", email: user.email, label: "Laptop",
    invitation: randomBytes(32).toString("base64url") } };
  expect((await post(auth, wrong, "", "http://localhost:3000")).status).toBe(404);
  expect((await post(auth, { action: "login", email: user.email, password: "old passphrase" })).status).toBe(400);
  await sql`UPDATE staff_auth.sessions SET last_seen = now() - interval '16 minutes' WHERE grant_id = ${user.grant}`.execute(db);
  expect((await post(reviews, { action: "queue" }, user.cookie)).body.status).toBe("expired");
  for (let i = 0; i < 5; i++) expect((await post(auth, wrong)).status).toBe(401);
  const unknown = await post(auth, { ...wrong, operation: { ...wrong.operation, email: "missing@example.test" } });
  const locked = await post(auth, wrong);
  expect(locked.status).toBe(unknown.status);
  expect(locked.body).toEqual(unknown.body);
  expect(locked.body).toEqual({ status: "invalid" });
  const identity = keyed("staff-sign-in:" + user.email);
  const cooldown = async () => {
    const { rows } = await sql<{ seconds: number }>`
      SELECT extract(epoch FROM retry_at - occurred_at)::int AS seconds FROM staff_auth.sign_in_events
      WHERE identity_key = ${identity} AND retry_at IS NOT NULL ORDER BY id DESC LIMIT 1`.execute(db);
    return rows[0]?.seconds;
  };
  expect(await cooldown()).toBe(300);
  await sql`UPDATE staff_auth.sign_in_events SET retry_at = now() - interval '1 minute'
    WHERE identity_key = ${identity} AND retry_at IS NOT NULL`.execute(db);
  for (let i = 0; i < 5; i++) expect((await post(auth, wrong)).status).toBe(401);
  expect(await cooldown()).toBe(600);
  expect((await post(auth, wrong)).body).toEqual(unknown.body);
  const revoked = await invite("reviewer");
  await sql`UPDATE staff_auth.grants SET revoked_at = now() WHERE id = ${revoked.grant}`.execute(db);
  expect((await post(reviews, { action: "queue" }, revoked.cookie)).status).toBe(401);
});

it("renews active staff sessions only up to the absolute deadline", async () => {
  const user = await invite("reviewer");
  await sql`UPDATE staff_auth.sessions SET last_seen = now() - interval '14 minutes',
    issued_at = now() - interval '7 hours 55 minutes' WHERE grant_id = ${user.grant}`.execute(db);
  const renewed = await post(auth, { action: "activity" }, user.cookie);
  expect(renewed.body.status).toBe("signedIn");
  const { rows } = await sql<{ deadline: Date }>`SELECT issued_at + interval '8 hours' AS deadline
    FROM staff_auth.sessions WHERE grant_id = ${user.grant}`.execute(db);
  expect(renewed.body.expiresAt).toBe(rows[0]!.deadline.toISOString());
  await sql`UPDATE staff_auth.sessions SET issued_at = now() - interval '8 hours' WHERE grant_id = ${user.grant}`.execute(db);
  expect((await post(auth, { action: "activity" }, user.cookie)).body.status).toBe("expired");
});

it("rejects forwarded staff requests and limits bursts across distinct identities", async () => {
  const headers = { host: "staff.localhost:3000", origin, "content-type": "application/json" };
  for (const forwarded of [{ "x-forwarded-for": "192.168.0.100" }, { "x-forwarded-host": "localhost:3000" }]) {
    const request = new NextRequest(origin + "/api/v1/staff/auth", {
      method: "POST", headers: { ...headers, ...forwarded }, body: JSON.stringify({ action: "logout" }),
    });
    expect((await auth(request)).status).toBe(404);
  }
  const source = keyed("staff-source:local-loopback");
  await sql`INSERT INTO staff_auth.sign_in_events (source_key, identity_key, outcome)
    SELECT ${source}, i::text, 'failure' FROM generate_series(1,30) i`.execute(db);
  const result = await post(auth, { action: "begin", operation: { type: "activate", email: owner.email, label: "Laptop", invitation: randomBytes(32).toString("base64url") } });
  expect(result.body).toEqual({ status: "invalid" });
  const { rows } = await sql<{ outcome: string }>`SELECT outcome FROM staff_auth.sign_in_events
    WHERE identity_key = ${keyed("staff-sign-in:" + owner.email)} ORDER BY id DESC LIMIT 1`.execute(db);
  expect(rows[0]?.outcome).toBe("blocked");
});

async function submit(name: string) {
  const { rows: [creator] } = await sql<{ id: string }>`INSERT INTO creator_auth.accounts (phone)
    VALUES (${randomUUID()}) RETURNING id`.execute(db);
  const account = creator!.id;
  const key = Buffer.from(keyed("creator-submission:" + account + ":1"), "hex");
  const snapshot = protect({
    review: { account: { name, email: "" }, business: { name, contact: name, base: "Panvel" },
      services: { offers: [{ service: "photo.portrait" }] }, packages: { items: [] },
      portfolio: { projects: [] }, contact: { secondary: "" } },
    authority: true, accurate: true, publication: true, trial: true,
  }, key);
  await sql`INSERT INTO creator_auth.submissions (account, revision, snapshot) VALUES (${account}, 1, ${snapshot})`.execute(db);
  return { account, revision: 1 };
}

it("scopes assigned applications, rejects stale decisions and grants Studio exactly once", async () => {
  expect((await post(auth, { action: "begin", operation: { type: "remove", id: owner.grant } }, reviewer.cookie)).status).toBe(401);
  const subject = await submit("Example studio");
  const other = await submit("Private studio");
  const assignment = { action: "updateQueue", ...subject, version: 0, change: { type: "assign", target: "reviewer" } };
  expect((await post(reviews, assignment, reviewer.cookie)).status).toBe(409);
  expect((await post(reviews, assignment, owner.cookie)).status).toBe(200);
  const assigned = await post(reviews, { action: "queue" }, reviewer.cookie);
  expect(assigned.body.items.map((item: { account: string }) => item.account)).toEqual([subject.account]);
  const { staffOperation } = await import("../../apps/web/src/server/staff-auth");
  expect((await staffOperation({ action: "verification", ...other }, reviewer.cookie)).state.status).toBe("invalid");
  expect((await post(reviews, { action: "verification", ...other }, reviewer.cookie)).status).toBe(400);
  const decision = { action: "decide", ...subject, version: 1, decision: "approved", checks: verificationChecks,
    independent: true, founder: false, reason: "Synthetic review complete" };
  expect((await post(reviews, decision, reviewer.cookie)).status).toBe(403);
  expect((await post(reviews, { ...decision, decision: "recommend" }, reviewer.cookie)).status).toBe(200);
  expect((await post(reviews, decision, owner.cookie)).status).toBe(409);
  const results = await Promise.all([1, 2].map(() => post(reviews, { ...decision, version: 2 }, owner.cookie)));
  expect(results.map(result => result.status).sort()).toEqual([200, 409]);
  expect((await sql`SELECT 1 FROM creator_auth.studio_access WHERE account = ${subject.account}`.execute(db)).rows).toHaveLength(1);
  expect((await post(reviews, { action: "queue" }, reviewer.cookie)).body.items).toEqual([]);
  const founder = await submit("Bharat Thakre");
  expect((await post(reviews, { ...decision, ...founder, version: 0 }, owner.cookie)).status).toBe(409);
  await sql`INSERT INTO staff_auth.review_conflicts (account, staff)
    SELECT ${other.account}, account FROM staff_auth.grants WHERE id = ${owner.grant}`.execute(db);
  expect((await post(reviews, { ...decision, ...other, version: 0 }, owner.cookie)).status).toBe(409);
});

it("routes a moderation appeal to a different decision-maker and preserves restrictions", async () => {
  const id = randomUUID();
  const reason = "Synthetic evidence for this case";
  const intake = { action: "intake", id, target: "Asset", category: "Safety", subject: "Example photo", evidence: "ref-01", summary: reason };
  expect((await post(moderation, intake, reviewer.cookie)).status).toBe(403);
  expect((await post(moderation, intake, owner.cookie)).body.cases[0].restricted).toBe(true);
  expect((await post(moderation, { action: "moderation" }, reviewer.cookie)).body.cases).toEqual([]);
  const change = (cookie: string, version: number, action: object) => post(moderation, { action: "moderate", id, version, change: action }, cookie);
  expect((await change(owner.cookie, 1, { type: "investigate" })).status).toBe(200);
  expect((await change(owner.cookie, 2, { type: "uphold", reason, independent: true })).status).toBe(200);
  expect((await change(owner.cookie, 3, { type: "appeal", reason })).status).toBe(200);
  const reversal = { type: "reverse", reason, independent: true };
  expect((await change(owner.cookie, 4, reversal)).status).toBe(409);
  const appeal = await change(reviewer.cookie, 4, reversal);
  expect(appeal.body.cases[0]).toMatchObject({ stage: "resolved", restricted: true });
  expect(appeal.body.cases[0].events).toHaveLength(5);
});

it("hands over open cases atomically and revokes the previous reviewer", async () => {
  const { manage } = await import("../../apps/functions/src/staff-team");
  const next = await invite("reviewer");
  const subject = await submit("Handover studio");
  const assignment = { action: "updateQueue", ...subject, version: 0, change: { type: "assign", target: "reviewer" } };
  expect((await post(reviews, assignment, owner.cookie)).status).toBe(200);
  const id = randomUUID();
  const intake = { action: "intake", id, target: "Asset", category: "Safety", subject: "Example photo",
    evidence: "ref-01", summary: "Synthetic evidence for this case" };
  expect((await post(moderation, intake, owner.cookie)).status).toBe(200);
  expect((await post(moderation, { action: "moderate", id, version: 1, change: { type: "assign", to: "reviewer" } }, owner.cookie)).status).toBe(200);
  const { rows: [actor] } = await sql<{ id: string; grant_id: string; role: string; name: string; email: string }>`
    SELECT a.id, a.name, a.email, g.id AS grant_id, g.role FROM staff_auth.accounts a
    JOIN staff_auth.grants g ON g.account = a.id WHERE g.id = ${owner.grant}`.execute(db);
  const change = { type: "assign" as const, id: next.grant, previous: reviewer.grant };
  expect((await db.transaction().execute(tx => manage(tx, actor!, { ...change, previous: null }, digest))).status).toBe("conflict");
  expect((await db.transaction().execute(tx => manage(tx, actor!, change, digest))).status).toBe("updated");
  expect((await post(reviews, { action: "queue" }, reviewer.cookie)).status).toBe(401);
  expect((await post(reviews, { action: "queue" }, next.cookie)).body.items[0]).toMatchObject({ account: subject.account, version: 2 });
  expect((await post(moderation, { action: "moderation" }, next.cookie)).body.cases[0]).toMatchObject({ id, version: 3 });
  expect((await db.transaction().execute(tx => manage(tx, actor!, { type: "remove", id: owner.grant }, digest))).status).toBe("invalid");
  expect((await db.transaction().execute(tx => manage(tx, actor!, { type: "remove", id: next.grant }, digest))).status).toBe("updated");
  expect((await post(reviews, { action: "queue" }, next.cookie)).status).toBe(401);
  expect((await post(reviews, { action: "queue" }, owner.cookie)).body.items.find((item: { account: string }) => item.account === subject.account))
    .toMatchObject({ assignee: "unassigned", version: 3 });
});

it("isolates saved test enquiries by trusted customer and makes retries idempotent", async () => {
  const { customerOperation } = await import("../../apps/functions/src/customer");
  async function customer(trusted: boolean) {
    const token = digest(randomUUID());
    await sql`WITH account AS (INSERT INTO customer_auth.accounts (phone, name) VALUES (${digest(randomUUID())}, 'Test') RETURNING id),
      device AS (INSERT INTO customer_auth.devices (customer, credential, label)
        SELECT id, ${digest(randomUUID())}, 'Browser' FROM account RETURNING id)
      INSERT INTO customer_auth.sessions (token, customer, device)
      SELECT ${token}, account.id, CASE WHEN ${trusted} THEN device.id END FROM account, device`.execute(db);
    return token;
  }
  const first = await customer(true);
  const second = await customer(true);
  const pending = await customer(false);
  const id = randomUUID();
  const save = { operation: "pilotEnquiries" as const, token: first, request: {
    action: "save" as const, id, recipients: [{ profile: "jay-satve", service: "Wedding Photography" }], scope: digest("test"),
  } };
  const retry = await Promise.all([customerOperation(db, save), customerOperation(db, save)]);
  expect(retry.map(result => result.enquiries?.length)).toEqual([1, 1]);
  expect((await customerOperation(db, { ...save, token: pending })).status).toBe("guest");
  expect((await customerOperation(db, { ...save, token: second, request: { action: "remove", id, scope: digest("test") } })).enquiries).toEqual([]);
  expect((await customerOperation(db, { ...save, request: { action: "list" } })).enquiries).toHaveLength(1);
  await customerOperation(db, { operation: "logout", token: first });
  expect((await customerOperation(db, save)).status).toBe("guest");
});
