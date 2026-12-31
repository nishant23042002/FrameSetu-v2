# Customer pilot readiness review

31 December 2026. Review and local rehearsal for [the hosted customer test](customer-pilot.md). Nothing was
deployed or changed in any cloud account, and no OTP was sent.

**Verdict: not ready to deploy.** The database setup is now fixed and rehearsed locally. The pilot database,
provider accounts, region evidence and hosting settings are still missing.

## What passed

| Check | Result |
|---|---|
| Logins and grants from the two pilot files, run by a non-superuser owner | Passed, and safe to run twice |
| Migration of a clean database by the migration login | 24 files |
| Sign-in, registration, saved creators, name and preferences, sample selections | Passed as a restricted login on disposable PostgreSQL 18 |
| Another account reading or changing your data | Refused |
| New browser approval, device removal, sign out everywhere | Passed |
| Code expiry, attempt limit, resend and hourly limits, bot-check quotas | Passed |
| Customer login reading creator or staff data, changing tables or row security | Refused |
| Backup login: dump and restore into an empty database | Matched (synthetic rows). It cannot change anything |
| Full grants file, run twice | Passed |
| Pilot build with made-up settings | Built |
| Creator, staff and admin routes, wrong host, sign-in without the bot check | Closed |
| One permitted number, Turnstile action and hostname | Covered by existing unit tests |
| Vercel protection | On for all deployments. Signed-out requests to the customer endpoints go to Vercel sign-in |
| Rollback target | Current production is still the recorded 30 December showcase deployment (`4de8357`) |

The rehearsal passed 52 of 52. After the fixes: lint, types, boundaries, 51 unit tests and 16 database tests on
PostgreSQL 18 and 17 passed. No application code changed, so the browser tests from earlier the same day
(79 local, 41 showcase, 3 sign-in, 2 pilot) were not run again.

## Database problems fixed

| Problem | Fix |
|---|---|
| No customer-only grants | New `infra/pilot-grants.sql` |
| Grants could not run twice | Both grants files now replace their policies |
| Migration login could not create the history table | New `infra/pilot-roles.sql` grants it `public` |
| Backup login could not dump | Read grants in both files; `BYPASSRLS` set in `pilot-roles.sql` |

`tests/integration/pilot-database.test.ts` keeps these from breaking again. `infra/README.md` and
`customer-pilot.md` now describe the two files, and the pilot runbook no longer says migrations through 023 are
enough (the bot-check limits table is in 024).

On the dev branch, a read-only query showed that the Neon database owner may create roles and has `BYPASSRLS`, and
owns the database. That is what `pilot-roles.sql` needs.

Accounts, sessions, devices and codes have no row security. Only the application's queries separate customers there.

## Setting up the pilot database, once approved

1. Run `infra/pilot-roles.sql` as the database owner. Not in the Neon console: its roles bypass row security.
2. Set a password for each of the three logins, as the file describes.
3. Run `pnpm db:hosted --apply` with the `fs_migration` direct URL, then `pnpm db:hosted`.
4. Run `infra/pilot-grants.sql` as `fs_migration`.
5. Make a backup and restore it into an empty database.

## Blocked until you act

| Item | State now | Needed |
|---|---|---|
| Pilot database | Check the existing branches and owner logins in Neon | A separate pilot branch |
| Region review | Singapore, PostgreSQL 18 | Written cross-border review before `FRAMESETU_SINGAPORE_REVIEW=verified` |
| India residency | The pilot build requires `FRAMESETU_INDIA_RESIDENCY=verified`. No evidence on file, including where logs are kept | Your evidence. Do not set it without |
| 2Factor | No pilot key, sender or template. Local test key is not to be reused | DLT entity, template and a pilot key |
| Turnstile | No keys | Widget limited to `www.framesetu.in` |
| Vercel settings | Only the environment and two addresses | 12 values: pilot flag, residency, region, review, database URL, OTP mode, test number, 2Factor key and template, two Turnstile keys, auth secret |
| Code to deploy | Pilot support is on `feat/operations-and-pilot`, not pushed. `main` holds only the showcase | Your review, then a merge |
| Signed-in access | Not confirmed | Open the protected site with your Vercel account |

## Not verified

- A real hosted connection: the two SQL files on Neon itself, pooling and TLS. The rehearsal ran on local Docker.
- Vercel's build of the pilot's `.next/pilot` output folder. `vercel build` fails on this Windows machine for the
  showcase too, so it tells us nothing. A failed build on Vercel leaves the current deployment in place.
- Real OTP delivery and a real Turnstile token.
- Real phones.

## Also noticed

- A push to `main` deploys to production. Once pilot settings are on Production, any push builds a pilot.
- `apps/web/vercel.json` schedules a job every 15 minutes that answers 401 in a pilot.
- Neon keeps six hours of history on this project. That is not a backup.

## Commands used

```text
git status --short --branch
git diff --check
neon api /projects/<project-id>            (and /branches, /endpoints, /branches/<id>/roles)
node <read-only role query>                        (dev branch, read-only session)
pnpm exec vitest run --config tests/integration/vitest.config.ts zz-pilot
pnpm boundaries, pnpm lint, pnpm typecheck, pnpm test
pnpm test:integration                              (PostgreSQL 18, then FRAMESETU_TEST_PG_MAJOR=17)
pnpm build                                         (made-up pilot settings)
pnpm exec next start -p 3603 -H 127.0.0.1          (probed with curl)
vercel build --prod                                (offline, failed on Windows)
vercel inspect https://www.framesetu.in
vercel api /v9/projects/framesetu-v2
```

Builds and tests ran on a copy of the working tree. The full rehearsal script is temporary and not part of the
repository.
