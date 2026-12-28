# FrameSetu-V2 | Step 3 of 3 — Project structure, boundaries and build order

**Final planning baseline · Website first · No scaffolding or deployment**

[Product architecture](FrameSetu-V2-Architecture.md) · [Core stack](FrameSetu-V2-Tech-Review.md) · [Integrations and costs](FrameSetu-V2-Integrations.md) · [Security](FrameSetu-V2-Security.md)

This is the intended structure for the first authorised build. The current workspace contains design documents and drawings. All paths below are planned. Keep the full production pilot scope. The sequence describes dependencies and testable milestones, not partial public launches.

## 1. Architecture decisions

Use one pnpm workspace, one lockfile, strict TypeScript and Node.js 24. The website uses Next.js 16 App Router, compatible React 19 and Tailwind CSS. Use Zod for runtime validation, Kysely and node-postgres for PostgreSQL 17, reviewed SQL migrations, Sharp for image derivatives, Vitest and Playwright. Pin supported patch versions at implementation and verify hosting and library compatibility.

The confirmed infrastructure is Vercel Pro, AWS Lambda and private RDS PostgreSQL db.t4g.micro in Mumbai, with db.t4g.small as the upgrade option. MSG91 handles phone verification. Razorpay handles creator renewals. The integration plan defines S3, SES, Turnstile, CloudWatch, EventBridge, IAM and encryption. Keep production database copies in India. Confirm each vendor's actual availability and terms before activation.

Use one repository and one business model. Keep the public HTTP interface on Next.js and the private data operations on Lambda. The browser never receives a database credential. No permanent worker, separate public API server, Redis or search cluster. Native applications can consume the same versioned contracts later.

## 2. Planned folder layout

```text
FrameSetu-2.0/
├── apps/
│   ├── web/
│   │   ├── src/app/
│   │   │   ├── (public)/        Home, discovery, portfolios, stories and policies
│   │   │   ├── (guest)/         Enquiry, receipt and private tracking
│   │   │   ├── (customer)/      Sign-in, saved creators, My Enquiries and settings
│   │   │   ├── (creator)/       Application, portfolio, leads, billing and security
│   │   │   ├── (staff)/         Admin login, review, support, finance and reports
│   │   │   ├── api/v1/          Public and authenticated HTTP endpoints
│   │   │   └── api/webhooks/    Provider-specific callback entry points
│   │   ├── src/features/       Screen components, forms, loading and error states
│   │   ├── src/server/         Session handling, HTTP validation and Lambda client
│   │   ├── src/styles/         Global styles, fonts and design tokens
│   │   └── public/             Brand files and approved static assets only
│   └── functions/
│       └── src/
│           ├── operations/     Private named operations and transaction entry points
│           ├── providers/      MSG91, Razorpay, SES and other external adapters
│           ├── jobs/           Due work, delivery, reconciliation and recovery
│           ├── media/          Upload checks, processing and controlled delivery
│           └── entrypoints/    Separately packaged Lambda handlers and permissions
├── packages/
│   ├── contracts/              Public request and response schemas, errors, API versions
│   ├── ui/                     Accessible shared web components and tokens
│   ├── core/                   Business modules, policies, use cases and interfaces
│   ├── operations-contracts/  Server-only Lambda inputs, outputs and event schemas
│   └── database/               Kysely tables, scoped repositories and transactions
├── database/
│   ├── migrations/             Ordered, reviewed SQL and role policies
│   ├── seeds/                  Approved catalogue and geography reference data
│   └── fixtures/               Synthetic test data only
├── infra/
│   ├── aws/                    Region, networking, roles, RDS, Lambda, S3 and monitoring
│   ├── vercel/                 Deployment settings, origins and environment mapping
│   └── environments/           Non-secret settings for local, staging and production
├── tests/
│   ├── integration/            Real PostgreSQL, transaction and access tests
│   ├── contracts/              API and provider compatibility
│   ├── e2e/                    Browser journeys by role
│   ├── security/               Permission, revocation and recovery cases
│   └── release/                Load, restore and operational acceptance evidence
├── docs/
│   ├── decisions/              Architecture decisions and approved exceptions
│   ├── api/                    Versioned OpenAPI descriptions
│   └── runbooks/               Recovery, incident, billing and support procedures
├── .github/workflows/          Proposed reviewed checks and deployment pipeline
├── package.json                Root commands and tool versions
├── pnpm-workspace.yaml         Workspace membership
└── pnpm-lock.yaml              Single dependency lockfile
```

Retain existing design files at their current paths during planning. At the first authorised setup, place them under docs/architecture with working links and the flow diagram. Keep credentials, personal creator examples, real customer data, uploads and production exports outside the repository. Publish only approved brand assets. Keep unit tests beside the owning module. The GitHub Actions layout assumes GitHub is selected for source control and its plan supports the required reviews. Verify that before enabling deployment.

## 3. Route and access ownership

Next.js route groups organise layouts. The actual URL segments below are explicit. Use a separate staff origin with host-only cookies and reject staff requests on the public host. Verify the actual host and session audience on the server. Require the corresponding permission again inside each private operation.

| Surface | Planned URL examples | Actor and owner |
|---|---|---|
| Discovery | /, /discover, /creators, /creators/[slug], /services/[slug], /locations/[slug], /our-story | Public catalogue and approved creator projections |
| Guest | /enquire, /track, /track/[reference] | Guest session for one request. A reference alone reveals nothing. |
| Customer | /sign-in, /account/enquiries, /account/saved, /account/security | Customer session and explicit enquiry links |
| Creator | /creator/sign-in, /creator/dashboard, /creator/application, /creator/application/account, /creator/portfolio, /creator/leads, /creator/billing | Owner membership for one business, with second-factor checks |
| Staff | /admin/sign-in, /admin/reviews, /admin/support, /admin/finance, /admin/reports | Staff origin, named MFA session, active grant and case scope |
| API | /api/v1/public, /api/v1/guest, /api/v1/customer, /api/v1/creator, /api/v1/staff | Route-specific input, response and permission contracts |
| Provider callbacks | /api/webhooks/razorpay, /api/webhooks/msg91 | Verify the provider's supported authentication mechanism. Treat unverifiable delivery signals as hints until reconciled. |
| Infrastructure | AWS workforce login and deployment identity | No developer dashboard or automatic application permissions |

Keep public login and private dashboards distinct. Never infer roles from a shared phone number. Use a safe return destination and avoid contact details in paths, logs or analytics. Public and private routes use different cache policies.

## 4. Business module boundaries

Each module under packages/core owns its rules and exposes a small public interface. The matching repository under packages/database owns its SQL. A module may request another module's operation through that interface. Cross-module transactions are coordinated by the use case that owns the outcome. Avoid direct writes to another module's tables.

| Module | Owns | Depends on |
|---|---|---|
| identity | Phone challenges, sessions, device trust, MFA, recovery, memberships and staff grants | Verification adapters and restricted contact references |
| customers | Optional customer accounts, saved profiles, preferences and authorised enquiry links | Identity, enquiries and public profile IDs |
| catalogue | Categories, 30 services, styles, techniques, aliases, markets and locations | Reviewed reference data |
| creators | Business applications, revisions, offers, coverage, price ranges and packages | Identity, catalogue and media |
| media | Asset ownership, upload state, derivatives, rights and withdrawals | Private storage and permission records |
| moderation | Verification, approval, reports, disputes, appeals and independent founder review | Identity, submitted revisions and evidence |
| billing | Trial grants, orders, captures, refunds, documents and entitlement periods | Verified business identity and payment adapter |
| publication | Approved revision selection, eligibility, contact visibility, search projections and blocks | Creator, moderation, media and billing decisions |
| enquiries | Request, up to three assignments, sharing consent, owner access and history | Identity, publication, catalogue and current contact grants |
| quotes | Versioned offers, price items, expiry and customer preferences | Assignment access and immutable service snapshots |
| bookings | Reported work, corrections, cancellation, customer verification and completion | Enquiries and optional quote reference |
| reviews | Review eligibility, submission, moderation and public rating calculation | Verified booking and customer-confirmed completion |
| expansion | Area requests, alerts, demand aggregation and creator invitations | Catalogue, publication and consent |
| notifications | Templates, jobs, opt-outs, reminders and delivery status | Events, current permissions and provider adapters |
| reporting | Metric definitions, access-scoped views and exports | Read-only projections from authoritative records |
| operations | Audit, retention, privacy requests, incident handling and recovery | Restricted access to affected modules |

**Import rules.** Browser code imports UI and public contracts only. Next.js server code uses a server-only Lambda client and internal operation contracts. Core imports contracts and its own interfaces. Database and provider adapters implement those interfaces. Lambda entry points compose the dependencies. Keep credentials, provider responses, database schemas and internal events out of browser bundles. Enforce the boundaries with lint checks and a build-time dependency check.

**Publication and trial.** A single operation checks the approved revision, business, permissions and service eligibility, then grants the first trial and publishes atomically. Later publication requires valid access. Search, direct profiles, media, contact actions, area alerts and submissions use the same eligibility decision. Ordinary expiry retains authorised existing leads. Suspension blocks private customer access. Transfers require fresh customer permission per historical assignment.

**Enquiries and consent.** One transaction creates the request, up to three assignments, snapshots, consent, optional customer link, history and durable jobs. Customer account creation never imports old guest history by phone. A new customer device requires independent proof before private history. Keep recovery enrolment optional at sign-up. Explain the recovery choices before saving history and offer a passkey or verified recovery channel. If all independent proofs are lost, use reviewed recovery and deny access when proof is insufficient.

**Billing and jobs.** Only a verified capture grants paid access. Keep a unique allocation per eligible payment and one prepaid month maximum. Schedule consented follow-ups on days 2, 7 and 15. The database job is authoritative. A missed wake-up is recovered by a scheduled sweep. Workers recheck consent and eligibility, and reconcile an uncertain provider response before retrying.

## 5. Deployment and data boundaries

1. Vercel renders pages and validates HTTP input. Its server-side identity invokes only approved Lambda operations through short-lived credentials scoped to the production project. A workload identity proves which service is calling. The operation must independently validate the person, session, scope and current grant.
2. Private Lambda handlers use restricted PostgreSQL roles and transaction-local permissions. Run migrations under a different identity. Bound concurrency and the total connection budget for the micro instance. Never accept arbitrary SQL or browser-supplied actor IDs as authority.
3. External provider calls run in separately authorised functions outside the database VPC. Keep DB access private. Do not rely on a private function having internet access. Verify that the credential and encryption path works without unbudgeted networking. Use approved, scoped transfers between handlers and exclude raw credentials and personal content from logs.
4. Use MSG91 SendOTP and Verify OTP. Bind every challenge to its purpose, current session and phone. Serialize conflicting attempts for the same number if provider verification lacks a challenge identifier. Fail closed if a code can be replayed across roles. Confirm five-minute expiry, retry limits and real delivery before launch.
5. Store originals and evidence privately in Mumbai. Validate and re-encode images. Check current permissions before serving revocable derivatives, including cache hits. Keep the independent recovery journal and all database copies within India.
6. Use separate staging and production identities, secrets and storage. Limit production deployment to the approved pipeline. Keep deployment roles separate from staff and developer roles. Verify the single Vercel seat workflow against independent approval requirements.
7. Use an ordered release with backwards-compatible schema changes, new application deployment, verification, and later removal of obsolete fields. Keep rollback instructions and restore tests. Use the previous release for code rollback and a reviewed recovery procedure for data issues.

## 6. Build order and acceptance gates

Start only after explicit implementation authorisation. Begin provider onboarding in parallel with engineering once separately authorised. No provider credentials or production data are needed for the initial local work.

| Stage | Build | Evidence required to proceed |
|---|---|---|
| 0. Readiness | Confirm domain control, reviewers, real creator permissions, SMS sender and templates, payment account, tax rules and incident ownership. | Dependency register, named owners and a realistic delivery estimate. |
| 1. Foundation | Workspace, strict types, environment validation, shared UI, route skeletons, API contracts, CI checks and local PostgreSQL. | Reproducible build, dependency boundaries, synthetic fixtures and clean environment separation. |
| 2. Data and access | Migrations, scoped roles, RLS, transactions, audit, job records, guest and staff authentication, MSG91, customer and creator sessions, MFA and recovery. | Cross-role tests, OTP replay rejection, revoked devices, restricted support and former-owner denial. |
| 3. Catalogue and application | Reference data, town coverage, creator wizard, price ranges, packages, media processing, permission declarations and review queue. | A mixed-category business submits one revision. No draft, private evidence or unapproved media is public. |
| 4. Publication and subscriptions | Verification, founder approvals, eligibility, trial, Razorpay checkout, payment history, renewal, expiry, source refunds and reconciliation. | One trial per business, one allocation per payment, expiry and suspension handled correctly, duplicate callbacks harmless. |
| 5. Discovery and growth | Mobile homepage, SEO, search, visual styles, profiles, shortlist, comparison, direct contact, Our Story, area requests and expansion dashboard. | Correct service coverage, no stale listing after revocation and distinct demand signals for unserved places. |
| 6. Enquiry and customer journey | Guest and account submission, linked history, recipient consent, creator inbox, quotes, booking outcomes and private tracking. | One request to three businesses, three private leads, no cross-recipient disclosure, safe recovery and independent booking and amount confirmation. |
| 7. Operations | Notifications, reminders, review eligibility, moderation, appeals, reports, restricted exports, retention and privacy controls. | Verified completion required for reviews. Reports reconcile. Withdrawal stops queued messages and removes public content. |
| 8. Production rehearsal | Live provider tests, security review, mobile and accessibility checks, load tests, restore, rollback, incident rehearsal and cost review. | Evidence of recovery within four hours and at most 15 minutes of lost changes. Validate micro capacity and decide on upgrade. |
| 9. Launch | Approved real creator listings, domain, deployment, production checks and monitoring. | Named sign-off, successful live journeys and staffed escalation. Pause release on failed mandatory checks. |

**First end-to-end scenario.** A verified studio offers wedding photos and films in Raigad. Two independent reviewers approve a founder listing. The studio goes live once and starts one trial. A guest compares three businesses, submits an enquiry and saves that request to an optional account. Each business sees only its own lead. The customer confirms a booking, confirms completion and submits a moderated review. The studio renews manually. The reports separate booking value from subscription revenue. Repeat with a revoked device, a withdrawn photo, a duplicate payment event and a restored backup.

**Release decision.** December 31 is the target. Full scope, external approvals and recovery evidence determine the actual date. The first build starts with readiness and foundation, followed by access controls. No stage waives the production checks. India-based data, the approved subscription terms and the complete customer and creator workflows are release requirements.

[Next.js structure](https://nextjs.org/docs/app/getting-started/project-structure) · [Next.js data security](https://nextjs.org/docs/app/guides/data-security) · [Vercel Node versions](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions) · [Lambda runtimes](https://docs.aws.amazon.com/lambda/latest/dg/lambda-runtimes.html) · [Vercel AWS identity](https://vercel.com/docs/oidc/aws) · [Lambda networking](https://docs.aws.amazon.com/lambda/latest/dg/configuration-vpc-internet.html) · [MSG91 verification](https://docs.msg91.com/otp/verify-otp)
