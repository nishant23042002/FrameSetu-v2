# Local foundation

Use Node 24, pnpm 10.34.5 and Docker Desktop. Run pnpm install --frozen-lockfile. Start the preview with pnpm dev and open http://localhost:3000. If port 3000 is busy, use pnpm --filter @framesetu/web dev --port 3418 and visit http://localhost:3418. For verification run pnpm check, pnpm exec playwright install chromium and pnpm test:e2e. The browser suite starts its own production build server on port 3417.

For PostgreSQL, copy .env.example to .env only if it does not exist. Set FRAMESETU_LOCAL_DB_PASSWORD to a randomly generated local password. Never use a live credential. Run pnpm db:up, then pnpm db:check. The isolated DB listens on 127.0.0.1:15432. Use pnpm db:down to stop it and preserve the named volume. Do not share the volume with another project.

## Phase 0 checks

Run `pnpm test:integration` for the migration and staff handler checks and `pnpm test:auth` for the authenticated My Enquiries browser journey. Both start disposable PostgreSQL 18 containers on random loopback ports with temporary storage. The authenticated test uses a separate development build on port 3417 and dummy OTP. It does not use the personal rehearsal database. Install Playwright Chromium first or set `FRAMESETU_BROWSER=msedge` for installed Edge.

For the two browser suites, run these PowerShell commands in a fresh terminal. Use the same mode for build and test. The desktop project skips the touch-only test. The ordinary local suite delegates the two authenticated tests to `pnpm test:auth`.

```powershell
$env:FRAMESETU_E2E = "1"
$env:FRAMESETU_SHOWCASE = "0"
pnpm check
pnpm test:e2e
$env:FRAMESETU_SHOWCASE = "1"
pnpm build
pnpm test:e2e
```

For an isolated check without changing the development database, use `pnpm db:migrate --disposable`. It creates and removes a temporary container. The persistent Compose database remains on PostgreSQL 17. Use `FRAMESETU_TEST_PG_MAJOR=17` for a compatibility run of disposable tests. For a fresh local database, run `pnpm db:migrate` once after `pnpm db:up`. It records checksums, serialises migrations and rolls back on failure. Repeating it applies only new files. Existing databases created manually have no migration history. The runner intentionally refuses them. Keep their data and verify the schema before planning a baseline. The manual commands below document the previous setup. Use one method only.

Keep the development server bound to loopback. For a public phone preview, run `pnpm phone:preview 192.168.0.100` in a second terminal, using your computer's current LAN address. Open that address on port 3000 from the same Wi-Fi network. The preview accepts public pages and assets only. It excludes staff routes, private pages, API calls and cookies. Use a full refresh for changes and stop the preview with Ctrl+C when finished.

## Creator sign-in

In local development with dummy OTP enabled, apply the creator migration to the isolated database.

```powershell
Get-Content -Raw database/migrations/006_creator_security.sql | docker compose exec -T postgres psql -v ON_ERROR_STOP=1 -U framesetu_local -d framesetu_local
Get-Content -Raw database/migrations/007_creator_preparation.sql | docker compose exec -T postgres psql -v ON_ERROR_STOP=1 -U framesetu_local -d framesetu_local
Get-Content -Raw database/migrations/008_creator_test_enrollment.sql | docker compose exec -T postgres psql -v ON_ERROR_STOP=1 -U framesetu_local -d framesetu_local
Get-Content -Raw database/migrations/009_creator_account.sql | docker compose exec -T postgres psql -v ON_ERROR_STOP=1 -U framesetu_local -d framesetu_local
Get-Content -Raw database/migrations/010_creator_business.sql | docker compose exec -T postgres psql -v ON_ERROR_STOP=1 -U framesetu_local -d framesetu_local
Get-Content -Raw database/migrations/011_creator_services.sql | docker compose exec -T postgres psql -v ON_ERROR_STOP=1 -U framesetu_local -d framesetu_local
Get-Content -Raw database/migrations/012_creator_packages.sql | docker compose exec -T postgres psql -v ON_ERROR_STOP=1 -U framesetu_local -d framesetu_local
Get-Content -Raw database/migrations/013_creator_portfolio.sql | docker compose exec -T postgres psql -v ON_ERROR_STOP=1 -U framesetu_local -d framesetu_local
Get-Content -Raw database/migrations/014_creator_contact.sql | docker compose exec -T postgres psql -v ON_ERROR_STOP=1 -U framesetu_local -d framesetu_local
Get-Content -Raw database/migrations/015_creator_submissions.sql | docker compose exec -T postgres psql -v ON_ERROR_STOP=1 -U framesetu_local -d framesetu_local
Get-Content -Raw database/migrations/016_staff_access.sql | docker compose exec -T postgres psql -v ON_ERROR_STOP=1 -U framesetu_local -d framesetu_local
Get-Content -Raw database/migrations/017_review_queue.sql | docker compose exec -T postgres psql -v ON_ERROR_STOP=1 -U framesetu_local -d framesetu_local
Get-Content -Raw database/migrations/018_creator_verification.sql | docker compose exec -T postgres psql -v ON_ERROR_STOP=1 -U framesetu_local -d framesetu_local
Get-Content -Raw database/migrations/019_moderation.sql | docker compose exec -T postgres psql -v ON_ERROR_STOP=1 -U framesetu_local -d framesetu_local
Get-Content -Raw database/migrations/020_review_rehearsal.sql | docker compose exec -T postgres psql -v ON_ERROR_STOP=1 -U framesetu_local -d framesetu_local
Get-Content -Raw database/migrations/021_staff_sign_in.sql | docker compose exec -T postgres psql -v ON_ERROR_STOP=1 -U framesetu_local -d framesetu_local
Get-Content -Raw database/migrations/022_staff_passkeys.sql | docker compose exec -T postgres psql -v ON_ERROR_STOP=1 -U framesetu_local -d framesetu_local
```

Open `/creator/sign-in` with a fresh synthetic number. Enter the development code, then add the setup key to a test authenticator as a time-based account. Verify its six-digit code. Choose whether to remember the browser. A new browser requires a fresh mobile code and a new authenticator code. Wait at least 60 seconds between mobile code requests. Sign out everywhere revokes all creator sessions and browser approvals. This preview is isolated from customer accounts and disabled outside local dummy mode. It provides no access to a real business or customer data. Live creator OTP, recovery and notifications require separate integration.

## Customer sign-in

After `pnpm db:up`, run the following once against the isolated local PostgreSQL container.

```powershell
Get-Content -Raw database/migrations/001_customer_auth.sql | docker compose exec -T postgres psql -v ON_ERROR_STOP=1 -U framesetu_local -d framesetu_local
Get-Content -Raw database/migrations/002_customer_2factor.sql | docker compose exec -T postgres psql -v ON_ERROR_STOP=1 -U framesetu_local -d framesetu_local
Get-Content -Raw database/migrations/003_customer_saved_profiles.sql | docker compose exec -T postgres psql -v ON_ERROR_STOP=1 -U framesetu_local -d framesetu_local
Get-Content -Raw database/migrations/004_customer_preferences.sql | docker compose exec -T postgres psql -v ON_ERROR_STOP=1 -U framesetu_local -d framesetu_local
Get-Content -Raw database/migrations/005_customer_devices.sql | docker compose exec -T postgres psql -v ON_ERROR_STOP=1 -U framesetu_local -d framesetu_local
```

Open Sign in from the header, menu or footer. The local development server generates a six-digit code for a synthetic Indian mobile number. It checks the code server-side and creates a local session only after explicit registration or verification of an existing account. Use a test number. A production build never uses the dummy provider.

For a real SMS test, use a 2Factor account with SMS OTP credits. Add the following server-only variables to the ignored `apps/web/.env.local` file. Use a new random secret of at least 32 characters. Keep the values private.

```dotenv
FRAMESETU_OTP_MODE=2factor-test
FRAMESETU_TEST_PHONE=+91XXXXXXXXXX
FRAMESETU_AUTH_SECRET=
TWO_FACTOR_API_KEY=
```

Restart with `pnpm dev` on loopback and open http://localhost:3000. Only the configured number is eligible. Enter the received code directly into the modal. Test registration, reload, sign out and sign in again. Only codes that did not sign anyone in count towards the limits: one a minute and five an hour for a number, fifteen an hour for a device. Restore development mode by removing the test settings and restarting. The test and development cookies are separate. FrameSetu generates six digits, sends them via 2Factor and verifies the digest server-side. Keep provider URLs out of logs because they contain the key, number and code.

For device testing, register a fresh synthetic number in one browser profile. Sign in with the same number in a second profile. Enter the new browser's five-minute code under My account → Devices & recovery → Approve a device in the first profile, then select Finish in the second. Removing a browser revokes its credential and sessions. Sign out everywhere ends all customer sessions and preserves trusted browsers. Existing accounts created before migration 005 have no trusted browser. They require reviewed recovery, which is still a preview.

Use the [implementation plan](../architecture/FrameSetu-V2-Implementation-Plan.md) and `.env.example` for hosted settings. Keep local credentials and shortcuts isolated.

Set PLAYWRIGHT_SKIP_BROWSER_GC=1 before installing Chromium on a shared development machine to retain browser versions used by other projects. The local browser checks run on Chromium with simulated viewports.

## Staff sign-in

Use [Staff sign-in](http://staff.localhost:3000/admin/sign-in) in Edge or Chrome on the development machine. The local relying party ID is `staff.localhost`. The browser must support WebAuthn in a secure context. The public host is [localhost](http://localhost:3000). Staff pages stay closed on public hosts and the showcase.

1. For an existing rehearsal on 021, apply only 022 from the manual migration list. It invalidates pre-passkey sessions and preserves existing review assignments. Use `pnpm staff:bootstrap` once for the existing assigned owner. On a fresh database, use `pnpm staff:bootstrap owner@example.test "Local Owner"`. The script cannot reset an enrolled owner.
2. Open the ignored `staff-passkey.local` file privately. Choose **Activate invitation**, enter the listed email and code, name the device and choose **Create passkey**. The code is single-use and expires after 24 hours. Delete the file after enrolment. Later visits use **Sign in with passkey**.
3. Under **Security**, add a second passkey on an independent device. Confirm with your original passkey before enrolling the second. Remove a lost key using the other one. A removed key ends its sessions. The last key is protected.
4. Open [Staff & access](http://staff.localhost:3000/admin/staff) as owner. Invite the existing reviewer using their current email to preserve their slot, or invite a replacement. Share the 24-hour code privately. A new reviewer must activate and then be assigned by the owner. Confirm replacement with a fresh passkey to transfer open cases and revoke the old reviewer. Removal leaves open cases unassigned.
5. **Lost access?** records a recovery request. The owner can also request recovery for a reviewer. This local step records the case for independent review. It cannot approve a reset, send a notification or grant access. The two independent authorities and hold remain a hosted rollout requirement.

Run `pnpm test:auth` for isolated virtual authenticators, role checks, reviewer invitation and removal, backup enrolment, lost-key removal and the idle warning. To review the warning manually, enter a sample report summary and leave it idle for 14 minutes. Select **Stay signed in** to keep the text. Expiry clears unsaved changes.

The owner sees active submissions and controls assignments and priority. The reviewer sees assigned revisions and can escalate them. Refresh after changes by another staff member. A withdrawal removes the revision from both queues. A new revision starts unassigned. The 72-hour waiting alert is a local triage threshold.

Expand a submitted application and select **Verify application**. Assigned reviewers can recommend approval. The owner records the final decision. Requested changes reopen the draft. Approval grants Studio access in the database and keeps the profile private. Founder cases require an independent recommendation and a separate independent approval. Record known conflicts in `staff_auth.review_conflicts` before review. Name and email checks supplement the staff declaration. Verified identity linkage, live staff authentication and the Studio editor are separate build steps.

The local Jay Satve rehearsal uses the public portfolio and placeholder application details. Use the synthetic mobile number in the ignored `creator-rehearsal.local` file with the standard dummy sign-in at `http://localhost:3000/creator/sign-in`. Keep the staff workspace on `staff.localhost:3000`. The two hosts have separate sessions. Archived test submissions and moderation cases retain their history outside staff views. A new revision enters the queue normally.
The staff flow uses [SimpleWebAuthn server verification](https://simplewebauthn.dev/docs/packages/server) and [browser ceremonies](https://simplewebauthn.dev/docs/packages/browser).
