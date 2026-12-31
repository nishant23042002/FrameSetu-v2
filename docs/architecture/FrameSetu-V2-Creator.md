# FrameSetu-V2 | PostgreSQL design · Step 3 of 7

**Creator application, public profile, packages, portfolio permissions and manual approval · Service ranges and founder review confirmed**

[Ownership](FrameSetu-V2-Database.md) · [Catalogue](FrameSetu-V2-Catalogue.md) · [Area expansion](FrameSetu-V2-Area-Requests.md)

One verified owner manages one business. A business can advertise multiple categories. Each listing has a stable public identity, a private working draft and at most one published revision. The first publication starts the free month. No creator can publish without a manual admin decision.

## 1. Mobile application

Register by mobile OTP. Create the business and private draft once. Open My Application with the seven-step checklist, save and resume, review status, corrections, appeal and support. Show the free month, ₹999/month plus applicable taxes and permitted fees, manual renewal, trial start rule and no guarantee of bookings before submission.

| Screen | Required to submit | Optional or conditional |
|---|---|---|
| 1. Account | Verified mobile, full name, terms acceptance and privacy notice | Email, preferred language, recovery contact |
| 2. Business | Individual or studio, public name, authorised contact, primary town, introduction, portrait or logo, cover | Secondary bases, public studio address, start year, team size, languages, social links |
| 3. Services | At least one of the 44 active services or an unlisted service proposal, delivery mode, coverage per offer, starting price and unit | Styles, occasions, travel limits, advance notice, availability notes, training credentials |
| 4. Packages | A clear description and inclusions for each offer | One or more packages, extras and terms. A simple offer is enough to publish. |
| 5. Portfolio | Representative work for each advertised category, linked to the relevant offers, with rights and permission declarations | Albums, captions, featured projects, video links and before/after pairs |
| 6. Contact | Private verified enquiry destination and notification preference | Separately verified public business contact, Call and WhatsApp permissions, secondary contact |
| 7. Preview and submit | Public preview, business authority, accuracy, publication permission, versioned trial terms and final confirmation | Private supporting evidence requested by staff |

Save after each screen and show success or recovery instructions. Drafts can be incomplete. Verify ownership and a revision version on every save. Show conflicting changes if another device edited the same draft. Preserve uploaded work after a network interruption. Validate all required fields again on the server before submission. Prevent duplicate submissions. Submitted content is frozen for review. Allow withdrawal back to a new draft.

Use English and Marathi text without forcing translation. Collect experience as a start year or leave it unspecified. Show a public experience claim as self-reported unless checked. Equipment and team size are optional. Do not ask every creator for a government ID. Request only the evidence needed to resolve a specific verification issue.

## 2. Profile and service rules

A single public page has a stable URL, cover, logo or portrait, name, verification explanation, primary base, introduction, service sections, project gallery, pricing, service areas, availability notes and enquiry button. Show approved public contact actions and social links only when enabled. Display reviews only when eligible and moderated. Keep an accessible mobile enquiry action. Use a category switcher for mixed businesses.

- Derive categories from approved services. Artists may offer Art & Handmade Creations, Mehendi Artists and Additional Artist Services under one category. Require representative work for each selected artist subcategory. Require one representative project per advertised category. A combined photo and film project may satisfy both if it contains distinct photo and film work.
- Within a category, Studio owners can create, rename, reorder and remove portfolio collections. Give each collection and item a stable ID. Store its display order, caption, style tags and optional service link separately from the image file. Replacing an image creates a new asset with its own permissions. A removed item must disappear from the gallery, viewer and any featured placement when the change takes effect.
- The public profile reads the approved collections in order. All work introduces each collection with its first image before showing the remaining work. Keep the collection order in the viewer and omit empty collections. The homepage can select a smaller set of featured images independently.
- Permit a service without a dedicated project when the business has representative work for that category. Do not label unrelated work as a sample of that service or match unsupported style filters.
- A training-only provider can submit a teaching demonstration, course sample or authorised student-work example with clear attribution. A certificate alone is not a portfolio.
- On each offer, choose matching service areas and delivery modes. Require explicit confirmation for district coverage. Copying coverage to another offer requires review. For a remote course, allow remote delivery without a physical service area.
- Accept a typed primary or secondary base and individual service areas, including villages and localities outside the suggestions. Keep each name with its draft and submission. Allow a district qualifier for duplicate names. Reuse saved areas as choices for new offers and allow additional places per offer. Normalise spacing and case for matching. The reviewer resolves new names through the location catalogue before publication. A typed locality never implies district-wide coverage.
- Availability notes indicate preferences. A customer can ask about a date. A quote or enquiry does not reserve it. Show an update date and avoid claims of live availability without verified scheduling data.
- Keep the login phone private. Public Call and WhatsApp each require an affirmative setting, verified number and publication permission. Permission for one channel does not enable the other. Explain that a public contact can be copied.
- Show only eligible active offers. Pause an offer immediately on request. Re-enabling a previously withdrawn offer requires a reviewed revision. A business can hide its listing while retaining dashboard access. A pause does not restart the trial.

## 3. Pricing and packages

Each public service shows a starting price or an estimated range. The creator enters a positive minimum, optional higher maximum, unit, inclusions and what affects the price. Store amounts in integer paise, currency INR. Use “From ₹…” when the maximum is absent. Do not infer an upper bound. Units include hour, day, event, project, person, look, session, course, hand and item. Mehendi offers support per hand and per event, home service, travel, availability and bridal packages. Art offers can use per item or project. Duration and scope are separate fields. The example is illustrative. Creators choose their own ranges.

Every service requires a visible estimated range, with Get a Quote for the exact price. An optional package can have a single price when its deliverables are fixed, or a range when the scope varies. A package cannot hide the service range.

A package has a title, primary offer, included services, price mode, unit, duration where relevant, deliverables, exclusions, travel charges, extras, advance terms and cancellation terms. Include a secondary service only when it is active in the same revision. A combined wedding package can include photography and film. Its primary service determines reporting attribution. The package is eligible in a location only if all included services cover it.

| Offer | Additional package fields |
|---|---|
| Photography | Coverage hours or days, team, edited photos, album, delivery time and overtime |
| Film | Shooting time, crew, edit length, highlights, reels, audio, revisions, delivery and drone conditions |
| Makeup | Occasion, looks, people, technique, duration, studio/home, hair, draping, lashes, travel and early-start fees |
| Training | Level, syllabus, course length, format, materials, batch size and evidence for certification claims |

Show the starting price or both bounds and the unit on search cards, profiles, comparison and enquiry previews. Compare like units only. Never combine day rates and event prices into one range. A budget filter matches overlapping ranges and labels them as estimates. Show what affects the price and list travel or extras separately. A creator must explain a quote outside the advertised range. Historical enquiries retain both bounds, the unit and terms shown at submission.

## 4. Portfolio and publication rights

Applicants may supply Instagram, Facebook, LinkedIn and portfolio links as private review evidence. Authorised FrameSetu reviewers can compare them with the submitted work. These links are optional, confer no verification status and require separate permission for public use.

Recommend 10–20 strong images and 2–3 videos when available. These are suggestions. A filmmaker can submit a reel and stills. Accept private MP4 uploads with a still or approved video links with a reviewed thumbnail, click-to-load playback and a fallback when unavailable. Review the destination and provider ID. For production uploads, use private object storage, validate and transcode before publication and serve only approved derivatives. Treat changes to external content as a moderation risk. Never accept arbitrary embed code.

| Content | Permission and review |
|---|---|
| Creator-owned work | Record who owns the work, authority to publish, permitted use and any expiry. Obtain subject permission where applicable. |
| Team, agency or client work | Record the creator's contribution, attribution and the rights holder's authority. Reject misleading ownership claims. |
| Before/after | Require explicit permission for both images and the comparison. Review the pair together for misleading filters or retouching. |
| Minors | Require documented guardian authority and restricted evidence review. No identifying school, address or contact information. |
| Student work | Require permission and credit. Identify the creator as trainer where appropriate. |
| Featured homepage work | Require separate permission for promotional placement. Profile permission alone covers profile and normal discovery only. |

Use a project declaration with explicit asset-level scope. Batch acceptance applies only to the selected assets. New uploads do not inherit old consent. Separate rights to the work from consent of depicted people. Record evidence privately when needed. A creator's declaration does not itself establish third-party permission.

**Media processing.** Upload to private staging using short-lived permissions. Validate size, decoded type and dimensions, scan, re-encode, remove metadata and generate responsive derivatives. Use random object keys. Accept only approved formats. Public pages get approved derivatives, never original files or evidence. Store accessible descriptions and respectful captions. A default cover can use an approved project image with the appropriate permission.

**Withdrawal.** A creator, rights holder or depicted person can request removal. Provide a public report route. On credible risk, restrict the item pending review. A confirmed withdrawal immediately blocks new authorisations, removes the asset from discovery, galleries, covers, social previews and promotional placements, and blocks new access to cached derivatives. Protect media delivery with an eligibility check and invalidate CDN entries. Previously downloaded copies and external previews cannot be recalled. Apply removal across every revision referencing the asset. Never restore withdrawn content by rolling back.

If a before/after pair loses one item, remove the pair. If a cover is removed, use another approved cover or a neutral fallback. If a category loses all representative work, hide its offers and dependent packages. If no eligible category remains, hide the listing and stop new enquiries. Keep existing leads accessible to authorised participants.

## 5. Admin approval

**Draft → Submitted → Under review → Approved, Changes requested or Rejected.** A withdrawn submission is closed. Changes requested creates an editable successor with the review notes. A resubmission gets a new immutable revision. A rejected applicant may appeal to an independent reviewer. Keep prior decisions intact.

1. Queue by submission time and risk. Assign a named reviewer. Show the exact submitted snapshot, previous approved version, field differences, evidence, reports and duplicate candidates.
2. Verify the business and authority using a verified callback, business account control or equivalent evidence. Check the number, claimed locations and actual services. Flag matching contacts, names, portfolio fingerprints or social links for human review. Never merge automatically.
3. Verify representative work, publication rights, private versus public fields, package consistency, service areas, external links and permitted tags. Review each new asset and changed field. Confirm pricing units and travel terms.
4. Record checklist outcomes and reasons. Return specific fields for correction. No self-approval. Require two independent reviewers for a founder's listing. Close unresolved duplicate and ownership cases before approval.
5. Lock the business and verify ownership, revision, permissions, evidence expiry and status. Record final approval and grant Creator Studio access to the verified owner atomically. Enforce this grant on the server for Studio pages and operations. Keep the first approved profile private until the owner chooses Go live. Recheck eligibility then publish the approved snapshot, update the public pointer and queue notifications and cache refresh. First publication and trial grant must succeed together. A failed transaction leaves the previous public state intact.
6. Show the creator the result, affected fields, next action and trial or paid validity. A later approval cannot reset the trial or override a suspension. An expired creator may complete review and renew before publication.

**Edits to live profiles.** Ordinary revisions remain private until approved. Keep the last approved content available while reviewing edits. Withdrawals, phone revocations, rights expiry, suspension and unsafe content override every revision immediately. Price or service changes apply to new enquiries only. Do not silently republish an approved but unpublished revision after a later change.

## 6. PostgreSQL logical records

Use UUID IDs, UTC instants, immutable submitted records and explicit foreign keys. All revision-owned content must share the same business and revision. Apply composite foreign keys for cross-table links. Use a partial unique index for one open draft or review per business. Keep the approved revision pointer separate from the working revision.

| Records | Core fields and integrity |
|---|---|
| business_verifications, verification_checks | Business, verified identity reference, reviewer, method, outcome, checked_at, expiry if applicable, evidence reference. Keep the stable identity across phone changes. Resolve duplicate cases before trial eligibility. |
| profiles, profile_revisions | One profile per business, stable slug, current approved revision, visibility preference. Revision number, base revision, author, status, submitted snapshot, public identity, introduction, version and timestamps. Unique business/revision number. |
| profile_bases, profile_social_links | Revision, place, primary flag; platform, validated URL. One primary base on submission. |
| offers, offer_tags, offer_areas | Revision, service, min_price_paise, max_price_paise, currency, unit, price_factors, delivery, availability, terms, allowed tags and coverage. Require positive ordered bounds. Unique revision/service. Reference the catalogue's allowed service/tag pairs. |
| packages, package_services | Revision, primary offer, price and scope, inclusions, terms, versioned specialty fields and linked offers. Enforce same-revision membership. |
| projects, project_offers, project_styles | Revision, title, summary, attribution, order, approved service links and style evidence per project/offer. Require a compatible offer tag for style evidence. |
| media_assets, media_variants, project_media | Business, private object reference or approved video provider ID, content fingerprint, processing state, derivatives, project order, captions and pair grouping. Restrict all links to the same business. |
| rights_grants, rights_assets, rights_events | Grantor role, scope, permission version, evidence reference, validity, exact asset links, withdrawal or expiry events. Check each required permission before public delivery. |
| contact_permissions, publication_blocks | Business, verified contact, channel, scope, grant and withdrawal times. Blocks target a business, offer, asset or contact across revisions. Never rely on a stale snapshot for permission. |
| review_cases, review_checks, review_decisions | Revision, reviewer, assignment, check outcomes, field references, reasons, decision, timestamp and appeal chain. Unique final decision per review round. |
| publication_events, notification_jobs | Business, revision, event, actor, time, retry key and delivery state. Queue jobs in the same transaction as state changes. |

Store private evidence outside public profile payloads. Use versioned validated JSONB for specialty details, with structured search, price, ownership and coverage fields. Index review queues, eligible service and place lookups, active rights by asset, revision ownership and pending jobs. Record material changes and privileged reads in the audit trail.

**Publication eligibility** is evaluated from current business state, verification, approved revision, eligible services and media, live permissions, blocks and subscription validity. Use one shared rule for search, direct URLs, new enquiries and area alerts. Cache invalidation accelerates removal. It cannot replace eligibility checks.

## 7. Acceptance cases

- A makeup artist can publish Marathi copy and offer bridal work and training with different prices, locations and enquiry fields.
- A combined studio has one profile and subscription. Removing film evidence hides film offers and combined packages while keeping eligible photography visible.
- A creator cannot use another business's upload, package or contact. Public responses contain no private evidence or login phone.
- Simultaneous approvals create one Studio grant. Repeated Go live requests create one publication and one trial. A submission changed or withdrawn during review cannot be approved from a stale screen.
- A founder cannot approve their own account. A second independent approval is required.
- Revoking a photo or WhatsApp permission while an edit is pending prevents old and new revisions from exposing it.
- A coverage invitation cannot change a creator's service area without explicit acceptance and review. An eligible publication can trigger one consented area alert.

**Confirmed** — a starting price or estimated range for every service and two independent reviewers for a founder's listing. The founder cannot participate in either decision.

Continue to [Step 4 — Subscriptions, checkout, renewals and refunds](FrameSetu-V2-Billing.md). No implementation or database migration is part of this review.

[OWASP file upload guidance](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html) · [PostgreSQL constraints](https://www.postgresql.org/docs/current/ddl-constraints.html) · [Transaction locking](https://www.postgresql.org/docs/current/explicit-locking.html)
