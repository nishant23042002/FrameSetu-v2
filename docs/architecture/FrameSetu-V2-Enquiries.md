# FrameSetu-V2 | PostgreSQL design · Step 5 of 7

**Guest access, enquiries, quotes, booking verification and consent · Three-creator limit and reminder schedule confirmed**

[Production pilot](FrameSetu-V2-Architecture.md) · [Creator profiles](FrameSetu-V2-Creator.md) · [Area requests](FrameSetu-V2-Area-Requests.md) · [Subscription rules](FrameSetu-V2-Billing.md)

## 1. Customer journey

Customers browse, shortlist and compare up to three public profiles without signing in. Store only public profile IDs locally. Recheck availability and publication before using them. No customer account is required. [Optional customer login](FrameSetu-V2-Customer.md) adds saved creators and a private dashboard for linked requests.

| Action | Result |
|---|---|
| Call or WhatsApp | Open an explicitly authorised business contact. Count an aggregate click. No tracked enquiry, customer data transfer by FrameSetu or assumed booking. |
| Get a Quote or Check Availability | Open the tracked enquiry form with creator and service selected. Both actions use the same workflow with different customer intent. |
| Request service in this area | Record demand separately. No lead or creator contact until the customer submits an enquiry. |
| Track enquiry | Use the verified guest session, reference and fresh OTP, or an authorised customer account link. |

Explain that calls and WhatsApp happen outside FrameSetu. Do not insert a customer's phone, event details or guest link into a public messaging URL. If a guest wants to track an existing conversation, they can send an enquiry and select “Already contacted this creator”. Only the creator can report a booking against their assignment.

## 2. One request, up to three creators

**Step A — Choose recipients.** Select one to three distinct businesses. Show each public name, service, price range and unit. Default to the same service for comparison. Allow different services for a shared event, such as photography, film and makeup. One business gets one assignment with a primary service and optional additional services from its own offers. A combined package stays with that business.

**Step B — Describe the work.** Ask for a common event or project summary, town, date or flexible timing, name and mobile. Use local dates and permit multiple event days. Allow an undecided date. Collect budget range, style and requirements only when relevant. Let the customer choose whether the budget is shared. Ask for a per-service budget when comparing different services. Avoid exact addresses, payment credentials and sensitive information.

For mehendi, ask about style, hands or feet, guest count, home service and travel. For art and handmade work, support a custom order with size, quantity, personalisation and delivery needs. For live wedding painting and rangoli, ask about the event, venue setup and dimensions. Keep the customer’s chosen service and the quoted price unit on each recipient’s brief.

Offer an optional event PIN code in full and quick enquiries. Use a six-digit Indian postal code string starting with 1–9. Validate the format on the client and server. Keep the town editable and required. Use a verified postal mapping as a hint only, since one PIN can cover several localities. Ask the customer to confirm any ambiguity. Include the PIN in the review and private receipt only when supplied. Keep it out of URLs, analytics and public pages. Share it only with consented recipients for travel and availability. Reuse the event location for a booking from that enquiry.

| Service | Extra questions |
|---|---|
| Photography | Occasion, days, hours, coverage, preferred style and album needs |
| Film | Duration, highlights, full film, reels, drone needs and delivery deadline |
| Beauty & Makeup | Occasion, people, looks, technique, home or studio and start time |
| Makeup Training | Level, course format, preferred schedule and studio or remote delivery |

A remote course needs no physical event location. Validate selected services, coverage, price snapshot and form version against approved offers. Explain changes before submission. Never imply that a calendar date has been reserved.

**Step C — Review sharing.** Show exactly what each recipient will see. Common details and recipient-specific answers are separated. Preview the name, verified phone and shared project details. Identify the businesses by name. Require affirmative sharing consent before sending. Keep optional reminders separate. Require a fresh submission-bound verification for guests. A recent verified customer session can satisfy the phone check when explicitly scoped to the submission. Preserve the form during retries.

**Step D — Submit.** Recheck all selected businesses, service eligibility, contact consent and offer versions in one transaction. If a recipient is unavailable, return the selection for correction. Never silently remove or substitute a recipient. Lock the relevant business records in a consistent order, create one request, one assignment per recipient, immutable snapshots, consent records, history and notification jobs. A retry with the same key and same payload returns the original receipt. Reject reuse with a changed payload.

Show a reference, the chosen creators and the next action. A saved assignment is visible in its creator dashboard even if notification delivery fails. An admin receives a new-request alert without raw contact details. Never count a failed delivery as a failed submission.

## 3. Guest access, customer links and recovery

A guest sees one request and its own assignments, quote versions and booking outcomes. A signed-in customer sees only linked requests. The public reference is a locator only. It never grants access. Link signed-in submissions atomically. Saving an earlier guest request requires explicit permission and fresh proof of both the request and the customer account.

- On successful OTP, issue an opaque, request-scoped session using a Secure, HttpOnly, SameSite cookie. Store only a digest server-side. Proposed limits are 30 minutes idle and 12 hours absolute. Rotate on authentication, revoke on logout, withdrawal or suspected compromise.
- Send a private tracking link with a random, short-lived token, stored as a digest. A link opens a neutral page. Require a current session for that request, an active account link or fresh OTP to the authorised request contact before showing details. Never make a GET request consume a token, confirm a booking or change status.
- Exchange the token only after an explicit action. Remove it from the address bar. Avoid third-party scripts, referrer leakage, URL logging, analytics and shared caches on private pages. Use no-store responses and exclude private routes from indexing.
- Recovery uses the reference and current authorised phone with fresh verification. Use generic error messages so guessing a reference reveals nothing. Limit attempts by phone, request and network. Bind each OTP to a specific purpose and session. Do not expose the stored phone through a recovery hint.
- A changed or lost number requires reviewed support recovery. Never switch access based on a screenshot or a creator's request. Revoke old sessions before a verified change. Notify affected recipients only with fresh sharing consent.

## 4. Consent and visibility

**Suggested sharing text** — “I agree to share my name, verified mobile number and the enquiry details shown above with [creator names] so they can respond about this request.”

| Actor | Can see | Restricted |
|---|---|---|
| Guest | Own submitted details, recipient names, public progress, quotes and booking confirmations | Private creator notes, internal risk flags and staff evidence |
| Customer account | Same customer-visible fields for explicitly linked requests, plus own saved profiles and preferences | Unlinked enquiries, creator or staff privileges and other customer records |
| Creator | Only own assignment and consented fields, own quote history, booking report and relevant customer response | Other recipients, rival prices, customer history and unrelated requests |
| Support | Case-specific access to resolve recovery, withdrawal, delivery or disputes | General marketing exports and unauthorised sharing |
| Admin reporting | Aggregates and authorised operational records | Raw customer contact by default |
| Finance | Creator subscription payments | Customer enquiry content |

Keep a versioned consent receipt for each recipient, field scope, purpose, channel and time. Separate service communication from optional reminders, area alerts and marketing. No pre-ticked marketing consent. Use only approved sender routes and templates. A customer can opt out of reminders without withdrawing an enquiry.

**Adding a creator.** Require a fresh customer action and recipient-specific consent. Cap a request at three distinct businesses across its lifetime. If the limit has been reached, start a new request with a new reference. An admin can suggest a replacement but cannot silently forward the original contact. A new owner of the same business needs a fresh grant for each old assignment. That grant does not consume a new recipient slot.

**Withdrawing.** Offer withdrawal for one recipient or the whole request. Stop new contact and reminders for the withdrawn scope, revoke access to shared contact fields and notify the creator to stop follow-up. Preserve necessary non-contact history under the retention policy. Explain that already copied details cannot be recalled. Withdrawing sharing does not cancel an agreed booking. Provide a separate cancellation route.

## 5. Creator workflow and quotes

The inbox shows service, event timing, town, received time and status. Creators can contact, decline, request clarification, note a meeting, send a quote or report an external booking. Keep internal notes separate from customer-visible messages. A contact click is not proof of contact. Count first recorded response separately from a verified customer reply.

| Record | Allowed states |
|---|---|
| Assignment | New, Contacted, In discussion, Quoted, Booked, Completed, Declined, Lost, Withdrawn, Cancelled |
| Quote | Draft, Sent, Superseded, Expired, Withdrawn, Selected |
| Booking | Reported, Completed or Cancelled with independent verification |
| Customer verification | Awaiting response, Confirmed, Disputed, Unable to verify |

Allow a direct booking report without a quote. Record meetings and negotiation as activities. No response is a follow-up reason, not automatic loss. A creator cannot delete assignments or rewrite history. Require a reason for closing or correcting a record. Track actor, timestamp, previous state and new state. Distinguish a customer's withdrawal from cancellation of a booked service.

**Quote fields.** Service and event dates, itemised inclusions, exclusions, quantity, unit, travel, extras, applicable taxes, total in INR, requested advance, delivery timeline, cancellation terms, expiry and creator message. Validate amounts and calculate totals server-side in paise. The requested advance cannot exceed the total. Explain amounts outside the displayed range. A quote is a proposal only. No payment is collected by FrameSetu.

When sent, freeze the quote version. A revision supersedes the prior version. Notify the customer of material changes and retain old versions. Expired or superseded quotes cannot be selected. A creator cannot edit a quote the customer is reviewing without a new version.

**Compare.** Show up to three current offers with total, unit, timing, inclusions, travel, advance and expiry. Compare like services and units side by side. Group distinct services separately and show missing details explicitly. Let customers mark a preferred quote or contact the creator. Selecting a quote records interest only. It does not reserve a date, trigger payment, close other leads or confirm a booking.

## 6. Booking verification

A creator reports the agreed booking against their assignment, with service, event date or range, booking confirmation date, final amount, advance received, optional quote version and remarks. Allow an explicit unknown advance rather than assuming zero. Validate currency and amount. One active booking per assignment. A combined package counts as one booking. Separate creators at the same event can each have a verified booking.

Send a neutral notification through an approved channel. Open a private summary with the business, service, dates and reported total. Require explicit confirmation from the verified guest. Link previews and message delivery cannot confirm anything.

1. Ask “Did you finalise this booking with [business]?” Offer Yes, No and Not yet.
2. If Yes, ask separately whether the date and total are correct. Allow Correct, Different or Prefer not to say. A customer can confirm a booking without confirming the amount.
3. If No, record a dispute. If Not yet or no response, keep verification pending. A staff callback is an attributed note, not a guest response.
4. Show the outcome to the creator without exposing private dispute notes. Route disputes to authorised support. Preserve evidence and the customer's original response. Staff can resolve a case but cannot fabricate customer verification.
5. A material correction creates a new booking version and requires fresh confirmation. Preserve all prior versions and responses. An unresolved new amount must not appear as verified revenue.
6. Record cancellation separately, including who reported it and why. Exclude cancelled bookings from current confirmed totals. Keep history and handle contested cancellations through support.

A booking confirmation is evidence of agreement only. It does not establish service completion or money received. Keep creator-reported advances separate from confirmed booking value. A customer can dispute the amount while confirming the booking itself.

## 7. Reminders and reporting

Use consented follow-ups at days 2, 7 and 15 from submission in the customer's local time. At most one reminder per request per interval, summarising outstanding items only. Stop when all assignments are closed or verified, or when the customer opts out. An individual confirmed booking stops reminders for that assignment. Recheck permissions and status before sending. Separate transactional quote or booking notifications from reminder campaigns. Avoid overlapping reminders and record delivery status.

| Metric | Counting rule |
|---|---|
| Requests | One per submitted customer request |
| Leads | One per recipient assignment |
| Quote coverage | Distinct assignments with a sent quote, regardless of revisions |
| Reported bookings | Distinct current booking records, with cancellations separately reported |
| Customer-verified bookings | Customer confirmed the booking on its current version |
| Verified booking value | Sum only current amounts explicitly confirmed by customers, excluding cancellations |
| Subscription revenue | Creator fees and refunds in the billing ledger, separate from service value |

A single wedding enquiry to three creators can yield three leads, two verified bookings and only one verified amount. A quoted total never enters booking value. Report unknown values separately. Use the primary service for category attribution so a combined package is counted once.

## 8. PostgreSQL records and safeguards

Use UUID IDs, UTC instants, immutable snapshots, explicit foreign keys and integer paise. Keep private contacts in restricted storage. Use the same verified contact mechanism as area alerts with separate purpose and consent.

| Records | Core data and constraints |
|---|---|
| guest_contacts, guest_sessions, access_tokens | Encrypted phone, keyed lookup, verification time; scoped request, token digest, expiry, revocation and purpose. No raw OTP or session token. |
| enquiries | Reference, private contact, common brief, intent, form version, local event dates, location, retry key, payload digest, created_at. Unique public reference and scoped retry key. |
| customer_enquiry_links, enquiry_contact_access | Active account link and current verified recovery contact. Keep historical contact snapshots separate from current access. See the [customer database structure](FrameSetu-V2-Customer.md). |
| enquiry_recipients, recipient_services | Request, business, slot, state, primary service, approved revision and recipient-specific snapshot. Unique request/business and request/slot. Slots 1–3 only. Retain withdrawn slots. |
| consent_receipts, consent_events | Request, recipient, purpose, scoped fields, notice version, actor, granted_at, withdrawal and channel preferences. Append-only history and current effective grant. |
| enquiry_events, creator_notes | Assignment, actor, timestamps, status transition, reason and visibility. Store internal notes separately from shared records. |
| quotes, quote_versions, quote_items | Assignment, business, immutable version, currency, totals, expiry, items, terms and supersession. One current sent version per assignment. |
| bookings, booking_versions | Assignment, business, current version, source quote if any, dates, reported amount, advance and cancellation. One active booking per assignment. |
| booking_responses, dispute_cases | Booking version, guest action, booking outcome, date and amount confirmations, timestamp, evidence, staff resolution. Preserve response history. |
| notification_jobs, delivery_attempts | Request or assignment, purpose, interval, consent reference, unique retry key, delivery state and provider reference. |

Use composite keys to require the same business and assignment on quotes, booking versions and linked services. Enforce recipient slots and scope at the database boundary. Serialize recipient edits and booking updates. Validate status transitions on the server. Use private projections and row policies for business ownership. Guard guest access by request, not by phone match alone. Restrict exports. Define data retention and deletion with the privacy review before launch. Retain only necessary records after the purpose ends.

## 9. Release checks and decisions

- Test one, two and three recipients, concurrent retries, a fourth business, expired coverage and a changed price before submission.
- Verify no recipient can access another's quotes or contact data through direct URLs, downloads or search. Test support and guest access independently.
- Test expired links, OTP replay, guessed references, forwarded links, shared devices, link previews, logout and withdrawal.
- Confirm quote revision, expiry, mixed services, multiple selected quotes, out-of-range pricing and direct booking reports.
- Verify customer confirmation without an amount, corrections, disputes, cancellation, no response and one reminder per interval.
- Reconcile dashboards against known requests, assignments and bookings. Keep private data out of logs and exports.

**Confirmed** — a maximum of three distinct recipients per request and consented reminders on days 2, 7 and 15. Use guest verification by OTP and separate customer verification for booking and amount. Selecting a quote does not create a booking.

Continue to [Step 6 — Notifications, moderation, verified reviews, reports, retention and recovery](FrameSetu-V2-Operations.md). No application code or migration is included.

[OWASP session management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) · [TRAI sender guidance](https://www.trai.gov.in/advice-to-senders) · [India Digital Personal Data Protection Act](https://www.meity.gov.in/static/uploads/2024/02/Digital-Personal-Data-Protection-Act-2023.pdf)
