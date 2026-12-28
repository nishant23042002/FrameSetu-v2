# Local foundation

Use Node 24, pnpm 10.34.5 and Docker Desktop. Run pnpm install --frozen-lockfile. Start the preview with pnpm dev and open http://localhost:3000. If port 3000 is busy, use pnpm --filter @framesetu/web dev --port 3418 and visit http://localhost:3418. For verification run pnpm check, pnpm exec playwright install chromium and pnpm test:e2e. The browser suite starts its own production build server on port 3417.

For PostgreSQL, copy .env.example to .env only if it does not exist. Set FRAMESETU_LOCAL_DB_PASSWORD to a randomly generated local password. Never use a live credential. Run pnpm db:up, then pnpm db:check. The isolated DB listens on 127.0.0.1:15432. Use pnpm db:down to stop it and preserve the named volume. Do not share the volume with another project.

For a phone preview through a local proxy, set `FRAMESETU_DEV_HOST` in `apps/web/.env.local` to the trusted LAN hostname or IP address without a scheme or port. Restart the web dev server after changing it.

## Creator sign-in

In local development with dummy OTP enabled, apply the creator migration to the isolated database.

```powershell
Get-Content -Raw database/migrations/006_creator_security.sql | docker compose exec -T postgres psql -v ON_ERROR_STOP=1 -U framesetu_local -d framesetu_local
Get-Content -Raw database/migrations/007_creator_preparation.sql | docker compose exec -T postgres psql -v ON_ERROR_STOP=1 -U framesetu_local -d framesetu_local
Get-Content -Raw database/migrations/008_creator_test_enrollment.sql | docker compose exec -T postgres psql -v ON_ERROR_STOP=1 -U framesetu_local -d framesetu_local
Get-Content -Raw database/migrations/009_creator_account.sql | docker compose exec -T postgres psql -v ON_ERROR_STOP=1 -U framesetu_local -d framesetu_local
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

Production requires `FRAMESETU_OTP_MODE=2factor`, the production origins and a dedicated 2Factor API key. Deploy the named `handler` from `apps/functions/src/customer.ts` with a restricted PostgreSQL role and `DATABASE_URL` in the Mumbai VPC. The web server needs `FRAMESETU_AUTH_ROLE_ARN`, `FRAMESETU_AUTH_FUNCTION`, the server secret and the 2Factor key. Restrict the OIDC role to invoking this function. Apply the migrations before enabling the endpoint. The customer session grants no access to guest enquiries or other roles. Complete independent recovery and reviewed recovery before public rollout.

Set PLAYWRIGHT_SKIP_BROWSER_GC=1 before installing Chromium on a shared development machine to retain browser versions used by other projects. The local browser checks run on Chromium with simulated viewports.
