# FrameSetu-V2 | Phase 1 · Screen inventory, journeys and imagery

**Phase 1 complete · Content and navigation only · Homepage design awaits approval**

[Canvas plan](FrameSetu-V2-Canvas-Plan.md) · [V2 architecture](../architecture/FrameSetu-V2-Architecture.md) · [Catalogue](../architecture/FrameSetu-V2-Catalogue.md) · [Role permissions](../architecture/FrameSetu-V2-Security.md)

The canvas will cover the entire website. Use the [current homepage](https://www.framesetu.in/) as visual inspiration only. The V2 architecture governs features and access. The inventory counts reusable screen templates. A template may appear in several journeys, with different states and permissions. This is a planning document, with no mockups or application changes.

## 1. Navigation and screen inventory

| Area | Entry points | Templates |
|---|---|---:|
| Public discovery | Home, Discover, Saved, Sign in, Join as a Creator | 12 |
| Guest and customer | Enquire, Track enquiry, My Enquiries, Saved, Settings | 16 |
| Creator | Join as a Creator, creator sign-in, dashboard | 19 |
| Staff | Separate staff origin, MFA, assigned work | 12 |
| Supporting pages | Footer, contextual help, reporting and policies | 7 |
| **Total** | **Reusable templates across all roles** | **66** |

Counts exclude dialogs, menus, form variations, accessibility states, device sizes, individual creator pages and the 30 service entries. Route examples in the project plan remain the baseline. The IDs below are canvas references only.

### Public discovery · 12 templates

| ID | Screen | Content and destination |
|---|---|---|
| P01 | Home | Brand, search by service, style and town, work samples, three active categories, local coverage, trust and creator invitation. Lead into discovery or a credited project. |
| P02 | Discover | Results, search suggestions, filter controls, reset, counts, nearby options and save action. Distinguish missing supply from a failed search. |
| P03 | Category | Photography, Films & Videography or Beauty & Makeup. Show relevant services and examples. |
| P04 | Service | One template for all 30 services. Include Makeup Training as a distinct offer. Show matching work, creators, price ranges and coverage. |
| P05 | Style | Visual examples supported by relevant portfolio work. Separate style, technique and occasion. |
| P06 | Location | Town, district, eligible services and travel coverage. A creator can serve a town from another base. |
| P07 | Project viewer | Photo series or film preview, creator credit, service, style and link to profile. Provide a return to the same search position. |
| P08 | Creator profile | Portfolio, verified status explanation, services, price ranges, packages, coverage, availability notes, reviews and permitted contact actions. One profile supports multiple categories. |
| P09 | Package detail | Inclusions, exclusions, duration, unit, travel, extras and terms. Enquire about the selected package. |
| P10 | Shortlist | Select up to three creators for comparison or an enquiry. Explain the limit and allow removal. |
| P11 | Compare creators | Compare equivalent services and units. Show distinct groups for different services. Link to enquiry or permitted direct contact. |
| P12 | Salon Services | Coming Soon information and optional category interest. Keep unavailable services out of active offers and enquiries. |

**Public overlays.** Search suggestions, town selector, filters, media viewer controls, verification explanation, direct contact choices, area request and optional alert. Preserve the visitor's selection on close. Never force a location prompt on arrival.

### Guest and customer · 16 templates

| ID | Screen | Content and destination |
|---|---|---|
| C01 | Enquiry recipients | Choose one to three businesses, confirm each service, range and coverage. |
| C02 | Project details | Shared brief, location, date or flexible timing, optional budget and style. Adapt questions for photography, film, makeup and training. |
| C03 | Contact and sharing | Preview the exact information each business will receive. Separate permission to share from optional reminders. |
| C04 | Mobile verification | Purpose-specific OTP, resend, change number, error and retry. Return to the unfinished task. |
| C05 | Receipt | Reference, recipients, next action, private tracking and optional account link. |
| C06 | Track enquiry | Reference and current authorised phone verification. A forwarded link opens a neutral entry point. |
| C07 | Private enquiry | Progress by recipient, replies, current actions, previous quotes, withdrawal and support. Guest access stays within one request. |
| C08 | Quote detail | Dates, inclusions, exclusions, travel, extras, total, advance, terms, expiry and version history. |
| C09 | Compare quotes | Side-by-side equivalents, separate groups for mixed services, preference and direct contact. No reservation on selection. |
| C10 | Booking response | Confirm, dispute or defer. Answer separately about date and amount. Include cancellation and correction paths. |
| C11 | Completion and review | Confirm completed work, then submit one eligible review with publication consent. Show moderation and withdrawal. |
| C12 | Customer sign-in and registration | Mobile entry, C04 verification, explicit account creation or return to the requested task. |
| C13 | My Enquiries | Linked requests only. Filter open, booked and closed. Offer explicit linking of a verified guest request. |
| C14 | Saved creators | Synced profiles, optional local import, unavailable profile state and selection for comparison. |
| C15 | Account and notification settings | Profile, message preferences, privacy requests, unlinking and account closure. |
| C16 | Devices and recovery | Independent proof on new devices, trusted devices, phone change, recovery methods and sign-out everywhere. |

**Customer overlays.** Continue as guest, save one enquiry, confirm unlinking, withdraw sharing for one recipient, choose reminders, report a problem and request support. The account view reuses C07–C11 with an authorised link. Registration never imports requests by phone match.

### Creator · 19 templates

| ID | Screen | Content and destination |
|---|---|---|
| R01 | Join and pricing | Benefits, eligibility, one free month from first publication, ₹999/month before tax, permitted fees, manual renewal and no guaranteed bookings. |
| R02 | Creator sign-in and security | OTP, enrol a second factor, new-device verification, recovery and session management. |
| R03 | My Application and Creator Studio | Applicants see progress and review status. Final approval unlocks Studio for publication, profile management, leads, renewal and notifications. |
| R04 | Account and terms | Verified contact, private name, terms and privacy notice. |
| R05 | Business identity | Public name, owner, primary town, secondary bases, introduction, portrait or logo and cover. |
| R06 | Services and coverage | Multiple categories, service areas, delivery, availability notes, price range, unit and price factors. |
| R07 | Packages | Optional packages, inclusions, travel and service-specific details. |
| R08 | Portfolio and rights | Projects, photo and film uploads, captions, style evidence, permissions, progress and errors. |
| R09 | Contact permissions | Private enquiry destination, verified public number, separate Call and WhatsApp choices. |
| R10 | Preview and submit | Public preview, checklist, declarations and submission. |
| R11 | Review status | Pending, corrections, resubmission, rejection, appeal, approval and publication. |
| R12 | Profile management | Live version, draft changes, pause, withdrawal and re-review. Reuse R05–R10 for editing. |
| R13 | Lead inbox | Assigned enquiries only, filters, response deadlines where applicable and unread updates. |
| R14 | Lead detail | Consented information, notes, contact, discussion, follow-up, decline and history. |
| R15 | Quote editor | Itemised price, date, delivery, terms, expiry, revision and out-of-range explanation. |
| R16 | Booking report | Agreed date, amount, advance, notes, corrections, completion and cancellation. Show customer response separately. |
| R17 | Subscription and checkout | Trial, period dates, itemised payable total, one prepaid month limit, hosted checkout handoff and payment result. |
| R18 | Payment history and refunds | Receipts, payment details, refund request, status, dispute and support. |
| R19 | Coverage invitations | Proposed service area, aggregate demand, travel terms, accept or decline, opt-out and review progress. |

**Application sequence.** R04–R10 are the seven onboarding screens. Preserve drafts on interruption. One approved business can offer several categories under a single subscription. Include separate states for a paused listing, expired subscription, suspension and ownership transfer.

### Staff · 12 templates

| ID | Screen | Content and destination |
|---|---|---|
| A01 | Staff sign-in | Invitation, MFA, active role and expired-session recovery. |
| A02 | Work queue | Assigned work, priority, age, filters, alerts and escalation. |
| A03 | Creator verification | Submitted snapshot, evidence, duplicate checks, changes, approval, rejection and independent founder decisions. |
| A04 | Moderation and appeals | Profile, asset, review or complaint, restriction, reason, appeal and independent reassessment. |
| A05 | Enquiry and dispute support | Scoped case access, contact restrictions, history, booking dispute and customer-authorised handover. |
| A06 | Recovery and privacy cases | Verified requester, restricted evidence, independent decisions, hold, withdrawal, deletion and resolution. |
| A07 | Billing and reconciliation | Captures, pending payments, discrepancies, refunds, chargebacks and document history. |
| A08 | Catalogue and locations | Services, tags, aliases, markets, availability, draft changes and impact preview. |
| A09 | Expansion | Verified demand, anonymous signals, supply gaps, invitations, acceptance and alert outcomes. |
| A10 | Reports and exports | Requests, leads, bookings, verified amounts, subscription revenue, filters and restricted export history. |
| A11 | Staff and grants | Invitations, role assignment, access expiry, revocation and audit. |
| A12 | Operational history | Delivery failures, escalation, incidents, audit trail and recovery evidence. |

**Role boundary.** Reviewers, support, finance and platform owners see only their authorised work. A founder cannot approve their own listing. An infrastructure developer has no marketplace dashboard. Never show a universal staff view with all customer contacts.

### Supporting pages · 7 templates

| ID | Screen | Content |
|---|---|---|
| S01 | Our Story | Origin, vision, values, three founders, individual roles and future biographies. |
| S02 | Trust and verification | What is checked, limits of verification, review eligibility and safe contact. |
| S03 | Help and questions | Guest tracking, pricing, creator application, renewals, consent and recovery. |
| S04 | Contact and support | Approved channels and support reference. |
| S05 | Report and takedown | Target, reason, optional evidence and follow-up contact. |
| S06 | Privacy and consent | Data use, permissions, retention and rights. Include cookie information where applicable. |
| S07 | Terms and policies | Customer and creator terms, subscription, refunds, complaints and rights. |

## 2. Journey map and acceptance criteria

| Journey | Route through the inventory | Completion condition |
|---|---|---|
| Find a candid wedding photographer in Roha | P01 → P02 → P05 or P07 → P08 → P09 | The work shows the requested style, the offer serves Roha and the price has a unit. |
| Contact directly | P08 → Call or WhatsApp | The customer understands that the conversation happens outside tracking. Offer a separate tracked enquiry. |
| Find a missing service | P02 → area request → optional C04 → receipt | A filter mismatch offers a reset. A true gap allows an anonymous request. A verified alert requires opt-in. No creator receives a lead. |
| Compare and enquire as a guest | P08 → P10 → P11 → C01–C05 → C07 | One reference, up to three private assignments, clear consent and no account requirement. |
| Save a guest request | C05 or C06 → C12 → verified link → C13 | Only the chosen request appears. An unrelated request using the same phone stays private. |
| Return on a new device | C12 → C04 → C16 → C13 | Independent proof unlocks history. Insufficient evidence leads to reviewed recovery. |
| Compare and book | C07 → C08 → C09 → direct agreement → R16 → C10 | Selecting a quote records preference. Booking and amount are verified independently. Silence stays pending. |
| Complete and review | C10 → C11 → A04 → P08 | Customer confirms completed work. One eligible review reaches moderation. Withdrawal removes it from ratings. |
| Join as a creator | R01 → R02 → My Application → R04–R10 → R11 → A03 → Creator Studio | Approval grants Studio access. The creator chooses Go live to start the first trial. Founder approval requires two independent reviewers. |
| Serve an enquiry | R13 → R14 → R15 → R16 | Each business sees only its assignment. The guest sees the latest quote and earlier versions. |
| Renew or request a refund | R03 → R17 → R18 → A07 | The final charge is visible before payment. Pending, successful, failed and refunded states explain access. |
| Resolve a dispute or withdrawal | C07 or S05 → A05 or A04 → A06 where needed | A scoped staff member records the outcome. Permission withdrawal takes effect without cancelling the booking. |
| Expand coverage | A09 → R19 → R06 → A03 → P02 | The creator opts in, coverage is reviewed and only matching opted-in customers receive an alert. |
| Review business outcomes | A02 → A10 | One request to three businesses counts as three leads. Reported and verified amounts remain separate from subscription receipts. |

**Cross-cutting states.** Include loading, no results, offline, partial delivery, retry, revoked permission, expired session, stale quote, invalid link, duplicate submission, payment pending, moderation and recovery. Use distinct wording for a missing service, a temporary service error and an expired listing. Show a clear next action in each case.

## 3. Representative content

Use fictional businesses for the private canvas. All amounts are examples. For a comparable wedding search, use three businesses with per-event ranges of ₹5,000–₹25,000, ₹12,000–₹30,000 and ₹20,000–₹45,000. Show one long business name and a creator based in Mumbai who specifically serves Roha. Test a second event with photography, film and makeup as separate assignments. Use a Marathi introduction and a remote training offer to check variable text and location rules.

Use an illustrative enquiry with three recipients, two reported bookings and only one customer-confirmed amount. Keep private contact details fictitious and masked. Include new profiles with no ratings, an approved review state and a withdrawn review state. Do not imply that a stock photo proves a creator's experience or verification.

## 4. Imagery requirements

**Available now.** The supplied [primary logo](../../apps/web/public/brand/framesetu-logo-primary.svg) and [favicon](../../apps/web/public/favicon.svg) are in the project. The creator examples are background for content planning. No approved creator photography, videos or founder portraits were supplied for this phase.

**Temporary image policy.** Use relevant, licensed stock or clearly identified placeholders for the private canvas. Prefer Indian wedding photography, regional locations, documentary event work, cinematic stills, bridal makeup and professional creative work. Avoid generic office imagery, unrelated food photography, random landscapes and abstract gradients standing in for real work. Food Photography remains in the catalogue. A food image belongs only in that service's portfolio example when specifically needed.

| Asset group | Target for the first canvas | Subject and framing requirements |
|---|---:|---|
| Opening studies | 3 candidates | Indian wedding or portrait, cinematic event still and bridal beauty. Allow landscape and portrait crops. Keep faces, hands and the important detail inside both crops. |
| Photography | 6 images | Candid couple, traditional ceremony, pre-wedding portrait, editorial portrait, event and product shoot. Mix wide and portrait frames. |
| Films | 4 stills and 1 optional silent clip | Wedding scene, moving couple, event detail and a creator filming. Use a single poster frame until an authorised clip is available. |
| Beauty & Makeup | 5 images | Bridal close-up, makeup application, natural finish, party look and hairstyling or draping. Preserve skin texture and accurate colour. |
| Locations | 3 images | Recognisable Raigad settings, starting with Alibag. Verify location before attaching a town label. |
| Creator profiles | 3 sample marks or authorised portraits | Use neutral initials or fictional studio marks when identity permission is unavailable. Avoid assigning stock faces to real businesses. |
| Our Story | 5 requested originals | Three founder portraits, a group photograph and a candid working photograph. Reserve named placeholders until supplied. Use a licensed photography detail for a temporary opening image if needed. |

These are sourcing targets. Reuse selected work across a project and its creator journey where appropriate. Do not require a unique hero for every service or town. Use a text-led service entry if there is no suitable image. Prefer a source with enough resolution for both desktop and mobile crops. Keep alt text, credit, subject, orientation and crop notes with each slot. Exclude background music from film previews.

### Shortlist for later sourcing

These links are candidates only. No files were downloaded, embedded or assigned to real profiles. Verify licensing, original credit, resolution and crop suitability when selecting final canvas assets.

| Candidate | Suitable use |
|---|---|
| [Indian wedding couple](https://unsplash.com/photos/a-smiling-indian-bride-and-groom-in-traditional-wedding-attire-D6mrS7SzwOY) | Photography study or traditional wedding example |
| [Bridal makeup application by Raju Kumar](https://unsplash.com/photos/a-bride-is-having-her-makeup-applied-gkLzTqe2aoE) | Beauty process example |
| [Videographer at work by Will Haddock](https://unsplash.com/photos/videographer-filming-with-professional-camera-equipment-Lq9lGomLtSc) | Behind-the-scenes film context, never proof of a local booking |
| [Varsoli Beach, Alibag by Vedant Agrawal](https://unsplash.com/photos/a-sunset-over-a-body-of-water-with-birds-in-the-water-8FeUafytiVM) | Local coverage example |
| [Indian bridal preparation](https://www.pexels.com/photo/elegant-indian-bride-getting-makeup-done-29516472/) | Alternative makeup reference, subject to rights and crop review |

Use the [Unsplash licence](https://unsplash.com/license), [Unsplash terms](https://unsplash.com/terms) and [Pexels licence](https://www.pexels.com/license/) when sourcing. A stock licence does not establish permission to suggest endorsement or represent the depicted person as a FrameSetu creator. Do not use unlicensed search results, social screenshots or images taken from the reference homepage.

### Replacement and release rules

1. Give every image a stable slot with subject, source URL, author, licence, approval evidence, permitted placement, crop, alt text and replacement status. Keep the temporary asset register separate from public content.
2. Request creator-owned work and explicit publication permission for each asset. Confirm subject rights, attribution and the right to feature it on the homepage. For before/after pairs and work involving minors, use only documented permissions. A neutral placeholder is sufficient until then.
3. Replace each temporary asset with the approved original. Review crops at desktop and mobile widths, check captions and link the correct creator. Remove old thumbnails and temporary references.
4. Before public release, verify every displayed asset, every creator claim and every review. Hide any section with no eligible content. Do not use stock as a published portfolio or founder portrait.

## 5. Phase 1 handoff

The inventory and journey map are complete. Phase 2 can start after approval with two opening studies using relevant temporary imagery. Compare the studies at 390 and 1440 pixels, then check the intermediate width observed on the reference homepage. The decision is which direction makes creative work, creator identity and local discovery easiest to understand. Full homepage design belongs to Phase 3.
