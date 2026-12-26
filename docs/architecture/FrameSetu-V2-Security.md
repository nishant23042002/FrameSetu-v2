# FrameSetu-V2 | Step 7 of 7 · PostgreSQL and security review

**Logical design baseline · Login and permission rules finalised · Planning only**

[Product architecture](FrameSetu-V2-Architecture.md) · [Identity](FrameSetu-V2-Database.md) · [Catalogue](FrameSetu-V2-Catalogue.md) · [Area requests](FrameSetu-V2-Area-Requests.md) · [Creator](FrameSetu-V2-Creator.md) · [Billing](FrameSetu-V2-Billing.md) · [Enquiries](FrameSetu-V2-Enquiries.md) · [Operations](FrameSetu-V2-Operations.md)

This document resolves conflicts across the seven design steps. The linked documents define the individual records. The rules below govern cross-module access and integrity. This is a logical database specification. Physical migrations, vendor activation, live tests and release approval are separate work.

## 1. Confirmed scope

One creator account owns one business. Three active categories and 30 services, including Makeup Training. Raigad first, with Mumbai and other areas evaluated through verified demand and coverage. Salon Services is Coming Soon. One free month on first eligible publication, then ₹999/month excluding taxes, with permitted fees disclosed before payment. Manual Razorpay renewal, at most one future paid month. No customer payment processing.

All services display a price range. Two independent reviewers approve a founder's listing. One guest enquiry can reach up to three businesses. Optional follow-ups on days 2, 7 and 15. Customer-confirmed booking and completion are prerequisites for verified reviews. Recovery targets are at most 15 minutes of database changes lost and four hours to restore core service.

## 2. Customer access after changes

Use one server-side decision for each sensitive read, write, export, notification and media request. A business ID tells us which business owns the record. It does not identify which person may see the customer's information.

| Situation | Public listing and new leads | Existing private enquiries |
|---|---|---|
| Approved, verified, active and paid or in trial | Eligible services visible | Current authorised owner sees only assigned, consented fields |
| Subscription expired or creator paused listing | Hidden, no new leads | Same authorised owner may service existing leads within consent and retention limits |
| Ordinary edit pending | Last approved eligible version remains live | Existing access unchanged |
| Account locked or suspected takeover | Block public contact and new leads pending review | Revoke sessions and block sensitive access |
| Business suspended or verification revoked | Hide listing, block new leads and checkout | Block owner access to customer data. Retain a limited appeal and support route. |
| Ownership transfer | Hold publication until new owner, contact permissions and profile are reverified | Former owner loses access. New owner sees only safe aggregate counts until the guest grants access for that assignment. |
| Consent withdrawn or expired | Other eligible services unaffected | Hide contact, identifying details, notes, quote content and attachments for the affected recipient. Stop pending contact jobs. |

**Ownership handover.** Store the original membership on each assignment. Create a separate access grant referencing the recipient, business, current owner membership, consent receipt, permitted fields, purpose and validity. Never rewrite the original recipient or historical actor. Use a new grant for each accepted handover. The guest sees the proposed new owner and fields before agreeing. No response means no access. A new grant does not create another lead or consume a fourth slot.

While transfer is pending, restricted support may assist with existing commitments. Disclose only what the current case requires. No bulk handover, unrestricted exports or forwarding private notes. Reject a handover when the business was closed, consent withdrawn or the case is outside retention. Revoke old grants and sessions, block pending notifications and invalidate contact actions in the transfer transaction. Recheck access at delivery because queued work can become stale.

**Sensitive data.** Keep names, phones and other identifiers in a restricted contact store. Free text can contain personal data. Apply the same access checks to notes, quotes, attachments, reports and search indexes. Keep public projections separate. A creator's history view after withdrawal contains only non-identifying operational facts where lawful. Never use customer details from a snapshot to bypass a current restriction.

## 3. OTP, account recovery and staff access

**Proposed launch defaults.** Use five-minute OTP validity, at most five verification attempts per challenge, a 60-second resend interval, and a starting cap of five sends per phone per hour. Apply additional limits per session, network and purpose, using a shared store across instances. Tune using actual delivery metrics. Do not let an attacker permanently lock an account by requesting codes. Use generic responses and escalating bot checks. Never log OTPs, recovery tokens, raw session credentials or full phone numbers.

Verify the provider's stable issuer and subject, the purpose and session, then consume a single-use challenge. A new challenge supersedes the old one. If the chosen provider cannot enforce the configured lifetime and attempt limits, reject that configuration. An application challenge limit alone cannot secure a separately usable provider token. Bind verification to a submission or request. A guest OTP cannot create a creator or staff role. Keep guest authentication separate from the creator identity directory.

- **Creator login** — verify mobile at registration. Enrol a passkey or authenticator as an independent factor before publication. On a new or unrecognised device require the existing second factor before revealing customer details. Require fresh step-up verification for phone changes, ownership transfer, sensitive exports and recovery settings. A phone number alone cannot authorise a change of owner.
- **Guest recovery** — reference plus fresh OTP to the current authorised request contact. A forwarded link alone shows no private data. Limit sessions to one request. Reverify sensitive confirmations when the session is stale. For a lost phone, require an independent previously verified recovery channel or independently reviewed evidence. If proof is insufficient, deny access and offer a privacy-safe support route.
- **Customer login** — mobile OTP and explicit account creation. A new or unrecognised device must prove an existing independent factor or receive approval from a previously verified device before seeing private history. OTP alone cannot replace recovery methods, enrol a new trusted device on an existing account or claim prior guest requests. See [customer login and recovery](FrameSetu-V2-Customer.md).
- **Phone change** — verify the existing factor and new number. Notify the old channel, revoke existing sessions, invalidate old sharing permissions, and require fresh permission before publishing the new contact. For lost-factor cases, use a documented recovery case, two independent authorised reviewers, a proposed 24-hour hold and alerts to prior channels. No single staff member can approve their own recovery.
- **Staff** — invitation only, named accounts, mandatory MFA with phishing-resistant passkeys preferred, separate staff sessions and fresh authentication for grants, sensitive exports and financial changes. No public admin sign-up. Support does not impersonate users. Temporary support access requires a case, purpose, expiry and audit record.
- **Sessions** — opaque, server-checked, scoped cookies with Secure, HttpOnly and SameSite protections. Validate origin and CSRF on state changes. Rotate sessions on login, step-up and role changes. Check current account, membership, grant and access version on every protected action. Revoke provider sessions and local sessions together. A stale provider token cannot restore a removed role.

### Creator access on a new device

1. Verify the creator's registered phone. Check a server-issued device credential bound to that account and its security version. A missing, expired, revoked or mismatched credential means the device is unrecognised. Do not infer trust from an IP address, browser fingerprint or claimed device name.
2. Until the creator proves the existing second factor, allow only the verification prompt, recovery route and logout. An initial applicant with no enrolled factor may complete a private draft and enrol a factor before first publication. An existing creator cannot use first-time enrolment to replace a lost factor.
3. Require a passkey or authenticator code independent of the SMS login. A second SMS does not qualify. Block customer names, phone numbers, notes, messages, quotes, booking data, exports, notifications containing private information and account changes across all routes, including direct API calls.
4. On success, rotate the session and record the authentication time and strength. Offer an explicit remember-device option for private devices only. Issue a revocable, expiring credential stored as a digest on the server and a protected cookie on the device. A recognised device never replaces the phone login or the fresh check for a sensitive action.
5. Show recognised devices and allow individual revocation or sign-out everywhere. Revoke device trust and sessions after recovery, phone or factor changes, suspected compromise, account lock or ownership transfer. Notify the creator of new-device access using an existing verified channel. Do not include customer details.

## 4. Publication and media protection

Publication requires an enabled business, current verification, approved revision, valid entitlement, eligible service, approved work and live permissions. Apply this rule to search, direct URLs, contact buttons, comparison, sitemaps, area alerts and new enquiries. Evaluate time boundaries on reads. A background job can refresh indexes but cannot determine eligibility alone.

For an initial publication, verify every condition except entitlement, then grant the one-time trial and publish in the same transaction. Never require a prior trial to qualify for its own creation. Subsequent publication requires an existing valid period. Expiry does not reset the trial.

Use private object storage for originals, evidence and derivatives. Do not expose permanent origin URLs. Route public media through a controlled delivery path that checks current eligibility before serving cached bytes. If a CDN cannot enforce revocation before cache hits, use an application media gateway for revocable assets. Expiring URLs limit exposure but cannot alone guarantee immediate revocation.

On removal, block fresh delivery first, queue cache invalidation, remove all references and verify old URLs. Existing downloads and third-party copies cannot be recalled. Keep private pages and personalised responses out of shared caches. Configure content security policy, restricted embed origins, HTTPS, no open redirects and strict origin checks. Never fetch arbitrary creator-supplied URLs from a privileged network.

## 5. Logical database structure

Use UUID primary keys, UTC timestamps, local event dates, integer paise, explicit status transitions and versioned immutable snapshots. Keep one PostgreSQL database. Separate application schemas or equivalent role grants for identity, catalogue, creator, billing, enquiries and operations. Use a dedicated restricted contact store shared through purpose-specific references. No second public copy of identifying fields.

| Module | Authoritative records and enforced relationships |
|---|---|
| Identity | accounts, auth_identities, verified_contacts, businesses, business_memberships, staff_role_grants. One active owner per business and one actively owned business per account. Preserve old membership IDs. |
| Catalogue | categories, services, tags, service_tags, labels, search terms and targets, places, aliases, markets and market_places. A service belongs to one category. Reject incompatible tag pairs and cyclic place changes. |
| Creator | profiles, profile_revisions, profile_bases, offers, offer_tags, offer_areas, packages, package_services, projects, project_offers, project_styles, assets and rights. One current approved revision pointer, one open draft or review, one offer per service per revision. Require ordered positive price bounds and a unit. |
| Verification | business_verifications, review_cases, review_checks, decisions, publication_blocks and publication_events. One stable verified business identity, no self-approval and two distinct eligible founder reviewers. Check rights and ownership again at publication. |
| Billing | plan_versions, billing_accounts, trial_grants, renewal_orders, payment_attempts, entitlement_periods, refunds, disputes, billing_documents and gateway_events. One trial per verified identity. One paid allocation per order and captured payment. Reject overlapping effective coverage. |
| Customer accounts | customer_accounts, customer_identities, customer_sessions, customer_devices, customer_recovery_methods, customer_saved_profiles and customer_preferences. Separate identity and session scope from creator and staff accounts. |
| Enquiries | guest_contacts, guest_sessions, access_tokens, enquiries, customer_enquiry_links, enquiry_contact_access, enquiry_recipients, recipient_services, consent_receipts, consent_events, notes, quotes, quote_versions, quote_items, bookings, booking_versions and booking_responses. Enforce unique recipient and slot 1–3 per request. No replacement by deleting a slot. |
| Expansion | area_requests, pending_localities, area_alerts, expansion_cases, coverage_invitations and area_events. Independent purpose and consent. No automatic conversion to a lead. |
| Operations | notification_preferences, template_versions, notification_jobs, delivery_attempts, moderation_cases, appeals, completion_responses, reviews, review_revisions, report_snapshots, export_jobs, privacy_requests, retention_rules, legal_holds and recovery_runs. One eligible review per booking. One follow-up per request and interval. |

### Additions from the security review

| Record | Minimum fields and constraints |
|---|---|
| account_sessions | Account, active context, membership or staff grant, digest, access version, issued, expiry and revocation. Unique session digest. |
| creator_devices | Account, credential digest, security version, verification time, last use, expiry and revocation. Unique digest. No raw device token or fingerprint. |
| access_events (existing) | Staff identity, effective role, action, target, authorisation outcome and correlation ID. Extend the existing log without duplicating customer content. |
| production_access_audit | External workforce identity, incident reference, approved scope, independent approver, issued and expiry times, revocation and audit reference. Infrastructure identity and credentials remain outside the application database. |
| verification_challenges | Purpose, target digest, provider reference, session binding, expiry, attempts, consumed or revoked time. No raw OTP. One active challenge per target and purpose. |
| recovery_cases, recovery_decisions | Subject, reason, protected evidence reference, hold deadline, state, reviewer, decision and time. Distinct eligible reviewers for lost-factor recovery. |
| recipient_access_grants | Recipient, business, owner membership, consent receipt, allowed fields, purpose, granted, expiry and revoked time. At most one current grant per assignment. Composite references enforce same business and recipient. |
| support_access_grants | Case, named staff member, scope, reason, expiry, approver, revoked time. No permanent unrestricted customer access. |
| security_events | Actor, action, target, timestamp, result and request ID. No secrets or customer content. Append-only application access. |
| recovery journal | Independently protected record of revocations, blocks, deletion decisions and delivery references. Store minimal identifiers, authenticated sequence and reconciliation status. Protect separately from routine snapshots. |

### Cross-module constraints

- Use composite foreign keys to prevent a package, project or asset from borrowing another business's revision. For offers, bind the revision to the business. For quotes and bookings, bind the assignment to the business. A booking's quote version must belong to the same assignment.
- Bind every customer response to the correct request and booking version. A review needs the verified requester, confirmed current booking and confirmed completion. Recheck these conditions when publishing and when rendering ratings.
- A customer account may access an enquiry only through its active, explicitly authorised link. Enforce one active link per request. Preserve historical claim ownership. Never authorise by phone lookup, public reference, stale guest token or an account session alone. Check the current contact grant on guest recovery.
- Keep historical price and service terms immutable. Keep contact references revocable. Do not copy raw contact details into snapshots, jobs, exports or analytics.
- For contested corrections, withdrawal and payment actions, use an append-only event plus a current state projection. Preserve actor and reason. Restrict direct updates to trusted operations.
- Use database constraints for uniqueness, foreign keys, non-null required values and ordered bounds. Use transactional checks for rules involving several records, including reviewer independence, refund balances, consent validity and the one-future-month limit. A row check alone cannot enforce these cross-record rules.
- Use PostgreSQL range exclusion with btree_gist for non-overlapping effective periods, subject to host support. Use partial unique indexes for active membership, open checkout and open review states. Do not use a moving clock in index predicates.

### Index and transaction plan

Index referencing foreign keys used in joins. Prioritise business and revision, service and area, tag and offer, assignment and business, request and slot, job state and scheduled time, provider identifiers, payment history, effective grants and review queues. Use keyed contact digests for lookup. Avoid indexes on plaintext sensitive fields. Validate search plans with realistic data before adding further indexes.

Lock affected business rows in sorted ID order for multi-creator submission. Lock the current assignment before changing a quote, booking or grant. Lock billing records before allocating or refunding money. Keep external calls outside transactions. Recheck permissions and version at commit. Write the durable event and delivery job together. Use scoped idempotency keys and disallow reuse with changed input.

## 6. Access enforcement

The web application owns the business rules. Browser clients receive no database credentials or privileged provider keys. Use separate non-owner runtime roles for web, worker and read-only reporting. Keep migrations and emergency administration separate. Do not use a service role that bypasses row security for ordinary requests.

Apply row-level security to private business and guest records, alongside server-side permission and field checks. Set verified actor context locally within each transaction, including pooled connections. Default to denial without valid context. Restrict column access and raw exports. Test direct database access under the actual runtime roles. Table owners and bypass roles need explicit isolation. Policies cannot replace endpoint validation or protect credentials exposed to a client.

For state changes, validate input, ownership, current grant, purpose and target version. Protect staff actions with MFA and audit. Restrict outbound network access for workers, use a secret manager, rotate credentials and separate staging from production. Keep logs free of private content. Send critical alerts for failed payments, unusual OTP volume, stalled queues, backup failures, unexpected role grants and denied access spikes.

### Final login and permission matrix

Guest access and optional customer accounts coexist. Use separate session contexts for guests, customers, creators and staff. A person with several roles must authenticate for each context. A common phone number, email address, founder title or infrastructure identity grants no additional rights.

| Role | Login and permitted actions | Explicit boundaries |
|---|---|---|
| Public visitor | No login. Browse public profiles, shortlist, compare, open authorised contact links, report content and request area coverage. | No private enquiry, dashboard or staff access. |
| Verified guest | OTP for a specific request. View own recipient replies and quotes, confirm or dispute bookings, manage consent and submit an eligible review. | No access to other requests, internal notes or another guest's data. |
| Customer account | Optional OTP login. Manage own saved profiles, explicitly linked requests, quotes, booking responses, reviews and preferences. | No unlinked history, other customer records, creator inbox, staff access or automatic disclosure to creators. |
| Creator owner | Mobile OTP plus the new-device check. Manage one business, drafts, portfolio, packages, assigned leads, quotes, reported bookings and own renewals. | No self-approval, customer verification, staff grants or other business access. |
| Admin reviewer | Named invitation and MFA. Review assigned applications, verification, media, moderation and review cases. | No self-review, unrelated customer contacts, refunds or staff grants. Two independent reviewers for a founder's profile. |
| Admin support | Named invitation and MFA. Handle assigned recovery, withdrawal, delivery and dispute cases. Temporary, scoped access when necessary. | No impersonation, guest confirmations, unrestricted exports, profile approval or financial decisions. |
| Admin finance | Named invitation and MFA. Reconcile subscription payments, issue authorised refunds and manage billing records. | No service enquiry contents, creator approval or own refund approval. |
| Platform owner | Named staff account and MFA. Manage staff invitations, grants, catalogue, markets, aggregate reporting and operational oversight. | No automatic access to private customer records, infrastructure credentials or self-approval. No unilateral recovery or self-granted escalation. |
| Developer | Separate workforce login with MFA. Work in development and staging with synthetic data. Approved deployment pipeline for releases. | No built-in application admin role, customer data access, standing production credentials or shared accounts. |
| Service identities | Scoped runtime credentials for web, background jobs, reporting and deployment. Each service has its own identity. | No human sign-in, shared administrator key or permission to add staff roles. |

Staff permissions are explicit grants, not inherited from the word “admin”. Staff with multiple duties activate one role at a time. Check conflicts against the underlying person and business, even across separate accounts. A platform owner who also operates a creator profile cannot participate in either founder approval. Separate support and finance approvals from the requester. Use an independently approved bootstrap for the first platform owner and log all role changes.

**Session isolation.** Use distinct host-only Secure, HttpOnly, SameSite cookies for guest, customer, creator and staff contexts. Prefer a dedicated staff origin and host-only cookies without a parent-domain scope. Use separate cookie names, session audiences and server-side checks. A route must accept only its expected context. Reject cross-role tokens and missing or ambiguous context. Validate request origin and CSRF for state changes. Check current ownership, grant, account state and permission on every action, including API, export and media requests. Revoke affected sessions immediately on role changes. A login screen or hidden menu is never the access control.

### Developer and production access

- Use named workforce identities, MFA and short-lived infrastructure credentials. Keep developer access outside customer, creator and staff sign-in. No shared production accounts, long-lived personal keys, unrestricted database consoles or copies of production data in staging.
- Use a reviewed deployment pipeline with a separate workload identity. Restrict migration privileges to the release job. Protect production secrets, backups, logs and deployment settings from routine developer access. Use redacted operational telemetry for diagnosis.
- For a production incident, record the ticket, reason, affected system, exact permissions and expiry. Require an independent authorised approver before granting temporary access. Default to read-only and redacted data. Any exceptional access to identifiable records requires a separate case-specific approval and audit. Never grant application admin access by default.
- Enforce expiry at the infrastructure provider and terminate active access when the task ends. Record grant, use, revocation and outcome in an independent audit trail. Prohibit self-approval, privilege delegation and exporting customer records to personal devices. Review emergency access after each use.

## 7. Proposed integration baseline

These are recommendations for a production setup, not claims that accounts are active. Verify vendor availability, data region, plan limits, support and costs before procurement.

| Need | Recommended route | Required proof |
|---|---|---|
| Web and background work | Managed Next.js hosting and on-demand functions from the same TypeScript repository. See the [cost plan](FrameSetu-V2-Cost-Plan.md). | HTTPS, restricted network, separate secrets, worker health, rollback and private data isolation |
| PostgreSQL | India-based database and recovery copies required. Confirmed private RDS PostgreSQL db.t4g.micro in Mumbai, with db.t4g.small as the upgrade option and 30-day automated backups. | Runtime RLS tests, btree_gist, backup retention, region and witnessed restore |
| Creator identity | Server-owned sessions with confirmed MSG91 OTP, SimpleWebAuthn passkeys and authenticator codes. Use separate staff MFA and guest verification. See the [integration plan](FrameSetu-V2-Integrations.md). | Verify configured OTP lifetime, challenge limits, session revocation, recovery factor support and isolation. Reject an incompatible configuration. |
| SMS | MSG91 confirmed for mobile login. Use the SendOTP and Verify OTP APIs, with approved sender and templates. | Entity registration, headers, templates, approved consent route, delivery receipts and real OTP tests. Verify purpose isolation and provider limits. |
| Media | Private S3 storage in India, controlled delivery via application gateway and a CDN only where access checks survive caching. | Origin inaccessible directly, upload quarantine, metadata stripping, withdrawal and restore tests. |
| Billing | Razorpay Standard Checkout with one-time Orders, live capture and signed events. | Merchant approval, exact tax/fee calculation, live payment, source refund and reconciliation. |
| Monitoring | Structured redacted logs, uptime checks, alerting, independent recovery evidence and on-call escalation. | Verified alert delivery, approved retention, restore drill and named incident responders. |

Do not couple the database model to vendor IDs. Store external references alongside canonical internal IDs. Keep private media backups independent of database recovery. Confirm actual service region and subprocessor arrangements rather than assuming all global services stay in India.

## 8. Booking and review boundaries

Explain on the profile that direct calls and WhatsApp are outside tracking. Offer a clear “Track this enquiry” action for a customer who already contacted a creator. Require OTP and consent before creating the assignment. Do not infer a booking from a click, a message, a quote selection or a creator report. Only a verified guest can confirm the booking and completion for a review. Confirming the amount remains separate. Keep direct contact counts distinct from verified conversions.

A guest who does not respond remains pending. A verified completion does not establish that money changed hands. Customer-confirmed booking value and creator subscription collections remain separate in every export.

## 9. Required release evidence

| Test | Passing result |
|---|---|
| Transfer and suspension | Old sessions fail immediately. New owner sees no private historical lead without fresh customer permission. Suspended owner cannot read data through an old export or link. |
| OTP and recovery | Expired, reused or wrong-purpose codes fail. Lost-phone recovery cannot be completed by one reviewer. A new number cannot silently inherit old leads. |
| New creator device | OTP alone cannot reveal private data, including through APIs, exports, cached pages or notifications. Existing second factor unlocks the session. A revoked device must verify again. |
| Role isolation | The same person using guest, customer, creator and staff sessions cannot reuse one role's credentials in another context. A founder cannot approve their own profile. A support case expires and its access stops. |
| Customer accounts | A phone match cannot import history. New devices cannot view private history using OTP alone. Verify concurrent claim handling, withdrawal, account closure and old-number revocation. |
| Developer access | Routine accounts cannot read production customer records or create staff roles. Incident access requires independent approval, expires automatically and leaves an audit record. Expired credentials and active sessions fail. |
| Guest isolation | A forwarded link, guessed reference or another guest's session reveals nothing. The fourth recipient is rejected. Revoked consent stops pending sends. |
| Publication | Unapproved, expired and suspended listings disappear from discovery and new enquiries. A withdrawn photo cannot be fetched from an old URL or restored snapshot. |
| Billing | Duplicate callbacks and concurrent checkout requests allocate one period. Late capture, refund, dispute and month-end handling reconcile with the provider. |
| Reviews and reporting | A creator cannot verify their own work. A booking without confirmed completion cannot produce a review. Totals match independent records. |
| Recovery | Complete a timed isolated restore. Reconcile withdrawals, access changes, media, payments and delivery history before reopening. Meet the 15-minute and four-hour targets. |
| Operations | Verify real SMS, live checkout, monitoring alerts, incident contacts, backup protection, support workflow, privacy and tax sign-off and rollback. |

Check the production website on real Android and iOS devices. Test accessibility, Marathi rendering, mobile uploads, slow networks, permission changes and failed deliveries. Run an independent security review before public release. Resolve critical findings and repeat the affected checks.

**Review status.** The logical structure and cross-module rules are specified. Provider suitability, account activation, recovery drills, legal and tax review and actual access tests remain unverified. The production pilot requires these checks. The launch date must follow readiness.

### Technical references

[OWASP multifactor authentication](https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html) · [Session management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) · [Authorisation](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) · [AWS temporary credentials and IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html)

[PostgreSQL row security](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) · [Constraints](https://www.postgresql.org/docs/current/ddl-constraints.html) · [Range exclusions](https://www.postgresql.org/docs/current/rangetypes.html)

[Supabase phone login](https://supabase.com/docs/guides/auth/phone-login) · [SMS hook](https://supabase.com/docs/guides/auth/auth-hooks/send-sms-hook) · [Regions](https://supabase.com/docs/guides/platform/regions) · [Backups](https://supabase.com/docs/guides/platform/backups)

[TRAI sender guidance](https://www.trai.gov.in/advice-to-senders) · [MSG91 DLT setup](https://msg91.com/en/help/dlt-registration-in-india/step-by-step-guide-to-implement-dlt-in-sms) · [CloudFront signed URLs](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-signed-urls.html) · [S3 origin protection](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-s3.html)
