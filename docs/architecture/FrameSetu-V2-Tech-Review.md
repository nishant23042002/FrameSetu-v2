# FrameSetu-V2 | Architecture recheck and technology decisions

**Planning only · Core stack baseline and verification gates**

The [Step 2 integration plan](FrameSetu-V2-Integrations.md) supersedes the always-on worker and container hosting proposals. Prefer Mumbai for the database and use Singapore after documented review. Keep independent backups in India. Use the [implementation plan](FrameSetu-V2-Implementation-Plan.md) for Vercel Pro and the approved Neon regions. The [Step 3 project plan](FrameSetu-V2-Project-Structure.md) defines the runtime boundaries.

This review covers the ten current planning documents. The workspace contains plans and drawings. No application, migrations, credentials, vendor accounts or deployed environment were verified. The existing [production pilot](FrameSetu-V2-Architecture.md) remains the product scope.

## 1. Rechecked product boundaries

| Area | Confirmed design and consistency check |
|---|---|
| [Identity](FrameSetu-V2-Database.md) and [security](FrameSetu-V2-Security.md) | One business per creator account, multiple categories. Separate guest, customer, creator, staff and developer access. New creator devices require a second factor. Production developer access is temporary and independently approved. |
| [Catalogue](FrameSetu-V2-Catalogue.md) and [area requests](FrameSetu-V2-Area-Requests.md) | 44 active services in four categories. Salon Services is Coming Soon. Raigad first, Mumbai evaluated in parallel. Service coverage controls eligibility. Interest signals and verified requests remain distinct. |
| [Creator](FrameSetu-V2-Creator.md) | Manual approval and permission checks. Two independent reviewers for founders. Price ranges for every service, optional packages, reviewed revisions and withdrawal across all public surfaces. |
| [Billing](FrameSetu-V2-Billing.md) | First publication starts one free calendar month. ₹999/month excluding taxes and permitted charges. One future paid month maximum. Manual Razorpay checkout and source refunds. No customer booking payments. |
| [Customers](FrameSetu-V2-Customer.md) and [enquiries](FrameSetu-V2-Enquiries.md) | Guest and optional accounts coexist. One request, up to three businesses. Explicit links, private quotes, separate booking and amount confirmations. Direct contact alone does not create a tracked booking. |
| [Operations](FrameSetu-V2-Operations.md) | Opt-in reminders at days 2, 7 and 15. Reviews require confirmed booking and completion. Revenue and booking value are separate. Recovery targets are at most 15 minutes of lost changes and four hours to restore core service. |

## 2. Issues to resolve before implementation

1. **Customer recovery.** Keep recovery enrolment optional at registration. Require independent proof before showing private history on a new device. Explain the recovery choices before linking the first enquiry. If the customer loses all independent proofs, use reviewed recovery and deny access if the evidence is insufficient. A phone match alone cannot prove prior ownership.
2. **Identity provider fit.** 2Factor is selected for mobile verification. Use server-managed sessions and maintained passkey and authenticator libraries. Verify stable authenticator support for creators, staff MFA, purpose-bound OTP, device approval and recovery. Separate guest challenges from account registration. A common phone must never silently link application roles. Test the five-minute OTP rule and independent device proof through every exposed provider route.
3. **Current contact versus historical contact.** Resolve guest access using the current authorised request contact only. An original number is historical evidence after a change. A guest token, stale session or phone lookup must not bypass a revoked link. After an account closes, retain access only where an explicitly verified guest route remains authorised.
4. **Publishing and withdrawal.** Cached search cards and media must not bypass expiry, suspension or permission withdrawal. Keep the origin private. Recheck live eligibility for revocable content before delivery. Never rely on a long-lived signed media URL or cache purge alone. Use safe static content for generic marketing and neutral social previews.
5. **Manual renewal.** A captured payment must not reactivate a suspended or unverified creator. A renewal after ordinary expiry must be allowed even while public visibility is false. Separate eligibility to purchase from eligibility to publish. Freeze order amount and terms. Confirm the merchant and accountant's rules before applying any customer fee.
6. **Notification reliability.** A database transaction can guarantee one job record. It cannot guarantee an external SMS was sent exactly once. Reconcile uncertain delivery and payment outcomes before retrying. Keep payloads limited to identifiers and recheck consent before each send. Do not mirror the same work into two independently scheduled queues.
7. **Operational readiness.** Assign reviewers, duty staff and incident approvers. Confirm real creator consent, tax, legal retention, merchant activation, approved sender routes and backup capability. Timed restore and permission tests are release gates. A complete production pilot by December 31 cannot be guaranteed from the current planning-only state.

## 3. Core stack baseline

| Layer | Recommendation | Reason and constraints |
|---|---|---|
| Runtime | Node.js 24 LTS, strict TypeScript, pnpm workspaces | One runtime across web and worker. Pin compatible versions and lockfile at implementation. Use security-patched releases. |
| Web | Next.js 16 App Router, framework-compatible React 19, Tailwind CSS and accessible component primitives | Server-rendered public profiles, SEO, mobile dashboards and a consistent design system. Keep client JavaScript limited to interactive features. |
| API | Next.js Route Handlers with versioned JSON contracts, Zod validation and OpenAPI documentation | Mobile clients can use the same business rules later. Server-rendered pages and route handlers share a server-only client for named server operations. |
| Database | PostgreSQL in Mumbai or reviewed Singapore fallback. Independent backups in India. PostgreSQL 18 baseline. Kysely with node-postgres and reviewed SQL migrations | Direct control of row policies, composite foreign keys, partial indexes, range exclusions and locks. Use 18 for hosted and disposable testing. Keep compatibility checks for the persistent local PostgreSQL 17 database. |
| Background jobs | On-demand Node.js functions with durable PostgreSQL job records | Enqueue operations in the business transaction. Keep delivery history and retries distinct from queue state. Avoid continuous polling and a permanent worker. |
| Search | PostgreSQL indexes, aliases and filtered joins | Search coverage by service and location, then apply current eligibility. Measure before adding an external search service. |
| Media processing | Private object storage, controlled delivery and Sharp for image derivatives | Process uploads separately from web requests. Keep original and evidence objects private. Provider selection belongs to Step 2. |
| Quality | ESLint, strict type checks, Vitest, PostgreSQL integration tests, Playwright and accessibility checks | Exercise concurrency, role isolation, revoked permissions, real phone flows and recovery. Browser automation does not replace real-device tests. |
| Delivery | Managed Next.js hosting, on-demand jobs, managed PostgreSQL, isolated staging and production, reviewed deployment pipeline | Independent scaling and rollback with one codebase. Deploy migrations separately under a restricted role. |

**Architecture choice.** One modular TypeScript application with two execution paths. The web process owns public rendering, dashboards, HTTP endpoints and verified webhook intake. On-demand functions handle media, messages, reconciliation and scheduled jobs. Both use shared domain services. PostgreSQL stores authoritative state. A worker receives the minimum permissions for its tasks. No public database credentials, shared admin keys or cross-role browser tokens.

**Access checks.** Set trusted actor context per transaction. Test with restricted runtime roles, not database owners. Keep public rendering projections separate from private records. Verify every mutation, including server actions and webhooks. Explicitly opt sensitive pages out of shared caching.

**Build sequence preference.** Use plain pnpm workspaces with one lockfile. Add a build orchestrator only if measured build cost justifies it. Keep browser, server and worker dependencies isolated. Use Next.js for the public API and direct server-only functions for database access. Defer Redis, a search cluster and mobile applications.

## 4. Planning sequence and outstanding decisions

1. **Core stack** — use the baseline above and verify runtime compatibility and customer recovery during the authorised build.
2. **Integrations** — [Selected providers, costs and verification gates](FrameSetu-V2-Integrations.md).
3. **Folder structure** — [Workspace boundaries, dependency rules, route ownership, migrations, deployment, tests and build order](FrameSetu-V2-Project-Structure.md).

### Reference checks

[Next.js support policy](https://nextjs.org/support-policy) · [Next.js installation](https://nextjs.org/docs/app/getting-started/installation) · [Node.js releases](https://nodejs.org/en/about/previous-releases) · [pnpm workspaces](https://pnpm.io/workspaces)

[PostgreSQL versions](https://www.postgresql.org/support/versioning/) · [Row security](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) · [Kysely](https://kysely.dev/docs/intro) · [pg-boss transactions](https://github.com/timgit/pg-boss)

[Supabase passkeys](https://supabase.com/docs/guides/auth/passkeys) · [Supabase MFA](https://supabase.com/docs/guides/auth/auth-mfa) · [Supabase backups](https://supabase.com/docs/guides/platform/backups) · [Zod](https://zod.dev/)
