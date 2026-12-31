# FrameSetu V2 | Claude Code continuation

## Start here

Open the existing FrameSetu checkout. This handoff supersedes the old canvas instructions in `docs/design/CLAUDE-HANDOVER.md`. The current checkpoint is the completed PostgreSQL 18 validation. The owner wants to review each step before advancing.

**First task for Claude, after the owner authorises it:** verify readiness for the protected, single-number customer pilot. Start with a read-only review and a disposable PostgreSQL 18 rehearsal. Report the gaps and stop. A handoff alone grants no permission to deploy, change accounts or move to the next feature.

## Working tree and source of truth

- Check the active branch, local changes and untracked files before starting. Preserve existing work.
- Do not reset, clean, stash, overwrite, bulk-stage, commit, push or deploy without a specific request. A push to main can trigger Vercel. Avoid touching a running owner server. Keep .env, .env.neon, .neon, apps/web/.env.local and provider credentials out of Git and output. Inspect only key names and validation results.
- Read the [unified plan](../architecture/FrameSetu-V2-Implementation-Plan.md), [security requirements](../architecture/FrameSetu-V2-Security.md), [pilot checklist](customer-pilot.md), [infrastructure guide](../../infra/README.md) and [production readiness](framesetu-v2-production-readiness.md). For implementation details, verify against the code. The older design handoff and early provider proposals are historical.
- For web changes follow [apps/web/AGENTS.md](../../apps/web/AGENTS.md) and read the relevant installed Next.js 16 guides. Use pnpm 10.34.5, Node 24, React 19, TypeScript, Kysely and node-postgres. Preserve the approved desktop and mobile design in both themes. Prefer one complete journey per review.

## Exact checkpoint

| Area | State at handoff |
| --- | --- |
| Live site | Confirm the canonical showcase, apex redirect, protection settings and rollback target in Vercel before an approved change. |
| Neon | Verify the approved development branch, expiry, region and PostgreSQL version in Neon before use. Obtain approval before replacing an expired branch. Keep production isolated. |
| Development | The Neon CLI and Codex plugin were installed. Claude may need its own connector. Use the existing CLI if authorised. Never run a fresh init or switch the linked branch casually. The ignored .env.neon contains temporary owner credentials. The web app still uses local Docker for development. |
| Database | All 24 migrations applied on the development branch. A second check applied zero. Direct and pooled TLS and a transaction advisory lock passed. A read-only encrypted dump restored to disposable PostgreSQL 18.7 with 46 application tables and 24 matching checksums. The source tables were empty. A separate 17-to-18 restore preserved a synthetic customer. |
| Local Docker | The persistent database is 17.12 on 127.0.0.1:15432. Its schema predates the migration ledger. The runner correctly refused adoption. Leave the volume intact. Use `pnpm db:migrate --disposable` for clean 18 tests. Never mount the 17 volume on 18. |
| Hosted database | The runner requires PostgreSQL 18 and fs_migration. Backups require fs_backup and version 18 pg_dump and pg_restore. The development owner is rejected by these guards. Runtime roles use distinct pooled URLs, while migration and backup use separate direct URLs. |
| Backup | The daily GitHub workflow is gated. New archives use FSDB2 authenticated encryption. The reader still supports FSDB1. The runner, restricted backup role, actual R2 upload, expiration and timed recovery remain unverified. No external backup was uploaded. |
| Product | Local customer and creator authentication, applications, staff passkeys, assignment, review, moderation and the sample pilot have tests. Sample catalogue and enquiry previews are still demonstrations. A saved sample is not a delivered enquiry. Approval grants Studio access in the database, while the full Studio editor and publishing lifecycle remain incomplete. |

## First authorised pass — pilot readiness only

1. Inspect [environment validation](../../apps/web/src/server/environment.ts), [Next config](../../apps/web/next.config.ts), [host routing](../../apps/web/src/proxy.ts), [customer auth](../../apps/web/src/server/customer-auth.ts), [Turnstile](../../apps/web/src/server/turnstile.ts), [database connections](../../packages/database/src/connection.ts) and [runtime grants](../../infra/runtime-grants.sql).
2. Check the linked branch using metadata only. Confirm the project, region, version, expiry and designated endpoint. Never print a connection string. The development branch is temporary and owner-managed. A pilot requires its own isolated database or branch and separate credentials. Do not use the owner URL for the pilot.
3. Rehearse the restricted pilot on disposable PostgreSQL 18. Check the actual customer path for auth, device approval, saved profiles, preferences, sample selections and rate limits. Test denied cross-account access and verify that customer access cannot read staff or creator data. The full runtime grants file assumes all runtime roles exist. The customer-only pilot needs a reviewed subset, including access to operations.request_limits. Check whether any missing grants or non-repeatable policies need a scoped fix. Do not run the grants against a real branch during this pass.
4. Confirm the operational prerequisites separately. Singapore is an approved fallback when Mumbai is unavailable. Document the provider and cross-border review before setting FRAMESETU_DB_REGION=ap-southeast-1 and FRAMESETU_SINGAPORE_REVIEW=verified. The existing India requirement for media, logs and independent recovery copies still applies. R2 location hints alone are insufficient. Do not invent verification evidence or set residency or recovery flags to bypass checks.
5. Review the protected Vercel target and 2Factor and Turnstile prerequisites. The hosted pilot requires VERCEL_ENV=production, FRAMESETU_ENV=production, FRAMESETU_PILOT=1, the canonical www origin, separate HTTPS staff origin, the one permitted number and protected secrets. Preview deployments are rejected by design. Do not use local SMS credentials or send an OTP without approval. Confirm the deployment protection status and rollback path from current evidence.
6. Report what passed, what remains blocked, which external steps need the owner and the exact commands used. Stop for review. No hosting settings, real credentials, production writes, DNS changes or launch activity in this pass.

## Order after review

Each item needs its own owner approval. Keep the existing structure and apply the security rules throughout.

1. **Protected customer pilot.** Provision isolated PostgreSQL 18 with direct migration and restricted pooled customer access. Verify the 2Factor template, DLT route, Turnstile hostname and action, single-number restriction, rate limits and Vercel protection. Use the existing canonical domain only after explicit deployment approval. Check anonymous denial, sign-in, registration, device proof, saved test selections and cross-account denial. Keep creator, staff and billing closed. Rehearse rollback and record the evidence.
2. **Real enquiries.** Implement a private, idempotent submission with one to three recipient snapshots, scoped contact consent, a durable receipt, guest verification, customer history and withdrawal. Use a controlled inbox. Verify retries, isolation and revocation before connecting quotes, booking responses, completion and reviews. Never import guest history from a phone match.
3. **Creator and staff rehearsal.** Run one synthetic application through My Application, owner assignment, reviewer recommendation, owner decision and creator status. Require the staff host, Cloudflare Access identity, passkeys, fresh action proof and conflict checks. Owner and reviewer have distinct duties. A reviewer sees only assigned work. Founder approvals require two independent reviewers.
4. **Studio and publication.** Approved creators receive Studio access. Build profile and portfolio editing, service categories, packages, availability and rights. Keep pending revisions private. Publish only verified, consented, eligible revisions. Grant the first free calendar month atomically with first publication. Enforce withdrawal and suspension immediately across discovery, contact actions, media and new enquiries. Preserve work on expiry. Use private R2, Sharp derivatives and current authorisation on every Worker read. Verify storage location before using real assets.
5. **Billing and delivery.** Use one-time Razorpay orders, ₹999 per business per month plus approved tax, explicit renewal, signed raw-body verification and idempotent reconciliation. A payment cannot override suspension. No automatic debit or customer booking checkout. Complete the entitlement ledger, receipts and refunds. Verify SES Mumbai and consent-scoped jobs using authenticated Vercel Cron, bounded leases and reconciliation of uncertain delivery.
6. **Recovery and release.** Verify separate backup credentials, the India runner, private storage and 30-day expiry. Demonstrate the 15-minute recovery point and four-hour restore target with a separate continuous recovery mechanism. Daily snapshots alone are insufficient. Test withdrawal and payment reconciliation after restore, access revocation, provider outages, alerts, rollback and real mobile devices. Keep noindex and nofollow until explicitly approved. Defer expanded analytics and admin dashboards until core journeys pass.

## Checks and evidence

Last completed PostgreSQL 18 validation had zero failures. These are historical results. Re-run relevant checks after changes and report skips separately.

| Check | Last result |
| --- | --- |
| pnpm boundaries, pnpm lint, pnpm typecheck, git diff --check | Passed |
| pnpm test | 51 passed |
| pnpm db:check | Existing local PostgreSQL 17.12 healthy |
| pnpm db:migrate --disposable | 24 migrations on disposable PostgreSQL 18.7 |
| pnpm test:integration | 13 passed on 18 and 13 passed with FRAMESETU_TEST_PG_MAJOR=17 |
| pnpm test:pilot | 2 passed |
| pnpm test:auth | 3 passed, 1 skipped |
| pnpm build and pnpm test:e2e --workers=3 | Local production build passed, 79 browser tests passed, 7 skipped |
| Earlier hosted builds | Synthetic showcase, pilot, staging and operational builds passed. No real provider deployment was validated. |

For browser tests use `$env:FRAMESETU_BROWSER='msedge'` on this Windows machine. Run the browser commands sequentially. Pilot, auth and ordinary E2E share port 3417. Next.js builds can clear the development test output if run concurrently. For the local production build and E2E set FRAMESETU_E2E=1 and FRAMESETU_SHOWCASE=0 in the same terminal. Use the separate showcase flag for showcase checks. Stop only a preview you started. For manual review, `pnpm preview:pilot` uses a disposable database and simulated OTP at http://127.0.0.1:3417/enquire?creator=jay-satve.

Keep the final report short. State the exact scope, evidence, decisions, unresolved blockers and the next approval point.
