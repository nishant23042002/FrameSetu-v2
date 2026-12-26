# FrameSetu-V2 | PostgreSQL design · Step 6 of 7

**Notifications, moderation, verified reviews, reporting, retention and recovery · Proposed for sign-off**

[End-to-end flow](FrameSetu-V2-Flow.png) · [Guest enquiries](FrameSetu-V2-Enquiries.md) · [Creator approval](FrameSetu-V2-Creator.md) · [Billing](FrameSetu-V2-Billing.md)

Confirmed rules include three creators maximum per enquiry, consented follow-ups on days 2, 7 and 15, manual creator approval, two independent reviewers for founders, and ₹999/month excluding taxes after one free month.

## 1. Notifications

The dashboard or private guest page is the system of record. A failed notification never erases a lead, approval decision, receipt or booking. Use in-app notices for creators and staff. Use verified SMS for OTP and approved service notifications. Enable WhatsApp only when the business account, templates and permission for that purpose are ready. Do not silently switch channels.

| Trigger | Recipient and action | Stop or suppress |
|---|---|---|
| OTP | Verified destination, purpose-bound code, provider expiry and attempt limits | No marketing or customer details. Do not log the code. |
| Enquiry submitted | Guest receipt, each chosen creator gets its own lead, staff get a queue alert | One notice per assignment. Never disclose other recipients. |
| Quote sent or revised | Guest opens the private request to see the latest version | Replace unsent stale alerts. No quoted amounts in message previews. |
| Booking reported or corrected | Guest checks the current booking and amount separately | Suppress stale versions. No confirmation through a link preview. |
| Days 2, 7 and 15 | One optional reminder per request per interval, covering unresolved assignments | Stop on opt-out or when all assignments close or are verified. Skip withdrawn recipients. |
| Creator review | Creator gets approval, rejection or corrections with a dashboard link | Keep evidence and detailed reasons inside the dashboard. |
| Trial and renewal | Creator gets expiry reminders at 7 days, 1 day and expiry, plus payment and refund outcomes | Stop expiry reminders when a future period is paid. Never send a payment link with a pre-authorised action. |
| New local coverage | One alert to the verified guest who requested it | Recheck permission, location and active service. Stop after delivery, withdrawal or expiry. |
| Completed work | Eligible guest gets one review invitation | No repeated requests, no incentive and no request for a positive rating. |

Schedule customer follow-ups on local calendar days in Asia/Kolkata at a proposed 10:00 IST, subject to the permitted delivery window. Avoid duplicate transactional and reminder messages. Never send a backlog of missed reminders after an outage. Use separate recorded purposes for service messaging, reminders, review invitations, area alerts and marketing. Keep marketing disabled unless separately authorised.

**Delivery design.** Write the business event and notification job in the same transaction. A worker claims the job with a lease, checks consent and current state, renders an approved template and sends. Store a unique key per event, recipient, purpose and interval. Retry temporary errors with bounded backoff. Reconcile unknown delivery before retrying. Signed callbacks update delivery status without replaying the business event. Log provider references, not raw contact data or private message text. Staff can inspect failed jobs, never override a withdrawal.

**Launch dependency.** Confirm the SMS sender's principal entity registration, headers, templates, consent requirements and provider routing for each message type. Test delivery to real devices. Keep transactional notifications separate from optional outreach. See [TRAI sender guidance](https://www.trai.gov.in/advice-to-senders).

## 2. Moderation and appeals

Provide Report on profiles, individual assets and reviews. Support impersonation, misleading pricing, misuse of images, privacy, spam, abuse, safety concerns and other reasons. Accept a report without a customer account. Rate-limit abuse. Collect only the target, reason, optional explanation and optional contact for follow-up. Give a reference. Keep the reporter's identity confidential.

| Severity | Proposed action |
|---|---|
| Urgent safety, exposed private data or credible rights complaint | Restrict the affected content immediately pending review. Escalate to the named duty contact. Preserve limited private evidence. |
| Suspected fraud or impersonation | Freeze affected publication or contact actions pending verification. Review linked accounts and active leads. |
| Ordinary quality, pricing or review complaint | Queue for review. A single report does not automatically suspend a business. |

Scope the action to the smallest affected item. A profile-wide suspension needs a recorded reason. Hide withdrawn media across all revisions, thumbnails, previews, search and promotional placements. Recompute eligibility for dependent services and packages. Do not erase past bookings or payment history.

**Case lifecycle** — received → triaged → investigating → action taken or dismissed → appeal → resolved. Record decision, actor, reason, evidence pointer, effective time and scope. Notify affected parties with a safe explanation and appeal route. A different reviewer decides an appeal. No self-review. A reinstatement checks current permissions, approval, verification and subscription again. Never reinstate a withdrawn asset from a backup.

Proposed support targets are immediate escalation for urgent reports, triage within one business day for routine reports and an appeal decision within five business days. Confirm the duty rota and escalation contacts before promising these times publicly.

## 3. Verified reviews

**Confirmed rule.** Require a tracked booking, customer confirmation of the booking, and customer confirmation that the work was completed. The creator's completed status triggers an invitation after the event. It does not prove completion. Let the customer report completion independently if the creator has not updated it. Confirming the amount is optional. Cancelled, disputed or unverified work cannot produce a public verified review.

1. Send a private invitation to the verified requester. Require a matching guest session, linked customer account or fresh request verification. The invitation expires after a proposed 30 days. Allow a support-assisted reissue after re-verification.
2. Collect one rating from 1 to 5, optional review text, an optional public display name and separate publication consent. Default to an anonymous display label. Never show the phone, full event address, price or private booking details.
3. Allow one review per eligible booking. A combined package receives one review. Multiple separately booked businesses at one event can each receive one.
4. Hold for manual moderation. Check authenticity, relevance, privacy, abuse and conflicts. A negative review is not grounds for rejection. An admin cannot rewrite customer text. Ask the customer for corrections. Record the reason for withholding or removing a review.
5. Publish with “Verified booking” and the service category. Show an average and count from published eligible ratings only. Show no stars when there are no eligible reviews. A creator may submit a moderated public reply without disclosing private details.
6. Customer edits create a new revision for review. Withdrawal hides the review and recomputes the rating immediately. An eligibility dispute temporarily removes the review from public totals until resolved. No review from a direct contact click alone.

## 4. Admin reporting

Use the same definitions across dashboards, CSV exports and staff reports. Store UTC timestamps. Filter using Asia/Kolkata calendar boundaries with an inclusive start and exclusive end. Show the selected date basis and last refresh. Use distinct IDs rather than joining all quote versions into a single count.

| Report | Definition |
|---|---|
| Demand | Unique requests, recipient leads, area interest and verified area requests. Separate anonymous signals and supported locations. |
| Supply | Approved, visible, paused, suspended and expired businesses by area and service. Deduplicate businesses in totals. |
| Response | Time to first recorded creator response from assignment creation. Show median, response rate and unanswered count. A click is not a response. |
| Conversion | Distinct assignments with a sent quote, reported booking, verified booking or completion. State the denominator and cohort window. |
| Booking value | Reported value and customer-confirmed value separately. Count one current version per booking. Exclude cancellations from active totals. Show disputed and unknown amounts separately. |
| Revenue | Creator subscription collections, taxes, customer fees, refunds, processing costs and net settlements in separate columns. Booking totals never count as FrameSetu revenue. |
| Retention | Trial starts, eligible trial endings, first paid renewals, expiries and reactivations. Count early renewals once. |
| Quality | Review volume, rating distribution, moderation cases, appeals, notification failures and time to resolution. |

Report filters include date range, market, town, service, category, creator and status. Attribute combined bookings to their primary service. Use historical snapshots for booking reports and current coverage for live supply. Show monthly and yearly views. A business with several services can appear in several filtered groups but only once in the all-business total.

**Example.** One wedding request reaches three creators. Two report bookings of ₹30,000 and ₹8,000. Both are confirmed, but only ₹30,000 is verified by the customer. Report one request, three leads, two verified bookings, ₹38,000 reported booking value, ₹30,000 verified value and one unconfirmed amount. Subscription revenue is independent.

Restrict exports to approved roles. Default to aggregate or pseudonymous data. Require a reason for sensitive access. Keep private notes, contact details and evidence out of standard exports. Escape spreadsheet formulas, expire download links, log access and remove generated files. Creators see only their own results.

## 5. Retention and deletion

The following are proposed operating limits. Confirm the applicable legal basis, effective dates, category-specific duties and tax retention with Indian counsel and the accountant. Separate access removal from secure retention for a defined legal purpose. Apply the same policy to subprocessors and exports.

| Data | Proposed operating rule |
|---|---|
| OTP and guest access | No raw OTP or session credentials in application logs. Expire sessions and tokens per Step 5. Revoke immediately on withdrawal or compromise. |
| Area requests | End notification eligibility after 90 days, withdrawal or delivery. Remove operational contact data when no longer needed. Keep anonymous aggregates. |
| Drafts and abandoned uploads | Warn before deleting inactive drafts after 90 days. Remove unattached uploads after seven days. Preserve active review cases separately. |
| Enquiries and bookings | Hide customer contact from daily operations after closure and the support window. Proposed support window is 90 days after closure or event, whichever is later. Preserve minimal anonymised reporting totals. |
| Reviews and portfolio | Keep while permission and eligibility remain valid. Remove public access immediately on withdrawal. Purge derivatives, originals and evidence according to purpose and lawful holds. |
| Security and processing records | Maintain a restricted security archive with a proposed one-year baseline, preserving applicable ICT logs in India. Keep required processing records separately under the applicable legal schedule. |
| Financial documents | Apply the statutory period for the entity and document. For applicable GST records, use 72 months from the annual return due date, with longer retention where required for proceedings. |
| Backups | Proposed 30-day encrypted recovery window. Track deletion and withdrawal independently so restoring a backup cannot reverse them. |

Do not treat the support window as permission to erase legally required archives. CERT-In directions specify 180 days for applicable ICT logs and a six-hour deadline for reporting specified incidents. The DPDP Rules 2025 use phased commencement. Rule 8(3) provides a one-year retention requirement for the specified purposes when applicable. Map affected records before launch and review changes before commencement. [CERT-In directions](https://www.cert-in.org.in/PDF/CERT-In_Directions_70B_28.04.2022.pdf) · [CERT-In FAQ](https://www.cert-in.org.in/PDF/FAQs_on_CyberSecurityDirections_May2022.pdf) · [DPDP Rules 2025](https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf#page=27) · [CGST Act section 36](https://cbic-gst.gov.in/hindi/CGST-bill-e.html)

Accept access, correction, withdrawal and deletion requests from verified guests and creators. Verify the requester and scope. Revoke unnecessary access, stop pending sends, remove public content, notify processors and record completion. Keep only the minimum required evidence. A legal hold needs a reason, owner, review date and release decision. Avoid hashing a phone and calling it anonymous. Retain anonymous totals only where individuals cannot be identified.

## 6. Recovery and incident handling

**Confirmed recovery targets** — lose at most 15 minutes of database changes and restore core service within four hours. These are engineering targets pending provider selection and a timed drill. Preserve payment and withdrawal evidence independently so it can be reconciled even after a database rollback.

- Use encrypted PostgreSQL backups and continuous transaction-log archiving for point-in-time recovery. Protect private storage, object versions, keys and configuration separately. Use an independent recovery account and restrict production access.
- Keep a protected recovery journal for withdrawals, suspensions, deletion requests and notification delivery references. Reconcile with authoritative providers. Do not rely on a database backup alone for recent consent changes.
- Restore into an isolated environment with outbound messaging and payment jobs disabled. Verify database integrity, owner access, search eligibility, private media permissions, billing and job state.
- Replay verified withdrawals and deletion decisions before reopening public access. If a gap cannot be resolved, keep affected content and jobs blocked. Reconcile gateway captures and refunds against the live provider. Suppress previously sent notifications and revoke potentially stale sessions.
- Restore read access first, then controlled writes, then background jobs. Record the actual recovery point and time. Run a restore drill before launch and quarterly thereafter. Repeat after major storage changes.
- Assign a duty contact and alternate. Detect, contain, preserve evidence, assess impact, notify required parties and document recovery. Escalate reportable incidents immediately. Do not wait for complete investigation before a required initial report.

[PostgreSQL point-in-time recovery](https://www.postgresql.org/docs/current/continuous-archiving.html)

## 7. PostgreSQL records

Use existing enquiry, billing, consent, profile and audit tables as the authoritative sources. Add the following logical records or extend existing ones. No duplicate source of truth for booking or payment status.

| Records | Key rules |
|---|---|
| notification_preferences, template_versions | Recipient, purpose, channel, consent reference, approval state, locale and version. Keep voluntary and essential purposes distinct. |
| notification_jobs, delivery_attempts | Event, recipient, schedule, state, lease, deduplication key, attempt, provider reference and outcome. Unique request/interval for reminders. |
| moderation_cases, case_events, appeals | Typed target, reporter reference, severity, assigned reviewer, reason, decision and independent appeal. Preserve append-only history. |
| completion_responses, reviews, review_revisions | Verified guest, booking version, completion outcome, rating, publication consent, moderation and visibility. One review per booking, rating 1–5. |
| report_snapshots, export_jobs | Date basis, filters, metric definition version, role, scope, expiry and access history. Rebuild aggregates from source records. |
| retention_rules, privacy_requests, legal_holds | Purpose, source, policy version, retention trigger, effective deadline, actor and decision. Avoid unnecessary copies of personal data. |
| recovery_runs, incident_cases | Recovery point, restore time, responsible staff, missing events, reconciliations, notification obligations and outcome. |

Use a restricted runtime role and separate staff permissions. Ensure review ownership matches the verified booking and business. Store private evidence outside public payloads. Index due jobs, moderation queues, current review eligibility and retention deadlines. Use versioned reporting definitions and reproducible checks.

## 8. Sign-off and release checks

- Send one reminder per interval even with three recipients. Test withdrawal immediately before delivery, a provider timeout and a repeated delivery event.
- Test a negative review, duplicate review, cancelled booking, disputed completion, customer withdrawal and attempted founder self-review.
- Verify that a withdrawn photo disappears from profile, gallery, search and cache. Restore a backup and prove that the photo remains hidden.
- Reconcile reporting totals for a multi-creator request, revised quotes, two bookings, one verified amount, a cancellation and a subscription refund.
- Measure recovery time and missing data from a timed drill. Verify no duplicate notifications, payments or trial grants on restoration.

**Confirmed** — customer-confirmed completed work for verified reviews, one review per booking, independent appeals, separate statutory retention, and recovery targets of 15 minutes of data loss and four hours to restore core service.

Continue to [Step 7 — Database and security review](FrameSetu-V2-Security.md). No executable schema or production changes are included.
