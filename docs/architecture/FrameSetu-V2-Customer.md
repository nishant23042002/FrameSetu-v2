# FrameSetu-V2 | Optional customer login and guest access

**Confirmed product decision · Customer flow and logical database design · Planning only**

[Architecture](FrameSetu-V2-Architecture.md) · [Enquiries](FrameSetu-V2-Enquiries.md) · [Security](FrameSetu-V2-Security.md) · [Retention](FrameSetu-V2-Operations.md)

Customers can browse, compare, contact and enquire without creating an account. An optional account saves creators and gives a single private view of explicitly linked enquiries. Customer registration is free. There is no customer payment, creator role or staff access in this flow.

## 1. Entry points and screens

| Screen | Behaviour |
|---|---|
| Public home and profiles | Show Sign in and Saved. Visitors can use a local shortlist, compare up to three profiles and contact creators directly. No login wall. |
| Enquiry form | Offer Continue as guest or Sign in. Preserve the draft when switching. Explain what each selected business will see. |
| Guest receipt | Show the enquiry reference, tracking action and optional Save this enquiry to my account. Skipping registration leaves the guest receipt and tracking route available. |
| Customer sign-in | Enter mobile, receive OTP, verify and continue. Support resend, changing the entered number, retry and accessible error states. No account-existence hints before verification. |
| First visit after verification | Show account benefits, privacy notice and terms. Require an explicit Create account action. No automatic account on OTP verification. Name is optional for the account and required when submitting an enquiry. |
| Returning customer | Open My Enquiries or return to the intended page. Verify a new device before showing private history. Show clear empty, loading, failed and expired-session states. |
| Account settings | Manage name, verified number, recovery methods, devices, notification preferences, privacy requests and account closure. |

Allow only internal, validated return destinations. Do not put guest tokens, phone numbers or private details in return URLs. Keep unfinished enquiry details in the current form session rather than persistent browser storage. No automatic marketing or sharing consent.

## 2. Authentication and session rules

1. Use a dedicated customer authentication context. Normalize mobile numbers, verify the provider identity and consume a purpose-bound one-time challenge. Follow the shared OTP limits and resend controls in the security plan. Never reuse a creator, staff or guest challenge for customer login.
2. Create a customer account only on explicit acceptance. Use a stable internal customer ID. The phone is a verified contact that can change, not an identity key. Permit one active customer account per verified mobile. A creator can use the same number in a separate context.
3. Establish a private customer session with a server-side digest and host-only Secure, HttpOnly, SameSite cookie. Rotate the session after authentication or elevation. Use a 30-minute idle limit and 12-hour absolute limit. Provide sign-out and sign-out everywhere. Revoke the relevant sessions and clear private client state on logout.
4. Recognise a browser only through a revocable, expiring credential bound to the customer and security version. Do not rely on phone ownership alone to reveal historical data on an unfamiliar device. A new device gets a limited session until the customer approves through a previously verified device, an enrolled passkey or an independently verified recovery channel. A registered device never bypasses required fresh checks.
5. Offer an optional passkey or verified recovery email at registration. Explain recovery before saving private history. If all independent proofs are unavailable, use the reviewed recovery process. Do not let someone with only a newly acquired phone number enrol a replacement factor or claim old records.
6. Require fresh verification for linking an old enquiry, changing contact or recovery details, sensitive exports, closure and high-risk booking actions. For an ordinary active session, a valid customer login can satisfy phone verification for a new enquiry if recent and scoped to that submission. Otherwise request a fresh OTP. Always record recipient-specific sharing consent.

The customer and guest sessions use separate scopes. A customer sign-in cannot unlock an unrelated guest link. Sign-out from the customer area clears local customer and guest access on that browser. Creator and staff sessions remain separate.

## 3. Guest and account enquiries

**Guest submission.** Verify the phone, collect recipient consent, create the request and issue a request-scoped session. No customer account is created. A guest may recover the request using its reference and fresh verification of the currently authorised request contact.

**Signed-in submission.** Show the verified number and selected recipients before sending. Create the request and its customer link in the same transaction. Display “This enquiry will appear in My Enquiries.” Offer Continue as guest instead if the customer wants it kept separate. A guest-mode submission does not inherit an account link.

**Save a previous guest enquiry.**

1. Start from the receipt or private tracking page. Verify the exact enquiry and authenticate the customer account separately. Require fresh proof for the request and the account. A reference, forwarded link or matching number alone is insufficient.
2. Show the request reference, service and recipients. Ask “Save this enquiry to My Enquiries?” Explain that the account can then access replies, quotes and booking history. Do not change who receives customer details.
3. Verify that the currently authorised request phone and the account's verified contact match. A mismatch requires reviewed recovery rather than automatic transfer. Recheck request eligibility, consent and ownership. Reject withdrawn, erased or locked requests and requests linked to another account without exposing that account.
4. Atomically create one active link with the verified proofs, consent version and audit event. A retry by the same customer returns the same result. A competing claim cannot take ownership. Invalidate older guest sessions and tokens for that request. Issue a fresh scoped session if the customer chooses to continue as a guest.
5. Keep the original reference, recipient slots, quotes, booking outcomes and review history. Never create a duplicate enquiry. Guest tracking remains available through fresh verification of the authorised request contact. The account link never grants access to another request.

The customer may remove a link from My Enquiries. Explain that this removes account access only. Guest access, recipient sharing and an agreed booking follow their own rules. Removing a link does not permit a different account to claim the request. A later re-link requires fresh verification and the same authorised account or documented recovery.

## 4. Private dashboard

| Area | Actions |
|---|---|
| My Enquiries | View explicitly linked requests, creator replies, status, next actions and history. Filter open, booked and closed. |
| Saved creators | Save and remove public profiles across devices. Offer an explicit import of local favourites after login. Never upload local browsing history automatically. |
| Quotes | Compare current offers for a request, view prior versions and mark a preference. Selecting a quote does not create a booking. |
| Bookings and reviews | Confirm or dispute booking, amount and completion separately. One eligible review per booking. |
| Preferences and privacy | Manage reminders, withdraw recipient sharing, view active devices, request a copy or deletion and close the account. |

A saved business that becomes unavailable shows a neutral unavailable state. Hide private or withdrawn material. Keep the three-creator limit per enquiry regardless of the number of saved profiles. Do not reveal private creator notes, other customers, internal flags or moderation evidence. Use server-side ownership checks for every list, detail, download and action.

## 5. Recovery, number change and closure

- **Forgotten or lost phone.** Use an existing independent recovery factor and verify the replacement number. If unavailable, create a restricted support case with two independent reviewers and the existing recovery hold. Notify prior verified channels. Deny access if ownership cannot be established.
- **Number change.** Require fresh proof of the existing account and verification of the new phone. Revoke sessions, device credentials and obsolete tokens. Preserve the stable account ID and existing authorised links. Never change historical contact snapshots or expose the replacement number automatically. Ask separately before updating each active enquiry and its recipient-sharing permission. Suspend old-number recovery for affected requests until a new request contact is verified. An old phone holder cannot use a historical reference to regain access.
- **Preferences.** Account-level opt-out overrides reminders for linked requests. An opt-in cannot revive a withdrawn request-level permission. Guest requests retain their own preferences. Area alerts and marketing remain separate.
- **Closure.** Verify the customer again, explain the effect on active requests and offer a separate withdrawal or deletion request. Revoke sessions, device trust and account links. Delete saved profiles and account-only data under the retention policy. Preserve required audit and legal records in restricted storage. Closure does not cancel a booking. For retained active enquiries, offer separately verified guest tracking. Never reattach historical data to a new account automatically.

## 6. PostgreSQL structure

Customer identities are separate from creator and staff accounts. Use UUID keys, UTC timestamps, explicit foreign keys, restricted contact references and versioned consent. Keep the existing enquiries and booking records as the single source of truth.

| Record | Required fields and integrity |
|---|---|
| customer_accounts | id, optional display name, status, access_version, created_at, closed_at. Active, locked, closing or closed. |
| customer_identities | customer_id, provider issuer, subject, verified contact reference, verified_at, revoked_at. One active account per normalized phone digest within the customer context. Unique active provider identity in that context. |
| customer_sessions | customer_id, digest, audience, assurance level, access_version, issued_at, last_active_at, expires_at, revoked_at. Unique digest. No raw credentials. |
| customer_devices | customer_id, credential digest, security version, confirmed_at, expiry, last_used_at, revoked_at. No device fingerprint as proof of trust. |
| customer_recovery_methods | customer_id, method, protected verifier or provider reference, verified_at, revoked_at. Use the shared restricted recovery case workflow. |
| customer_enquiry_links | enquiry_id, customer_id, source, request proof reference, account proof reference, notice version, linked_at, revoked_at. One active link per enquiry. Retain historical binding to prevent reassignment by a new account. |
| customer_saved_profiles | customer_id, profile_id, saved_at. Unique pair. Recheck visibility on read. |
| customer_preferences | customer_id, purpose, channel, effective state, version and changed_at. Link to consent evidence. |
| enquiry_contact_access | enquiry_id, verified contact reference, access version, effective_at, revoked_at. One current recovery contact per request. Keep the original verified submission contact separate from current recovery permission. |

Use the existing verification challenge, recovery, consent, notification and audit records with explicit customer and guest subjects. Keep their purpose and audience separate. Never join a customer account to enquiries through phone, email or display name alone. For signed-in submissions and guest claims, lock the enquiry and verify account state, proof freshness and contact scope before committing the link. Enforce the link and audit event atomically. Protect private records with restricted runtime roles, scoped row policies and server-side checks.

## 7. Acceptance checks before release

- Browse, enquire and track without registering. An OTP used for a guest request cannot create a customer account or a staff session.
- Use the same phone as a guest, customer and creator. Verify that each session has only its intended rights. A customer cannot view a creator's inbox or approve a listing.
- Verify that signing in never imports earlier guest enquiries or device favourites. Saving one request does not reveal another request on the same number.
- Test a forwarded link, stale OTP, competing claim, duplicate submission, expired session, account switch, revoked device and recovery with a recycled phone number.
- Confirm that sign-out and account closure stop access from old links and caches. Only separately verified guest access for an eligible request may continue.
- Verify that removing an account link does not silently cancel a booking, revoke consent for unrelated recipients or create another enquiry.
- Test account-level opt-out, guest consent, active number changes, re-verification and the absence of customer details in logs, notifications and exports.
- Verify phone flows, keyboard access, error recovery and form preservation on Android and iOS.

[OWASP authentication guidance](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html) · [OWASP session management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) · [PostgreSQL constraints](https://www.postgresql.org/docs/current/ddl-constraints.html)
