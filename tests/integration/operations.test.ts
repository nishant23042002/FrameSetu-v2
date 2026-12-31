import { createHmac, randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { beforeAll, afterAll, it, expect, vi } from "vitest";
import { migrate, readMigrations } from "../../packages/database/src/migrations";
import { sql } from "../../packages/database/src/index";
import { disposablePostgres } from "./postgres";
import { allowRequest } from "../../apps/functions/src/hosted";
import { claimJob, dispatch, enqueueEmail, runJobs } from "../../apps/functions/src/providers/jobs";
import { mediaAllowed } from "../../apps/functions/src/media/storage";
import { capture } from "../../apps/functions/src/providers/razorpay";

let fixture: Awaited<ReturnType<typeof disposablePostgres>>;
let db: typeof fixture.db;
const secret = "fixture".repeat(8);

beforeAll(async () => {
  fixture = await disposablePostgres();
  db = fixture.db;
  await migrate(db, await readMigrations());
});
afterAll(async () => { await fixture?.close(); });

it("applies role grants, denies cross-role reads and confines saved records to the current customer", async () => {
  for (const role of ["fs_customer", "fs_creator", "fs_staff", "fs_operations", "fs_backup"]) {
    await sql.raw("CREATE ROLE " + role + " NOLOGIN").execute(db);
  }
  const grants = await readFile("infra/runtime-grants.sql", "utf8");
  // Twice: the file has to be safe to reapply after a later migration.
  await sql.raw(grants).execute(db);
  await sql.raw(grants).execute(db);
  const a = randomUUID();
  const b = randomUUID();
  await sql`INSERT INTO customer_auth.accounts (id, phone, name) VALUES (${a}, 'a', 'A'), (${b}, 'b', 'B')`.execute(db);
  await sql`INSERT INTO customer_auth.saved_profiles (customer, profile) VALUES (${a}, 'one'), (${b}, 'two')`.execute(db);
  await db.transaction().execute(async trx => {
    await sql`SET LOCAL ROLE fs_customer`.execute(trx);
    expect((await sql`SELECT profile FROM customer_auth.saved_profiles`.execute(trx)).rows).toEqual([]);
    await sql`SELECT set_config('framesetu.customer', ${a}, true)`.execute(trx);
    expect((await sql`SELECT profile FROM customer_auth.saved_profiles`.execute(trx)).rows).toEqual([{ profile: "one" }]);
  });
  await expect(db.transaction().execute(async trx => {
    await sql`SET LOCAL ROLE fs_customer`.execute(trx);
    await sql`SELECT * FROM staff_auth.accounts`.execute(trx);
  })).rejects.toThrow("permission denied");
});

it("serialises concurrent rate limits across requests", async () => {
  const client = randomUUID();
  const results = await Promise.all(Array.from({ length: 20 }, () => allowRequest(db, client, false)));
  expect(results.filter(Boolean)).toHaveLength(15);
});

it("deduplicates jobs, fences expired leases, and cancels revoked email permission", async () => {
  const permission = randomUUID();
  const email = { to: "test@example.test", subject: "Notice", text: "Example" };
  const hash = createHmac("sha256", secret).update("recipient:" + email.to).digest("hex");
  await sql`INSERT INTO operations.email_permissions (id, recipient_hash, purpose, expires_at)
    VALUES (${permission}, ${hash}, 'notice', now() + interval '1 hour')`.execute(db);
  const enqueue = (id: string) => db.transaction().execute(trx => enqueueEmail(trx, secret, id, permission, "notice", email));
  await Promise.all([enqueue("first"), enqueue("first")]);
  const jobs = await Promise.all([claimJob(db), claimJob(db)]);
  expect(jobs.filter(Boolean)).toHaveLength(1);
  const old = jobs.find(Boolean)!;
  const send = vi.fn().mockResolvedValue("fixture");
  await sql`UPDATE operations.jobs SET lease_until = now() - interval '1 second' WHERE id = ${old.id}`.execute(db);
  const next = (await claimJob(db))!;
  expect(await dispatch(db, old, secret, send)).toBe(false);
  expect(await dispatch(db, next, secret, send)).toBe(true);
  expect(await dispatch(db, next, secret, send)).toBe(false);
  await enqueue("second");
  await sql`UPDATE operations.email_permissions SET revoked_at = now() WHERE id = ${permission}`.execute(db);
  expect(await runJobs(db, secret, send)).toBe(0);
  expect(send).toHaveBeenCalledTimes(1);
});

it("revokes existing assets immediately and never restores suspension on a duplicate payment", async () => {
  const id = randomUUID();
  const account = randomUUID();
  const offer = randomUUID();
  await sql`INSERT INTO creator_auth.accounts (id, phone) VALUES (${account}, 'fixture')`.execute(db);
  await sql`INSERT INTO creator_auth.submissions (account, revision, snapshot, outcome) VALUES (${account}, 1, 'fixture', 'approved')`.execute(db);
  await sql`INSERT INTO creator_auth.studio_access (account, revision) VALUES (${account}, 1)`.execute(db);
  await sql`INSERT INTO operations.publications (account, revision, enabled, verified, suspended, entitlement_end)
    VALUES (${account}, 1, true, true, false, now() + interval '1 day')`.execute(db);
  await sql`INSERT INTO operations.media (id, account, revision, service_eligible, screened_at, consent_until)
    VALUES (${id}, ${account}, 1, true, now(), now() + interval '1 day')`.execute(db);
  expect(await mediaAllowed(db, id)).toBe(true);
  await sql`UPDATE operations.media SET withdrawn_at = now() WHERE id = ${id}`.execute(db);
  expect(await mediaAllowed(db, id)).toBe(false);
  await sql`INSERT INTO operations.renewal_offers (id, account, base_paise, tax_paise, tax_version, expires_at)
    VALUES (${offer}, ${account}, 99900, 0, 'test', now() + interval '1 day')`.execute(db);
  await sql`INSERT INTO operations.orders (offer, account, amount, provider_order) VALUES (${offer}, ${account}, 99900, 'order_test')`.execute(db);
  await sql`UPDATE operations.publications SET suspended = true WHERE account = ${account}`.execute(db);
  const body = Buffer.from(JSON.stringify({ account_id: "fixture", event: "payment.captured", payload: { payment: {
    entity: { id: "pay_test", order_id: "order_test", amount: 99900, currency: "INR", captured: true, status: "captured" },
  } } }));
  expect(await capture(db, "event1", body, "fixture")).toBe("review");
  expect(await capture(db, "event1", body, "fixture")).toBe("duplicate");
  expect(await capture(db, "event2", body, "fixture")).toBe("duplicate");
  expect((await sql`SELECT suspended FROM operations.publications WHERE account = ${account}`.execute(db)).rows).toEqual([{ suspended: true }]);
});
