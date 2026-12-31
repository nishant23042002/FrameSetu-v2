# FrameSetu-V2 | Stage 0 readiness register

This is the historical Stage 0 baseline. For current source, live HTTP evidence, outstanding decisions and the production release checklist, use the [updated readiness review](../runbooks/framesetu-v2-production-readiness.md).

Reviewed 25 December 2026. The production pilot is gated. Public documentation and local checks establish technical prerequisites only. Do not put access tokens, identity documents, private contact details or actual consent records in this repository.

| Dependency | Current evidence | Owner needed and next action |
|---|---|---|
| Domain | Public NS records for framesetu.in resolved. No root A record was returned in the check. The domain came from the partnership draft. | Domain owner to confirm the intended name, DNS control and renewal status. Verify apex, www and separate staff host, TLS and email records before launch. |
| Source control and hosting | GitHub and Vercel CLI sign-in verified locally. No remote repository or Vercel project was linked. | Technical lead to confirm team and Pro seat, independent review, protected production branch, preview isolation, Mumbai runtime and scoped federation. |
| Production data | Prefer PostgreSQL 18 in Mumbai. The owner approved Singapore as the fallback after a documented cross-border review. The local Docker database is separate. | Infrastructure owner to demonstrate encrypted private access, 30-day backups, alerting, load headroom and timed restore. Confirm region, network cost and capacity. |
| SMS | 2Factor custom codes with a five-minute server limit and Turnstile. | Business operator to supply approved DLT entity, sender and templates for login, enquiry, booking and reminders. Verify real delivery, balances, challenge isolation and retry limits. |
| Payments | Razorpay selected. No merchant account evidence was provided. | Finance owner to confirm entity, live activation, settlement details, approved methods, verified callbacks and a controlled payment and refund. |
| Tax and policy | ₹999/month before tax is confirmed. | Accountant and legal reviewer to approve actual tax, permitted charges, receipts, credit notes, privacy, consent and retention. |
| Creator supply | Examples were provided for design. They are not proof of publication permission. | Creator partnerships lead to confirm at least one eligible creator per active category, work rights, contact opt-ins, service areas, prices and founder materials. |
| Moderation and support | Manual approval and two independent founder reviewers are required. | Platform owner to name reviewers, an independent appeals contact, support, booking verification, finance and two recovery approvers. Document conflicts. |
| Operations | SES Mumbai, private R2, monitoring, Turnstile and Vercel Cron are planned. | Technical lead to confirm sending access, storage permissions, bot protection, log retention, budget alerts, incident lead and alternate. |
| Release | No production tests or deployment. | Named release approver to review mobile, accessibility, provider, restore, security and rollback evidence. |

The named founders in the story do not establish operational assignments. Record each owner and evidence reference in a restricted operational register. Test sign-in with a synthetic identity. Do not use a live customer or creator as a fixture.

## Delivery estimate

December 31 is the original target. It is not a credible full production launch date from the current foundation. For one full-time engineer, plan roughly 8–12 engineering weeks after Stage 1, assuming timely feedback, ready creator material and provider access. Allow 2–3 weeks for identity and data, 2–3 for creator onboarding and billing, 2–3 for discovery and enquiries, and 2–3 for operations and release testing. Provider approval waits and rework can extend this. Re-estimate after the first access and delivery tests. No partial launch is authorised.

## Stage 1 verification

- Node 24.21.0, pnpm 10.34.5, Next.js 16.5.3 and React 19.3.1. Eight workspace projects. The frozen lockfile install, workspace dependency check, ESLint, TypeScript and Next.js production build passed locally.
- Five contract and environment tests passed. Four Playwright checks passed at desktop and mobile viewport sizes in Chromium. The preview displayed the supplied logo. Private pages returned 404 and unimplemented API and webhook calls returned 501. The local preview is excluded from indexing.
- PostgreSQL 17.12 responded through the database package on the dedicated loopback port. The database had zero application tables. No migrations, real records or provider calls were made.
- The workflow is prepared for GitHub Actions. The workspace has no Git remote and hosted CI has not run. The project is local only. Real-device tests, live integrations and recovery evidence remain release checks.

## Evidence references

[TRAI sender requirements](https://www.trai.gov.in/advice-to-senders) · [Implementation plan](../architecture/FrameSetu-V2-Implementation-Plan.md)
