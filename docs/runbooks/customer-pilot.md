# FrameSetu V2 | Hosted customer test

**Goal** — Test the customer journey with placeholder creators on `https://www.framesetu.in`. Keep the existing `framesetu.in` redirect. Use the current `framesetu-v2` project with all deployments protected. This is a limited test with no billing, creator messages or staff access.

## Release sequence

| Priority | Work | Acceptance test |
| --- | --- | --- |
| 1. Customer pilot | Review sample creators, compare, sign in with a single permitted mobile, save a sample selection and reopen it in My Enquiries. | Verify the same selection after refresh, sign-out and sign-in. Check that another account cannot read or remove it. |
| 2. Real enquiry lifecycle | Add a private server record with recipient snapshots, consent, purpose-bound mobile verification, an idempotent send action, a receipt and a scoped tracking session. Use a controlled test inbox. | The same request appears for the customer and intended recipient only. Retry once, verify no duplicates, then reply and withdraw. |
| 3. Creator and staff rehearsal | Isolate creator onboarding, review and approval. Protect the staff origin with a workforce gate, passkeys, action proof, audit, recovery and conflict checks. | Verify the two roles, one submission, independent review, denial of unrelated records and the handover of open cases. |
| 4. Launch | Complete eligibility, publication, billing, contact permissions, moderation, customer support, provider delivery, recovery, backups and content rights. | Pass the [production gates](framesetu-v2-production-readiness.md) before admitting real creators or bookings. |

Defer expanded analytics, finance dashboards, catalogue editing, reports, automation and visual refinements during the customer test. Use the existing sample directory and account flows. Keep mandatory privacy, safety, takedown and payment controls in the launch scope.

## What the first build does

The enquiry form runs as a guest. It asks for fictional event details and omits contact fields. The confirmation lets a signed-in customer save the selected creator and service pairs. The server stores only those pairs, an identifier, creation time and the owning account. This is a saved test selection. The tracking demo still uses a separate fictional case and never updates the selection. Quotes, bookings, reviews and payments remain demonstrations. Creator and staff authentication stay closed.

For manual review run `pnpm preview:pilot` and open [the customer rehearsal](http://127.0.0.1:3417/enquire?creator=jay-satve). Use a synthetic number such as 9000000000 and the displayed development code. Stop with Ctrl+C to discard the temporary database. This uses the browser-test port, so stop the manual preview before running Playwright.

Use `pnpm test:pilot` on a disposable PostgreSQL container. The isolated test substitutes simulated OTPs. It checks the browser flow at desktop and mobile widths. `pnpm test:integration` tests trusted-device requirements, retry behaviour and account isolation. Run `pnpm check`, `pnpm test:auth` and both browser suites before publishing the preview.

## Hosted prerequisites

1. In `framesetu-v2` select [Vercel Authentication → All Deployments](https://vercel.com/docs/deployment-protection). Standard Protection leaves production domains accessible. Verify that a signed-out browser cannot open the apex, www, or the customer endpoints. Confirm the owner can enter. Record the current showcase deployment and keep the existing DNS and redirect.
2. Provision an isolated PostgreSQL 18 database in Mumbai or reviewed Singapore fallback with a restricted runtime role, a separate migration role and a restore test. Run [pilot-roles.sql](../../infra/pilot-roles.sql), apply all the migrations to a clean database with the migration runner, then run [pilot-grants.sql](../../infra/pilot-grants.sql). The customer service uses the customer schema and the request limits table from migration 024, which depends on the earlier ones. Keep all staff and creator credentials out of its runtime role. Use synthetic accounts only.
3. Run customer operations directly in bom1. Verify the approved region, restricted pooled DATABASE_URL, direct migration identity and TLS. Keep pilot data and secrets separate.
4. Configure **Production target only** with `FRAMESETU_ENV=production`, `FRAMESETU_PILOT=1`, `FRAMESETU_PUBLIC_ORIGIN=https://www.framesetu.in`, a separate HTTPS `FRAMESETU_STAFF_ORIGIN`, `FRAMESETU_OTP_MODE=2factor`, the approved `FRAMESETU_TEST_PHONE`, a dedicated `TWO_FACTOR_API_KEY`, a randomly generated `FRAMESETU_AUTH_SECRET`, the hosted pilot settings in `.env.example` including Turnstile and the residency gate. Vercel supplies `VERCEL_ENV=production`. Keep secrets in the hosting provider and out of files, URLs and logs. The build rejects alternate hosts, incomplete settings and Preview deployments. The build cannot verify the protection setting, so confirm it before promotion.
5. Deploy the reviewed build after the database and OTP checks are ready. Confirm no anonymous access, alternate-host access, staff login or creator login. Check that an unapproved number is blocked before SMS dispatch, and that a single permitted number can sign in with a real code. Check the provider balance, throttles, failed code behaviour and session expiry. Test two browsers, including a pending device. Verify no test record reaches a real creator.
6. Record the reviewed build, hostname, migration version, test outcomes and access list. To roll back, restore the prior showcase deployment, remove the pilot settings and revoke pilot credentials. Verify the showcase before restoring its prior protection scope. Delete test records after the agreed retention window.

**Current status** — Vercel Authentication covers All Deployments. Anonymous requests to both domains and the customer auth and enquiries endpoints returned 302 redirects to Vercel sign-in. Confirm the showcase rollback target in Vercel. The owner still needs to confirm signed-in access. The isolated database, provider credentials and real OTP on the canonical hostname remain pending.
