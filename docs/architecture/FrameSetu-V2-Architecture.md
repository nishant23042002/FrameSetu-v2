# FrameSetu-V2 | Proposed product and system architecture

25 December 2026 · Production pilot target 31 December 2026 · PostgreSQL selected · Planning baseline

**Every Moment Deserves Its Frame.** FrameSetu helps someone find a creator through work they like, understand the offer, and contact the person who made it. The pilot serves Raigad and nearby areas. The business earns money from creator listings. Customers book and settle the cost of the work directly with creators.

This proposal uses the new brief, creator examples, portfolio guide, enquiry draft and partnership invitation. The guide's two templates, example prices and developer instructions are suggestions. The invitation's ₹999 is a proposed monthly fee. Its example booking is illustrative and FrameSetu promises no minimum leads or earnings. The creator examples are intake samples. Each requires fresh verification and publication permission.

## 1. Decisions for the pilot

| Issue | Proposed rule |
|---|---|
| Who can join? | Photographers, videographers, Beauty & Makeup professionals, handmade artists, mehendi artists, live wedding painters and rangoli artists. Salon Services has a Coming Soon page with no applications or enquiries. |
| Who pays? | Customers browse and enquire free. Free creator registration. All four active categories — one free month, then ₹999/month per business excluding taxes. One business per creator account, with multiple categories. Confirm tax treatment and invoice wording before publishing the offer. |
| What does the fee buy? | A public listing and eligibility for new leads. One business can offer several services under one subscription. Every creator retains dashboard access to existing enquiries, history, edits and renewal. |
| When does the trial start? | First publication of a manually verified, approved profile. One trial per verified business, even if the owner changes phone or adds services. |
| What is a booking? | A record of an agreement made outside FrameSetu. The creator reports it and the customer can confirm or dispute it. No customer checkout, commission, escrow or guaranteed availability. |
| Who can see an enquiry? | The customer through a private link, each chosen business through its own assignment, and authorised staff. A new recipient needs fresh customer consent. |
| What does Verified mean? | An admin checked the business identity, contact and evidence of work. This badge does not certify quality or guarantee a booking. |

## 2. Website and discovery

| Area | Pages and actions |
|---|---|
| Public | Home, Discover, service and location pages, style collections, creator profile, project gallery, Our Story, Join as Creator, pricing, support, report, privacy and terms |
| Guest | Shortlist, compare, enquiry form, receipt, private enquiry and booking confirmation links |
| Customer account | Optional mobile login, saved creators, My Enquiries, quotes, booking confirmations, reviews, notification preferences and account security |
| Creator | Phone verification, application, review status, profile editor, services, packages, portfolio, leads, subscription, payment history and support |
| Admin | Separate staff login, verification queue, moderation, categories, locations, lead oversight, disputes, subscription reconciliation, reports and audit history |

**Home.** Lead with an approved image linked to its creator. Offer one search field with service, town and style suggestions. Follow with category cards, visual style collections, featured professionals, popular locations and a clear creator invitation. Label curated placements. Use real work and credit the creator. Hide empty sections. The primary mobile action on a profile is Enquire, with Call and WhatsApp available by permission.

**Browse by category.** Use Artists as the fourth category with separate Art & Handmade Creations, Mehendi Artists and Additional Artist Services groups. Place this section between the hero search and the style collection. Show all four active categories. Use credited covers for listed work and an indexed service list for categories awaiting listings. Selecting a category shows its listed offers in a photo deck. An expandable index covers all 44 catalogue services, including those awaiting their first listing. Link each service to its directory filter and show a clear empty state where no creator offers it. Count only eligible offers for creator counts and prices. Show Salon Services as coming soon without an enquiry action. The preview uses the same local offers as the directory. Published offers and approved media will supply this section in production.

**Search.** Match service coverage as well as base location. A Mumbai creator serving Roha should appear for Roha with their actual base visible. Show the number of results, selected filters and an easy reset. Offer nearby towns when there is no match. Keep a stable order and explain paid placements if introduced later.

**Unlisted places.** Allow a town, village or locality to be entered in Business identity and on each offer. Save the typed label and optional district in the private application. During review resolve it to a verified place or alias, asking for clarification when ambiguous. A missing catalogue entry alone never blocks submission. Once approved and published, eligible offers appear in the same search, filters and counts as other offers, even without a curated market page. Match the selected service's coverage and show the actual base.

**Visual discovery.** A photo opens the project with a direct profile link. Filter by project tags. A creator can shoot candid and traditional work without every photo appearing under both. Use a responsive grid with reserved image dimensions, keyboard focus, descriptive text and reduced motion support. No autoplay. Load the first image promptly and defer media below the fold.

**Compare.** Store up to three public profile IDs locally on the device. Compare matching service, coverage, representative work, price basis, package inclusions, experience and location. Show “Ask for quote” and “Check availability” for missing information. Never imply a ₹5,000 day rate is equivalent to a ₹30,000 wedding package. Omit review scores until there is evidence. Recheck eligibility before sending.

**Our Story.** Open with the three friends and the gap they saw in photography. Broaden the vision to film and beauty. Use the supplied gold frame and wordmark, a licensed opening photo, a candid founder image and a group photo. Include Discover, Connect and Create Memories, and the three values People First, Creativity Matters and Built Together. Show portraits and roles with optional expandable bios. Confirm names, roles and photo permissions before launch.

| Founder | Role |
|---|---|
| Vijay More | Founder & CEO |
| Bharat Thakre | Co-Founder, Photography & Creator Partnerships |
| Nishant Sapkal | Co-Founder & CTO |

## 3. Catalogue and profile design

Use one business profile with multiple categories, a shared public header and gallery, and tailored service sections. A combined photo and film studio has one profile, one inbox and one renewal. A makeup artist can advertise training separately from bridal services.

| Dimension | Examples |
|---|---|
| Category | Photography, Films & Videography, Beauty & Makeup, Artists, Salon Services |
| Service | Wedding photography, commercial film, bridal makeup, hairstyling |
| Occasion | Wedding, engagement, maternity, birthday, corporate, product launch |
| Style | Candid, traditional, cinematic, editorial, natural, minimal, luxury, creative, glam |
| Technique | HD, airbrush, drone, pre-pleating |
| Delivery | Studio, at venue, at home, travel, remote editing |

Let admins manage names, aliases, ordering, supported tags and launch status. Use stable IDs and translated labels. Each service belongs to one category. A business may offer services across categories. Archive old entries without breaking past enquiries. Use a controlled set of field types and versioned form definitions for new services. New business workflows such as salon appointment scheduling require their own design.

Seed the full service lists from the brief, including pre-wedding, portraits, fashion, product, maternity, baby, event, traditional and candid photography. Include wedding films, pre-wedding films, events, commercials, drone and reels. Include bridal, engagement, party, HD, airbrush, hairstyling, draping and training. Allow familiar search terms such as Candid Photography to resolve to the appropriate filters. Use canonical place IDs, district and state, plus spelling aliases such as Mangaon and Mangav. Confirm ambiguous places with creators.

## 4. Creator application and approval

After verified registration, open **My Application**. Applicants can save drafts, preview public fields, submit, track review, correct requested fields and appeal. Only submitted snapshots enter the review queue. The seven screens are Account & terms, Business identity, Services & coverage, optional Packages, Portfolio & rights, Contact permissions and Preview & submit.

The final admin approval records the reviewer, decision and revision and grants the verified owner **Creator Studio** access in the same transaction. Enforce ownership and approval on every Studio page and operation. Applicants retain access to their own application and security settings. Approval leaves the listing private until the creator chooses **Go live**. Revalidate the approved snapshot, rights, verification and eligibility before publication. First publication starts the one-time trial atomically.

Studio reuses the application editors for profile changes and adds leads, booking history and billing. Expiry hides the listing and portfolio, blocks new enquiries and preserves Studio access, private drafts and authorised existing leads. Verified renewal restores the eligible published revision without a new application. Respect pauses, suspensions, withdrawals and pending edits.

| Step | Required to submit | Optional or conditional |
|---|---|---|
| 1. Account | Mobile OTP, full name, terms acceptance, privacy notice | Email, preferred language, recovery contact |
| 2. Business | Display name, owner or authorised contact, individual/studio, primary town, service areas, profile photo or logo, cover, short introduction | Additional bases, public studio address, team size, experience start year, languages, social links |
| 3. Services & coverage | At least one catalogue service or proposed service, speciality, starting price, unit and price factors | Availability notes, travel limits, equipment, credentials |
| 4. Packages | Optional. Each package needs a primary service, name, price, unit and inclusions | Combined services, duration, exclusions, travel, extras, advance and cancellation terms |
| 5. Work | At least one representative project for each advertised category, rights declaration and permission to publish | Albums, captions, year, broad location, featured work, style tags, approved video links |
| 6. Contact | Private verified number, enquiry destination, notification preference | Separate verified business number, public Call and WhatsApp permissions, secondary contact |
| 7. Review | Preview public fields, confirm accuracy, agree to publication and trial terms | Private supporting evidence requested by the reviewer |

A name can double as a business name. Never automatically publish a login number. Check a second number separately. Accept Unicode bios in Marathi, Hindi and English. Keep private addresses and supporting documents out of public pages. Prefer evidence of control of a business account or a live call over collecting identity documents by default.

**Portfolio.** Suggest 10–20 strong photos and 2–3 video links when available. Allow a film creator to submit a reel and stills. Record rights and subject permissions per project. Require explicit permission for before/after pairs and appropriate guardian authorisation for minors. Check that comparisons are honest. No stock work presented as a creator's work. Remove location metadata from public images.

| Offer type | Details to collect |
|---|---|
| All | Title, service, estimated price range, unit, coverage, inclusions, exclusions, travel, extras, advance and cancellation terms |
| Photography | Hours or days, team, edited count, album, delivery time, optional video |
| Film | Duration, crew, deliverables, highlights, full film, reels, audio, revisions, delivery, drone conditions |
| Makeup | Look, technique, number of people/looks, duration, studio/home, hair, draping, lashes, travel and early start fees |
| Mehendi | Style, hands or feet, people, home service, travel, bridal packages and time needed |
| Art and handmade work | Materials, size, quantity, personalisation, delivery or collection, turnaround and revisions |
| Live painting and rangoli | Event, venue, dimensions, materials, travel, setup and duration |
| Training | Level, course duration, format, curriculum, materials and evidence for certification claims |

**Review lifecycle.** Draft → Submitted → Under review → Changes requested → Resubmitted → Approved or Rejected. Log reviewer, date, reason and version. Verify identity and authority, ownership of work, contact channels, location, pricing clarity and consent. Check duplicate businesses. Require two independent reviewers for a founder's own profile. Return specific issues for correction. Allow an appeal. Suspend immediately for serious reports and record the reason.

Keep the approved revision live while ordinary edits await review. New media, business identity and contact changes require review. A creator can withdraw a photo or public contact immediately. Revocation overrides prior approvals. If the last eligible work is removed, hide the listing until it meets the minimum again.

## 5. Visibility and subscription

A listing is public only when its current revision is approved, verification is valid, the business is enabled, at least one service and its work are eligible, and the current time is inside a trial or paid period. Apply this check to search, direct URLs, galleries, contact actions, sitemaps and new enquiries. Check the expiry timestamp on reads even if a scheduled task fails. Invalidate caches on changes. Existing leads remain accessible to authorised participants.

Use Asia/Kolkata calendar months, an explicit end time and an exclusive expiry boundary. Show the trial rule before acceptance and the exact end date on first publication. Preserve the original monthly anchor across consecutive periods and clamp short months to their last day. A renewal before expiry extends from the existing end. A late renewal starts at confirmed activation. Show the final payable amount and expected coverage dates before checkout. No automatic debit.

1. The server creates a unique renewal order for the business and exact amount in paise. The proposed gateway is Razorpay Standard Checkout with one-time Orders.
2. Display pending until the server verifies the payment against the provider order, amount, currency, merchant and captured state. Process signed events and reconcile delayed or missing events.
3. In one database transaction record the payment and grant one period. Deduplicate by provider payment and order. Handle repeat events, competing renewals and out-of-order notifications. Escalate a second captured payment for reconciliation.
4. Show receipt, history, validity and next renewal. Send reminders with consent. Log refund and dispute decisions separately. Never grant access from a screenshot or browser redirect.

Live merchant activation, a successful payment test, reconciliation and an end-to-end renewal test are release requirements. A creator in trial can renew early without losing the remaining trial period.

## 6. Guest and customer account enquiries

Customers can continue as guests or use [optional customer login](FrameSetu-V2-Customer.md). A signed-in customer can save new requests to My Enquiries. Linking a previous guest request requires explicit permission and fresh verification of the request and account. Never import history by matching phone numbers.

Two customer actions are available. **Call or WhatsApp** opens the chosen channel with permission. Record an aggregate contact click only. A click cannot prove a conversation. **Get a quote or Check availability** creates a tracked enquiry. Explain this distinction to users and staff.

1. Choose one to three active creators. Show the recipients by name and ask consent to share the entered details. Choose a common service and project brief. For mixed categories, collect a separate service selection and relevant details for each recipient.
2. Collect full name, verified mobile, service, event type, town, date or flexible dates, optional event PIN code, budget range, preferred style and notes. Ask wedding dates and coverage, film deliverables, or makeup looks, headcount and home service. Defer precise venue address. Let guests skip optional details.
3. Verify the customer's number before dispatch. Recheck every selected creator. If anyone is unavailable, let the guest revise the selection. Save one request, one unique public reference and a separate assignment for each recipient in one transaction. Prevent duplicate submissions using a retry key. Flag suspicious repeats for review without merging legitimate events.
4. Show a receipt and notify staff and creators through the dashboard. Send a private tracking link through an approved channel. Use a short-lived random token stored as a digest. Require an authorised request session, an active customer link or fresh OTP to the current verified request contact before revealing details. Remove the token from the URL. Keep contact data out of URLs, logs and analytics.
5. Each creator sees only their own assignment. Allow contact, decline, follow-up notes, meeting details and a simple dated quote with inclusions, expiry and terms. Preserve quote versions. Guests can view replies and compare offers privately. Never disclose other recipients or their quotes to creators.
6. Record the accepted arrangement outside FrameSetu. A creator reporting a booking enters date, confirmation date, total, amount received in advance, currency and optional remarks. Validate amounts and record the reporting actor. No transfer of funds occurs here.

| Record | States and rules |
|---|---|
| Assignment | New → Contacted → In discussion → Quoted → Booked → Completed. A creator may report a direct booking without a quote. Meeting dates and negotiation notes are activities. |
| Closed lead | Declined, lost or withdrawn with reason. No response is a reason, not proof of loss. Keep cancellation of a booked job distinct. |
| Customer verification | Awaiting response → Confirmed, Disputed or Unable to verify. Ask whether the booking happened and separately whether the amount is correct. Never infer either from silence. |
| Corrections | Append a new event with actor, timestamp and reason. Material changes to date or amount require renewed confirmation. Staff can resolve disputes with evidence. |

A customer confirmation link opens a read-only summary. Require an explicit action to confirm or dispute. Link previews must never change state. A verified booking does not prove completion or payment. Keep quoted, reported and confirmed amounts separate.

Automate consented follow-ups at days 2, 7 and 15. Stop on opt-out or when all assignments are closed or verified. Send at most one reminder per request per interval for outstanding assignments only. Staff callbacks are recorded separately from customer responses.

## 7. Administration and reporting

**Launch staffing.** Start with two named staff members. The owner or CTO holds the platform owner grant and manages operations, assignments and escalations. The reviewer handles assigned creator applications, moderation and appeals. Both use individual sign-ins and land in the role-specific workspace at `/admin`. The owner oversees every work area. Each sensitive operation still requires its own server-side authorization and audit record. A conflict of interest requires reassignment. If two independent reviewers are unavailable for a founder profile, hold the decision until eligible reviewers are available.

Use named staff accounts with multifactor authentication. Separate reviewer, support, finance and platform owner permissions. Staff can handle assignments, but release customer contact to a newly selected creator only after fresh consent. Keep a record of sensitive reads, exports and overrides. Add profile reporting, removal and appeals. Publish reviews only after a verified customer relationship and moderation, with one review per eligible job.

| Metric | Definition |
|---|---|
| Requests / leads | Count distinct submitted requests and separate recipient assignments. One request to three creators is one request and three leads. |
| Response | Time to first recorded creator response per assignment. Report missing responses separately. |
| Funnel | New, pending, quoted, reported booked, verified, completed, lost and cancelled. Show counts and denominators. |
| Booking value | Sum distinct booking records by currency. Show reported totals and customer-confirmed amounts separately. Exclude cancelled bookings from active totals. |
| Revenue | Captured creator fees less refunds. Never treat service booking value as FrameSetu revenue. |
| Supply | Approved and visible creators by area and service, application completion, trial conversion and renewals. |

Filter by creator, category and date. Label whether dates refer to submission, booking, verification, event or payment. Use local calendar boundaries and store UTC timestamps. Avoid double counting combined services by assigning a primary reporting category. Restrict exports to authorised roles, omit contact data by default and neutralise spreadsheet formulas.

## 8. Technical structure

Use one TypeScript workspace with shared business rules. Next.js on Vercel Pro handles public rendering, responsive dashboards and HTTP endpoints. Run server-only operations directly in bom1 with pooled TLS to PostgreSQL 18. Use 2Factor, Turnstile, private R2, SES Mumbai and Razorpay under the [implementation plan](FrameSetu-V2-Implementation-Plan.md). See the [integration plan](FrameSetu-V2-Integrations.md) and [project structure](FrameSetu-V2-Project-Structure.md).

```mermaid
flowchart TD
  Web[Public website and dashboards] --> App[Next.js on Vercel]
  Mobile[Future Android and iOS] --> App
  App --> Domain[Server-only domain operations]
  Domain --> DB[(PostgreSQL 18 Mumbai or Singapore)]
  App --> Delivery[Provider functions]
  Schedule[Vercel Cron] --> Delivery
  Delivery --> Domain
  Delivery --> Services[2Factor SES Razorpay]
  Delivery --> Storage[Private R2 media]
```

Server-rendered pages and HTTP handlers use the same server-only operations. Keep domain logic independent of rendering. Use versioned JSON contracts, explicit request validation, stable IDs, pagination and typed errors. Document endpoints with OpenAPI as they become public. Use secure cookies for web sessions and device secure storage for future mobile clients. Reuse contracts, rules and assets across clients. Review app store payment requirements when native development begins.

### Modules and data model

| Module | Key records and constraints |
|---|---|
| Identity | Separate customer, guest, creator and staff contexts, verified contacts, sessions, role grants, business memberships and customer devices. Scope each action to the authenticated actor and permitted records. |
| Catalogue | Categories, services, service mappings, tags, place hierarchy, aliases, translations, category form versions. |
| Creator | Businesses, profile revisions, offerings, areas, packages, projects, media, consent records, verification cases, moderation decisions. Keep one approved revision pointer. |
| Billing | Plans, trial grants, orders, payment events, payments, refunds, entitlement periods. Unique trial per verified business and unique provider payment IDs. |
| Enquiries | Private contacts, requests, optional customer links, recipients, service snapshots, consent, quote versions, activities, bookings and verification responses. Unique recipient per request. Preserve the original offer and recipient at submission. |
| Operations | Reports, disputes, audit events, notification preferences, durable jobs, delivery attempts and export logs. |

Use foreign keys, explicit states, database constraints, transactions and optimistic version checks for concurrent edits. Store money as integer minor units with ISO currency. Store event dates separately from timestamps. Use structured fields for search and reporting. Use validated, versioned JSON for service-specific extras. Keep status history append-only for application roles. Separate customer identifiers from operational records to support deletion and retention policies.

### Security and operations

- Check authentication, role, ownership and permitted fields on the server for each operation. Enforce scoped database access and test cross-business isolation. Use a restricted runtime database role. Keep privileged credentials server-side.
- Limit OTP requests by number and network, use short validity and attempt limits, prevent replay, and require fresh authentication for sensitive changes. Protect session cookies, validate request origin and use CSRF protection. Require staff MFA and revoke sessions when roles change.
- Upload to a private staging area using temporary permissions. Check decoded type, size and dimensions, reject unsafe files, strip metadata and generate responsive derivatives. Publish approved derivatives only. Use allowlisted video providers with click-to-load embeds. Revoke access and purge caches on removal.
- Minimise personal information. Document purpose, sharing, retention, deletion, withdrawal and complaint handling. Get Indian legal review of privacy, terms, consent, tax and communications. Treat private notes, contact numbers and verification evidence as restricted. Keep analytics free of personal details.
- Use transactional job records for notifications, media and reconciliation. Retry safely with a limit, alert on stalled jobs and give staff a recovery queue. Avoid relying on notifications for the dashboard to show new enquiries.
- Use separate staging and production credentials, reviewed migrations, encrypted backups, a restore drill, error monitoring, uptime checks and a rollback procedure. Keep an incident contact and a manual support route.
- Index public profiles and curated service/location pages with canonical URLs and metadata. Exclude pending profiles, dashboards, private links and thin filter pages. Keep public search fast with PostgreSQL indexes and aliases. Measure real mobile performance before introducing a separate search engine.

## 9. Delivery plan

The pilot is the production website for a limited geographic market. A smaller audience limits operational load. The same authentication, moderation, billing, privacy and recovery rules apply from day one.

**Target date and feasibility.** December 31 is a target. The earlier seven-day schedule assumed a reduced rollout. With the full scope, a fresh build, outstanding design decisions and unverified provider readiness, there is no credible delivery commitment yet. Estimate after schema review and confirm staffing, domain, SMS, payment and content readiness. If a required check fails, move the launch date.

| Area | Required on the live pilot |
|---|---|
| Public | Mobile discovery by service, town and style, featured work, creator profiles, galleries, shortlist and comparison of up to three, contact actions, Our Story, creator invitation, policies, support and reporting |
| Creator | Mobile OTP, saved application, reviewed profile edits, portfolio photos and video links, packages, availability, enquiries, quotes, booking updates, subscription, manual renewal and payment history |
| Admin | MFA, verification, approval, moderation, catalogue and location management, consent records, disputes, billing reconciliation, audit history and reports |
| Customer | Free guest access and optional customer login, saved creators, My Enquiries, verified enquiry to one to three creators, private status and quote comparison, booking confirmation or dispute, consented notifications and follow-ups |
| Billing | Free registration, one trial on first publication, ₹999/month manual renewal, live hosted checkout, verified payments, expiry and recovery |
| Reporting | Requests, leads, response times, reported and verified bookings, cancellations, booking amounts and subscription revenue, with filters and restricted exports |

Guests can recover a request using its reference and fresh verification of the currently authorised phone. A reference alone grants no access. Keep internal notes out of all customer responses.

**Future expansion.** Salon appointments, native apps, international markets, translated UI and advanced calendar integration have separate product requirements. Use the same core records for future clients.

### Release checks

- A pending, rejected, suspended or expired business cannot appear in discovery or accept new leads. First publication starts one trial. Approval alone, corrections and repeat approval do not reset it. Record publication and trial grant atomically. A business with an expired trial must renew before republication.
- Test guest, creator A, creator B and staff access against every private route and upload. Check revoked links, guessed IDs, duplicate submissions and changed recipients.
- Confirm one submission creates exactly one assignment per chosen business, including on retry. Test one, two and three recipients, rejection of a fourth, consent withdrawal, quote privacy, status history, cancellation and disputed amounts. Reconcile reports against known records.
- Before launch, test month-end boundaries, expiry, actual SMS delivery, failed, delayed and repeated payments, refunds, a renewal after expiry and a live hosted payment.
- Test an Android phone and an iPhone for OTP, image uploads, discovery, WhatsApp, calls and enquiry completion. Check keyboard access, contrast, text scaling and Marathi rendering. Confirm links, consent copy, support and privacy pages.
- Rehearse a restore and rollback. Verify that withdrawn images and personal data cannot be retrieved through stale public URLs. Confirm a staff member can handle a report and a failed delivery.

### Decisions to settle before build

1. Confirm the applicable tax and permitted fee rules. The one-month trial and ₹999/month base price per business apply to the original three categories. The Artists preview uses the same terms pending launch confirmation.
2. Identify the business entity, domain owner, SMS sender, payment account and named reviewers.
3. Confirm real creators in each category, verified contact permissions and rights to the launch images. Raigad is the first market. Evaluate Mumbai and other high-demand areas in parallel.
4. Name the people responsible for review, support, booking verification, incidents and release sign-off.

## 10. PostgreSQL design review

PostgreSQL is the selected primary database. Prefer Mumbai for the database. Singapore is the approved fallback after cross-border review. Keep independent recovery copies in India. The [implementation plan](FrameSetu-V2-Implementation-Plan.md) defines the database region policy and its release gates.

1. [Identity, business ownership and permissions](FrameSetu-V2-Database.md)
2. [Categories, services, places, styles and search](FrameSetu-V2-Catalogue.md) and [area requests and expansion](FrameSetu-V2-Area-Requests.md).
3. [Creator application, profile revisions, offerings, packages, media rights and verification](FrameSetu-V2-Creator.md).
4. [Trial, subscription periods, checkout, payment reconciliation and refunds](FrameSetu-V2-Billing.md).
5. [Guest and customer enquiries, consent, quotes and booking verification](FrameSetu-V2-Enquiries.md) · [Optional customer login](FrameSetu-V2-Customer.md).
6. [Notifications, moderation, reviews, reporting, retention and recovery](FrameSetu-V2-Operations.md).
7. [Database and security review, cross-module integrity, indexes and launch checks](FrameSetu-V2-Security.md).

### Reference material

- [PostgreSQL constraints](https://www.postgresql.org/docs/current/ddl-constraints.html) · [Row security](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) · [JSON types](https://www.postgresql.org/docs/current/datatype-json.html)
- [PostgreSQL partial indexes](https://www.postgresql.org/docs/current/indexes-partial.html)

- [TRAI sender requirements for OTP and service messaging](https://www.trai.gov.in/advice-to-senders)
- [Razorpay checkout and payment verification](https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps)
- [Razorpay webhook handling](https://razorpay.com/docs/webhooks)
- [Next.js authentication and authorisation guidance](https://nextjs.org/docs/app/guides/authentication)
- [India digital personal data protection rules and commencement provisions](https://egazette.gov.in/WriteReadData/2025/267650.pdf#page=24)
