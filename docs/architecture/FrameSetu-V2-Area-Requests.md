# FrameSetu-V2 | Area requests and market expansion

**Step 2 extension · Production pilot · Proposed operating rules**

Raigad is the first market. Evaluate Mumbai alongside it. Use live demand, coverage and creator readiness to identify other promising areas. A market is a curated discovery page. An individual creator's approved service coverage can be available before the market has its own page.

Treat names supplied in creator applications as proposed coverage. Link them to the existing place or a pending locality for staff resolution. Do not count them as customer demand. Once the place and offer are approved and the profile is eligible and published, include the place in discovery suggestions and service counts.

## 1. Show the right action

Check availability against the same publication and service rules as search. Distinguish the following outcomes before showing a request button.

| Search result | Customer experience |
|---|---|
| Matching creators serve the location | Show them, including verified creators based elsewhere. Show the actual base, travel terms and coverage. |
| A style, price or other optional filter removed all matches | Offer to relax that filter and show the count. Record a filter gap separately. |
| No eligible offer for the selected service and place | Show “Request this service in your area” beside nearby alternatives. Never silently move the event to a nearby town. |
| No active services at the place | Show “Request FrameSetu in your area” and ask which service interests the customer. |
| Location is ambiguous or missing | Ask for town and district. Allow a new locality suggestion for staff review. |
| Search failed or timed out | Offer retry. Do not create a demand signal. |
| Service is Coming Soon | Offer category interest separately. Do not count it as a geographical gap. |

Never interrupt browsing with an automatic modal. Open it on tap, retain the search and scroll position, restore keyboard focus on close, and provide a full-page alternative. Use the same form from the location selector and empty results.

## 2. Quick request

**Example** — “Bring Bridal Makeup to Pen” with editable service and town already selected. Show district and state for disambiguation.

- Required for an interest signal — location and service, or category if undecided. Allow a general area request. Never infer a specific service from general interest.
- Optional — “Notify me when a creator becomes available.” Collect mobile only if selected, explain the one-time alert, verify by OTP and record consent. No customer account. No marketing opt-in bundled with the alert.
- No budget, full address, full name or event date required. Use the normal enquiry form if an eligible creator exists.
- Confirm “Request recorded. We’ll use this to plan coverage.” If verified, add “We’ll notify you when a matching creator is available.” No promised launch date or booking.
- Recheck coverage on submission. If supply changed, show matching creators immediately. Never create a lead or send customer information to a creator from this form.

## 3. Demand quality and privacy

Use a random submission key for retries. Rate-limit abusive submissions. Deduplicate anonymous signals by service, location and a short-lived first-party session identifier within a day. Label these as interest signals, never unique customers. Do not fingerprint devices. When an anonymous request is verified, upgrade that record instead of counting both.

Count distinct verified contacts per place and service using a keyed digest of the normalized phone. Repeated requests refresh existing interest. Keep raw contact encrypted in restricted storage, separately from analytics. Keep unresolved place names out of public lists until staff confirm them. A request can be withdrawn using a private link or fresh phone verification.

Proposed retention — expire unfulfilled notification requests after 90 days, remove the contact when the purpose ends, and keep only aggregate historical metrics. Define the final retention and withdrawal policy before launch. Recheck consent and live availability immediately before sending a one-time alert. Repeated publication events cannot trigger another alert for the same request.

## 4. Admin expansion dashboard

Show a rolling 30-day view by town, district, category and service. Separate verified interest, anonymous signals, unsuccessful searches and available businesses. Include the number of distinct verified contacts, eligible businesses, last request date, outreach stage and conversion to enquiries after coverage opens. Count one person once at each reporting level. Do not sum service-level people to compute city-level people.

Use a transparent priority queue. Review Mumbai alongside Raigad. Rank other areas by verified demand per service, then by recent growth and the number of interested creators who could cover them. Anonymous interest supports research. It cannot trigger automatic expansion.

**Proposed operating thresholds** — review an area after five distinct verified requests for one service within 30 days, or earlier by staff decision. Suggest a dedicated market page when at least three approved businesses across two categories serve the area. These are adjustable operating targets, not restrictions on showing a valid individual offer. Admins can override with a recorded reason. Revisit thresholds after the first month.

1. Identify creators already offering that service in neighbouring areas or explicitly open to travel. A nearby base alone does not imply willingness.
2. Invite them privately to consider the place. Show aggregate demand only, suppress small counts below five and never share customer details. Let creators decline or opt out of expansion invitations.
3. The creator confirms service, travel cost, coverage and availability in a profile revision. Admin checks the revision. No automatic expansion or forced coverage.
4. When an eligible offer goes live, refresh discovery, recheck matching requests and notify opted-in customers. The customer chooses whether to send an enquiry.
5. Track invitation acceptance, newly covered services, successful alerts and resulting enquiries. Attribute an enquiry only when the customer follows the alert or explicitly references the request. Report unresolved gaps separately.

## 5. PostgreSQL records

| Table | Purpose and constraints |
|---|---|
| area_requests | id, place_id or pending_locality_id, service_id or category_id or general scope, source, created_at, status, retry_key. Enforce exactly one place representation and valid scope. Unique retry key. |
| pending_localities | Submitted town, district, state, normalized name, review state, resolved_place_id. Merge verified aliases into the canonical place. |
| area_alerts | request_id, restricted_contact_id, consent_version, verified_at, expires_at, withdrawn_at, notified_at. One alert per request. Enforce one active alert per contact, place and scope with a unique active key. |
| expansion_cases | place_id, service_id, owner, status, reason, opened_at, closed_at. One open case per place/service. |
| coverage_invitations | case_id, business_id, state, sent_at, responded_at, resulting_revision_id. Unique case/business pair. |
| area_events | request_id or case_id, event_kind, occurred_at, actor, delivery reference. Store operational history without raw contact data. |

Use a durable job with an idempotency key for each alert. Check opt-out and expiry before delivery, reconcile uncertain provider responses, and never retry blindly. Restrict contact access to the notification service and authorised support. Use the existing search, identity, consent, profile and notification systems.

**Checks before launch** — repeated clicks do not inflate demand. Filtered-out creators do not trigger area requests. A Mumbai-based creator serving Roha appears in Roha. A creator who declines an invitation stays unchanged. A revoked or expired listing cannot trigger an alert. A withdrawn request receives no later notifications. An alert creates no enquiry by itself.

[Catalogue and coverage rules](FrameSetu-V2-Catalogue.md) · [Creator review workflow](FrameSetu-V2-Creator.md)
