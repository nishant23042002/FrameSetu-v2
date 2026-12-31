# FrameSetu V2 | From public showcase to production

**Release decision** — Keep the protected showcase running. Build the operational marketplace in isolated staging. Promote only after the complete pilot passes the gates below. This is a code and public HTTP review. It does not certify cloud accounts, billing, staff enrolment, legal approvals or production data.

[Admin build plan](../architecture/FrameSetu-V2-Admin-Plan.md) · [Staff access plan](../architecture/FrameSetu-V2-Admin-Sign-In-Plan.md) · [Pilot scope](../architecture/FrameSetu-V2-Architecture.md) · [Security](../architecture/FrameSetu-V2-Security.md) · [Integration and cost assumptions](../architecture/FrameSetu-V2-Integrations.md)

## Accelerated customer test

Follow the [unified implementation plan](../architecture/FrameSetu-V2-Implementation-Plan.md) and [installation checklist](../../infra/README.md). The owner approved local passkeys and staff management. The next milestone is a limited customer rehearsal on the protected canonical domain with placeholder creators. It has its own [release checklist](customer-pilot.md). It can be tested independently of the marketplace launch below. The public showcase and the production launch remain separate release targets.

## 1. What is live

The public host already runs V2 on Vercel. The first domain switch is complete. No new domain transfer is needed for the marketplace.

| Check | Observed live | Consequence |
| --- | --- | --- |
| [Apex](https://framesetu.in/) | HTTP 308 to [www](https://www.framesetu.in/), which returned 200. The response identified Vercel and a Mumbai edge location. | Keep the canonical host. An edge response does not establish database residency, a function region or the deployed commit. |
| [Directory](https://www.framesetu.in/creators) | 10 unique creator profiles. [Jay Satve](https://www.framesetu.in/creators/jay-satve) is labelled as a sample with illustrative prices and places. | The local directory has 13 profiles, including three Artists samples. None of these records is evidence of production consent. |
| [Enquiries](https://www.framesetu.in/enquire) and [tracking](https://www.framesetu.in/track/preview) | Enquiries show an opening-soon page. The tracking preview returns 404. | There is no live customer-to-creator transaction. |
| [Saved creators](https://www.framesetu.in/account/saved) | HTTP 307 to the device shortlist. | A successful final HTTP response here is public shortlist access. Verify the redirect separately from private account access. |
| [Creator sign-in](https://www.framesetu.in/creator/sign-in) | Page returns 200. The hosted creator authentication guard is closed. | Page availability does not establish that a creator can register or sign in. |
| [Admin](https://www.framesetu.in/admin) and [staff sign-in](https://www.framesetu.in/admin/sign-in) | Both return 404 on the public host. | Keep them closed there. A separate staff hostname needs its own deployment and access tests. |
| [Crawling](https://www.framesetu.in/robots.txt) | Public responses carry `noindex, nofollow`. The sitemap returns 404. | Retain this for the showcase. Enable indexing selectively after real content is approved. |

GitHub `main` and local HEAD both resolve to `4de8357`. This is the last shared source checkpoint. The working tree has substantial later changes, including untracked server code, migrations 010–020 and plans. GitHub main is not evidence of the exact Vercel deployment. Confirm the deployment SHA, project, team, production branch, auto-deploy settings and rollback target in Vercel before any release. The existing [cutover notes](framesetu-in-cutover.md) describe the earlier migration.

## 2. Why a push alone cannot launch the marketplace

- [Next configuration](../../apps/web/next.config.ts) defaults hosted deployments to showcase unless an explicitly validated pilot or operational mode is selected. It also sends a site-wide noindex header. [Layout metadata](../../apps/web/src/app/layout.tsx) and route guards have their own preview behaviour. Setting `FRAMESETU_ENV=production` or changing a single flag cannot enable the product.
- Use the [unified implementation plan](../architecture/FrameSetu-V2-Implementation-Plan.md). The hosted pilot is customer-only. The operational build needs verified provider configuration, verified storage locations and separate workforce approval. No hosted end-to-end authentication is certified.
- [Infrastructure](../../infra/README.md) defines deployment boundaries. [Database migrations](../../database/migrations/) implement local workflow tables, not the complete business, publication, booking, payment or operational model. Run `pnpm db:migrate --disposable` and `pnpm test:integration` to test clean migrations and scoped role access. The existing local database may have untracked schemas. Do not adopt it automatically.
- Public, guest, creator, customer and staff umbrella endpoints use the [501 response](../../apps/web/src/server/unavailable.ts). Operational auth, staff review, moderation, media, job and payment handlers require validated configuration. The payment adapter records captures for reconciliation. There is no automatic activation. A successful build does not turn the stubs into services.
- The live showcase uses static directory data. The local Jay Satve exercise has a separate test identity. Neither its approval nor the sample portfolio should be imported into production.

## 3. Feature comparison and acceptance criteria

The live column combines public HTTP observations with the hosted code paths. Local workflows below are implementation findings. Provider delivery and production access require separate evidence.

| Area | Local development | Live showcase | Required production behaviour |
| --- | --- | --- | --- |
| Homepage and navigation | Header, mobile dock, hero, category browser, styles, featured creators, locations, trust and invitation. Artists added across discovery. | Browsing and sample portfolios. The current homepage still links to 10 creators. | Serve approved work and accurate service counts. Keep a deliberate empty state and working links. Test both themes, mobile navigation and reduced motion. |
| Catalogue and locations | 44 services across four active categories. Salon is coming soon. Custom services and places can be submitted. | Earlier sample directory. | Authoritative catalogue, place aliases, service coverage, custom request review and controlled edits. Resolve ambiguous locations before publishing. Raigad first. Keep expansion signals separate from verified demand. |
| Search and creator profiles | Static creators, prices, packages, galleries and filters. | Sample listings. | Read only eligible published revisions. Check town, coverage, availability, permissions and subscription on every discovery path, including direct links and comparisons. |
| Saved and compare | Device shortlist, comparison up to three, local account-backed saved records. | Device shortlist and comparison. | Guest saves work without login. Explicitly merge and deduplicate on sign-in. Recheck eligibility and synchronise account saves across devices. |
| Customer identity | Sign-in modal and registration, settings, saved creators and devices use local services. Recovery guides are previews. | No verified hosted customer journey. | Optional accounts, purpose-bound OTP, independent proof for old private history on new devices, revocation, recovery, verified contact changes and consent records. |
| Creator onboarding | OTP plus authenticator, trusted devices, six draft sections and preview/submit. The creator can withdraw, see feedback, edit and resubmit. | Join information and closed hosted authentication. | Real identity, one active owner per business, private evidence, verified contact permissions and versioned terms. Test new-device proof, recovery, drafts, uploads and competing submissions. |
| Staff access | Named invitations, passkeys, role-based workspace, reviewer handover, revocation and recovery requests. | Public admin paths return 404. | Dedicated staff origin, workforce gate, mandatory MFA, revocation, fresh proof for sensitive actions, approved recovery and immutable audit. |
| Review queue and approval | Assign, prioritise, escalate, inspect a frozen revision, recommend, request changes, reject or approve. Approval creates a Studio grant. | No public operational admin. | Scoped independent review, verified business and conflict records, duplicate resolution, revision comparison and one atomic approval/grant. Retain full history and expose applicant-safe reasons. |
| Creator Studio | A grant exists. The application dashboard is separate from the future editor. | No working Studio. | Authorised owners edit profiles, services, packages, availability, media, contacts and portfolio collections. Material edits create reviewed revisions. The last eligible revision stays live until replaced, except immediate withdrawals and restrictions. |
| Media and rights | Local encrypted snapshots contain image data and optional video. | Static assets and stock examples. | Private originals, validated derivatives, explicit rights, scoped access, safe delivery and removal across cache, thumbnails, search and old links. Never publish private originals. |
| Publication and visibility | Approval alone changes no public listing. No live publication transaction. | Static profiles. | Creator chooses **Go live**. Recheck ownership, identity, approved revision, permissions, media and entitlement. Atomically publish and start the first trial. Suspension, withdrawal or expiry immediately blocks affected exposure and new leads. |
| Subscription | Pricing and trial copy. No billing ledger or checkout. | No operating subscriptions. | One free calendar month on first eligible publication. Manual ₹999/month before approved taxes and fees, one future paid month at most. Reconcile capture, refunds, expiry and renewal. Confirm Artists terms separately. |
| Enquiry and tracking | Full and quick enquiry, confirmation, private enquiry and tracking previews. | Enquiries closed. | Durable guest or linked-customer request, scoped verification and explicit sharing consent. One to three eligible businesses, one private assignment each. References locate requests and never authorise access. |
| My Enquiries and creator inbox | Customer-linked preview data. No operational creator inbox. | Closed. | Durable request history, scoped creator leads, messages, quotes, declines, booking updates and consent withdrawal. Never leak other recipients or private notes. |
| Quotes and booking | Quote detail, comparison, response, completion and review are simulated. | Closed. | Version and compare quotes privately. Creator reports booking, customer verifies or disputes it, amount confirmation is separate. Direct calls and WhatsApp do not constitute bookings. No customer booking checkout. |
| Reviews | Completion and review preview. | No verified review pipeline. | One eligible review per confirmed, completed booking. Hold for moderation. Publish only consented content and recalculate rating on withdrawal. |
| Reports and support | Report and contact dialogs preview only. Staff can manually record local moderation cases. | Contact information and preview surfaces. | Give a reference only after durable intake. Keep reporters confidential. Protect uploads and follow-up. Assign privacy, recovery and complaint work with explicit expiry and an audit trail. |
| Moderation and appeals | Local restrictions, reasons, history and reassignment to a different decision-maker. | No live enforcement. | Enforce item-level restrictions across public surfaces, alert urgent cases, and recheck current rights before any restoration. Add a distinct appeal for rejected creator applications. |
| Notifications | Preferences and preview copy. | No verified delivery. | Transactional outbox, delivery ledger, idempotent retries, consent checks and alerting. Send opt-in reminders at days 2, 7 and 15 only while eligible. |
| Admin operations | Owner areas for creator oversight, support, subscriptions, catalogue and reporting are planned. | Closed. | Implement those tools, disputes, reconciliation, exports and operational history. Separate requests, leads, reported bookings, confirmed amounts and subscription revenue. |
| Legal, content and SEO | Story, trust, policies and help pages exist. | Public preview copy and noindex. | Verify prices, rights, founders' content, complaint contact, retention and consent. Publish canonical metadata and a sitemap of eligible public pages. Never index private or staging content. |

Key rules are in [Creator](../architecture/FrameSetu-V2-Creator.md), [Customer](../architecture/FrameSetu-V2-Customer.md), [Enquiries](../architecture/FrameSetu-V2-Enquiries.md), [Billing](../architecture/FrameSetu-V2-Billing.md), [Operations](../architecture/FrameSetu-V2-Operations.md) and [Catalogue](../architecture/FrameSetu-V2-Catalogue.md).

## 4. Delivery order and exit tests

### 0. Preserve a known release

1. Technical lead reviews the working tree, ignored files, secret scanning, licence evidence and media permissions. Make a reviewed branch with small commits for dependencies, migrations, workflows, tests and documentation. Keep local OTP numbers, invitations, test grants, private uploads, environment files and database dumps outside Git. Do not use a blanket add.
2. Keep the public showcase on a protected release path. Confirm GitHub protections and Vercel auto-deploy behaviour. Do not use a production push as a test. Separate public showcase, private staging and future production builds. Record the current deployment ID and confirmed rollback target.
3. Fix the mode-specific browser expectations. Add a reproducible migration runner and database tests with synthetic users. Require checks on a clean checkout. **Exit** — every required check passes in both showcase and operational staging, with no accidental external messages or payments.

### 1. Establish the production boundary

1. Confirm hosting terms before commercial use. Use the approved Pro plan for the business. Vercel restricts Hobby to personal, non-commercial use. Check the actual account and current terms. [Vercel terms](https://vercel.com/legal/terms)
2. Keep public DNS intact. Plan distinct public and staff origins. Give staging its own protected hosts, isolated provider credentials and synthetic data. Use distinct workload identities, database roles and secrets. Deny unexpected hosts. Keep local OTP, test enrolment and fixture tools unreachable in hosted builds.
3. Validate the explicit showcase, protected pilot or operational mode. Keep deployment environment and product mode separate. Fail closed for incomplete configuration. The existing environment validator accepts production and staging with different HTTPS public and staff hosts. Treat unknown deployment modes as errors.
4. Verify PostgreSQL 18 in Mumbai or the reviewed Singapore fallback and India storage for private R2 media and backups. Block activation if either fails. Use direct bom1 functions, distinct roles, verified TLS, pooled runtime connections and direct migration access. Validate session, grant and record scope.
5. Review each migration against the production schema. Separate the migration role, runtime roles and read-only reporting. Add database access policies. Apply versioned, compatible changes to staging first. Exercise clean installation, upgrades, duplicate execution and failed migration recovery. Never restore a local development database as production.
6. Configure redacted logs, alerts, disabled-by-default provider jobs and a restore drill. Verify logs and independent backups remain in India. Document provider-managed recovery locations. **Exit** — a staging request crosses the intended boundary, an unrelated user gets denied and a timed restore meets the target.

### 2. Secure staff, creator and customer identities

- Apply the [staff sign-in plan](../architecture/FrameSetu-V2-Admin-Sign-In-Plan.md). Enrol a named owner and reviewer. Validate workforce identity, user-verified passkeys, session revocation, fresh proof for sensitive actions and the independent recovery procedure.
- Use 2Factor and server-side Turnstile. Confirm DLT entity, header, templates, sender, delivery route, spend caps, provider callbacks and support. A successful single-number test does not prove delivery or approval for arbitrary recipients. [TRAI sender requirements](https://www.trai.gov.in/advice-to-senders)
- Preserve role isolation. Use separate customer, guest, creator and staff contexts. Protect OTP challenges by purpose and session, rate-limit across instances, and require independent proof for new creator devices and private customer history. Do not link identities solely by matching phone numbers.
- Add invitation lifecycle, identity and conflict records, staff reassignments, recovery, consent and audit. **Exit** — prove sign-in, recovery, device loss, expiry, revoked access and negative tests for each actor on staging. Verify that a staff user cannot use a creator session to approve their own profile.

### 3. Deliver the first complete creator journey

- Build Studio, verified business identity, immutable revisions, media processing, scoped rights and publication. Resolve duplicate businesses and real conflicts before approval. Bind the Studio grant to the verified business owner and revision.
- Build approval, withdrawal, rejected-application appeals, availability, subscription entitlement, trial ledger and public directory projection together. Use one eligibility rule in all discovery surfaces. Add controlled catalogue, location and area-request workflows.
- **Exit** — with synthetic staging data, submit, request changes, resubmit, approve, edit and publish. See the work on the public staging directory. Repeat publication and confirm one trial only. Withdraw a photo, suspend a profile and expire the trial. Verify all affected public paths and new leads close immediately. Confirm existing history remains available according to permission.
- Do not import the Jay Satve rehearsal. Real creators must submit their verified details and confirm their own rights, pricing, areas and terms.

### 4. Implement subscriptions and payment recovery

- Confirm the merchant, tax, invoice and refund rules. Integrate Razorpay server-created orders, explicit manual renewal and receipt history. Confirm the actual captured payment, amount, currency, order, business and permitted period. Validate webhook signatures on the raw body, deduplicate events and reconcile missing or delayed events. [Razorpay webhooks](https://razorpay.com/docs/webhooks)
- Test trial and paid month-end boundaries in Asia/Kolkata, early renewal, expiry, payment after expiry, duplicate delivery, refund and suspension. A renewal cannot override a suspension. Preserve the portfolio and history after nonpayment.
- **Exit** — controlled live payment and refund, matching provider settlement, subscription ledger and audit. The creator can see exact dates and amounts. No customer booking money passes through FrameSetu.

### 5. Connect enquiries, notifications and support

- Implement a durable enquiry with explicit consent and one assignment per eligible business. Add verified guest recovery, explicit customer linking, private creator inboxes, versioned quotes, booking verification and disputes. Use a transactional notification queue with retries and consent checks.
- Connect support and report intake to scoped cases. Add moderation, appeal, privacy and recovery handling, including escalation and reporter confidentiality. Add eligible review invitations, moderation, publication and withdrawal.
- Build owner reporting and restricted exports from real events. Reconcile lead, booking, amount and subscription counts separately.
- **Exit** — one request to three creators creates three separate leads. Retry creates no duplicates. A fourth recipient is rejected. One creator cannot read another's quote or private information. Test withdrawal, direct-contact boundaries, completion, review moderation and failed notifications.

### 6. Rehearse and release

- Prepare approved supply for each active category, rights records, policies, owner assignments, support contacts, provider evidence and operational runbooks. Resolve conflicts for founder listings. Confirm recovery coverage and safe access for operators. Confirm the paid terms for Artists.
- Rehearse the complete build in staging with synthetic identities. Perform load, concurrent writes, rollback, restore, access isolation, real Android and iPhone checks, keyboard navigation, contrast, text scaling, Marathi rendering, media uploads and consent checks. Complete an independent security review.
- **Exit** — the release owner signs a checklist with a specific commit, deployment, migration version, provider results, restore timing, staff assignments and approved content. Postpone if any required evidence is missing.

## 5. Release procedure

1. **Before launch** — verify the current Vercel project and deployment, canonical domain, TLS, staff isolation, secrets, backups, alert recipients and an approved release window. Freeze unrelated changes. Confirm the production build uses the intended configuration. A preview build must never receive production credentials.
2. **Deploy compatible infrastructure first** — back up and check restore readiness, apply reviewed additive migrations once, then deploy the private functions. Test old and new callers during the transition. Keep irreversible schema removal out of the launch.
3. **Prepare the exact candidate** — use a protected production-target build without immediately assigning the public domains. Validate the generated build and server configuration. Verify role isolation, consent, real content, an authorised payment and notification delivery. Avoid exposing any staff or test endpoints on public hosts. [Vercel promotion](https://vercel.com/docs/deployments/promoting-a-deployment)
4. **Promote deliberately** — use the approved Vercel deployment. Preserve the existing apex-to-www redirect. Verify discovery, profile eligibility, customer and creator sign-in, staff access, OTP, enquiry, payment and alert delivery. Check that public indexing is enabled only for approved pages. Preserve noindex on previews, account, private, staff and tracking pages. [Google indexing controls](https://developers.google.com/search/docs/crawling-indexing/block-indexing)
5. **Monitor** — track failures, stale queues, provider delays, spend, unauthorised access attempts, database saturation, payment reconciliation and media takedowns. Check the first real enquiry and renewal against the underlying records.
6. **If a gate fails** — stop new writes or the affected integration, preserve existing records and pending jobs, notify the incident lead and revert the app to a compatible known deployment. Route outstanding customers to an approved support path. Reconcile captured payments, notification attempts, withdrawals and in-flight requests before reopening. A frontend rollback does not undo database writes or provider events. Never restore the showcase over an active marketplace without preserving access to existing obligations. [Vercel rollback](https://vercel.com/docs/instant-rollback) · [Recovery](../architecture/FrameSetu-V2-India-Database-Costs.md)

**Recovery objective** — at most 15 minutes of lost changes and four hours to restore core service. Restore to a separate instance and reconcile rights withdrawals, payments, session revocations and outstanding notifications before switching traffic.

## 6. Evidence and outstanding decisions

| Item | Current result | Next action |
| --- | --- | --- |
| Local quality checks | A clean source copy passed the frozen install, boundaries, lint, TypeScript, 38 unit tests, both builds and four PostgreSQL integration tests. | Review the local Phase 0 branch and confirm hosted CI on the approved checkpoint. |
| Browser tests | Edge passed 79 local workflow tests, two authenticated My Enquiries tests and 41 showcase tests. The desktop touch-only tests are inapplicable. | The saved-route redirect, fixture counts, sharing text and comparison actions now have mode-specific assertions. Repeat on hosted CI and real phones before launch. |
| Production infrastructure | Public Vercel response verified. Hosting plan, actual deployed SHA, permissions and backend provisioning remain unverified. | Technical lead confirms each environment and records evidence privately. |
| Staff and conflicts | Two-person local roster. | Name independent recovery and conflict cover. Confirm who can approve founder cases and who handles escalations. |
| Providers and content | No production delivery, merchant or rights evidence was checked. | Business owner selects SMS provider, confirms DLT, merchant account, tax and Artists terms. Obtain real approvals from each creator. |
| Cost and time | The older integration model estimates ₹5,084/month before payment fees. The older readiness register estimated 8–12 engineering weeks for one engineer. | Reprice hosting, staffing, isolated staging, storage and vendors. Re-estimate after the first hosted identity and database tests. Neither estimate is a commitment. |

**Recommended next build** — Phase 0 and sign-in hardening. In parallel, settle provider and hosting decisions. Then complete one verified creator-to-publication journey in staging. Keep the current showcase available while the operational pilot is built.
