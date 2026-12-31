# Push plan: from this computer to framesetu.in

Checked 31 December 2026 against the Vercel project `framesetu-v2`, commit `4de8357` and the uncommitted work.
This is the short working plan. Release gates for the full marketplace stay in the
[production readiness review](framesetu-v2-production-readiness.md).

## Where things stand

| | State |
|---|---|
| framesetu.in | **Not public.** Deployment protection covers all deployments, so visitors get a Vercel login page. |
| Deployed code | `4de8357`, deployment of 30 December. |
| Uncommitted work | About 290 changed or new files, not committed or pushed. |
| Deploy trigger | A push to `main` deploys to production. `main` has no branch protection, so a failing check does not stop it. |
| Vercel settings | Only the environment and the two site addresses. No database, SMS or payment keys, so any build is a showcase. |
| GitHub repository | Public. |
| Checks on a clean copy | Passed on Windows with Edge: lint, types, 51 unit, 13 database tests on PostgreSQL 18 and 17, 79 local, 41 showcase, 3 sign-in and 2 pilot browser tests. 9 skipped. |

## Release 1: put the current code live as a showcase

Visitors get the same site as today plus the Artists category (13 sample profiles instead of 10). Accounts, enquiries,
creator applications and admin stay closed.

### Decide first

- [ ] Public or private: should visitors see framesetu.in again, or stay behind the Vercel login?
- [ ] Look: which palette (Silver Print or Classic) and which fonts (Current or Anek)?
- [ ] Repository: make it private (recommended), or keep it public and remove internal IDs from the two runbooks first.
- [ ] If the site goes public: written permission from Jay Satve and Bharat Thakre for their names and photographs.

### Fix in code

- [ ] Join page on phones: "Photography" spills out of its tab now that there are four.
- [ ] Preview deployments: `apps/web/src/proxy.ts` answers 404 to any address except the configured one, so a Vercel
      preview cannot be opened. Also allow Vercel's own deployment address when the environment is `staging`.
- [ ] Make the chosen palette and fonts the only ones and delete the switcher.
- [ ] Winter snow: give it an end date, or remove it. It currently runs all year.
- [ ] `apps/web/vercel.json` schedules a job every 15 minutes that a showcase cannot run. Remove it until Release 2.
- [ ] Internal IDs: `claude-code-continuation.md` and `customer-pilot.md` name the Neon project and deployment IDs.

### Ship

1. [ ] Commit to a new branch in small groups (code, migrations, tests, docs). Do not use a blanket add.
2. [ ] In Vercel, set `FRAMESETU_PUBLIC_ORIGIN` (Production) to exactly `https://www.framesetu.in`. The stored value
       cannot be read back, and if it differs the new code answers 404 on every page.
3. [ ] Note the rollback target: the production deployment of 30 December, under Deployments in Vercel.
4. [ ] Push the branch and open a pull request. Wait for the checks to pass and open the preview.
5. [ ] Protect `main` so a failing check blocks the merge.
6. [ ] Merge. Vercel deploys.
7. [ ] Check home, creators, one profile, join, contact and `/admin` (must be 404) on a phone and a computer.
8. [ ] Only if it should be public: change Deployment Protection to Standard Protection.

**To undo:** promote the previous deployment in Vercel.

## Release 2: the working marketplace

Each step needs the one before it. The project's own estimate is 8 to 12 weeks for one full-time engineer.

| Step | Work | Needs from you |
|---|---|---|
| 1. Customer pilot | Hosted PostgreSQL 18, 2Factor SMS, Turnstile, one permitted number | DLT sender and templates, 2Factor account |
| 2. Real enquiries | Store, deliver, track and withdraw enquiries | |
| 3. Creator and staff rehearsal | Hosted creator sign-in, staff address with passkeys | Named owner and reviewer |
| 4. Studio and publishing | Profile editor, Go live, directory read from the database, private media | Real creators, their rights and prices |
| 5. Billing and messages | Razorpay one-time payments, subscription ledger, email | Merchant account, tax rules |
| 6. Release | Contact and report intake, backups and a restore drill, legal review, sitemap, remove `noindex` | Privacy policy, terms, complaints contact |

Start the DLT registration and the Razorpay application now. Both depend on outside approval.

Before real SMS goes on, add a daily limit per number on codes sent, including successful sign-ins.
