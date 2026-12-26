# FrameSetu-V2 | PostgreSQL database design

**Step 1 of 7 · Identity, businesses and access · Ownership confirmed** 

Confirmed platform decisions include PostgreSQL, a live production pilot, three active categories, manual creator verification and one free month followed by ₹999/month. The table design below is a proposal. No migrations or provider integrations are part of this review.

## 1. Ownership model

A person signs in. A business owns the listing, subscription, portfolio and lead history. A customer can enquire as a guest or use an [optional customer account](FrameSetu-V2-Customer.md). A staff member receives specific permissions. A public profile is a reviewed representation of a business.

Confirmed launch rule. One active owner per business, one actively owned business per creator account. An individual artist counts as a business. A studio that offers photography and film has one listing, one inbox and one subscription. Team size is descriptive. Staff access to a studio requires a future explicit membership.

```mermaid
erDiagram
    ACCOUNTS ||--o{ AUTH_IDENTITIES : authenticates
    ACCOUNTS ||--o{ VERIFIED_CONTACTS : verifies
    ACCOUNTS ||--o{ BUSINESS_MEMBERSHIPS : holds
    BUSINESSES ||--o{ BUSINESS_MEMBERSHIPS : authorises
    ACCOUNTS ||--o{ STAFF_ROLE_GRANTS : receives
    ACCOUNTS ||--o{ ACCESS_EVENTS : performs
    BUSINESSES o|--o{ ACCESS_EVENTS : affected
```

The diagram shows creator and staff relationships. Customer identities and sessions are separate. Guest access is scoped to an enquiry. A customer account gains access through a verified request link, never a phone-number join.

## 2. Logical tables

Use UUID primary keys, UTC instants with PostgreSQL timestamptz, and explicit foreign keys. Required fields are non-null unless identified as optional. IDs survive edits. Store event dates as local dates when a time is irrelevant. Use integer minor units and ISO currency codes for payments.

| Table | Fields | Rules |
|---|---|---|
| accounts | id, full_name, status, access_version, created_at, updated_at | Active, locked or closed. Increment access_version on sensitive changes to revoke existing sessions. A name is private by default. |
| auth_identities | id, account_id, issuer, subject, linked_at, revoked_at (optional) | Unique issuer and subject pair. Map the managed provider's stable identity to the internal account. A phone number is never the primary key. |
| verified_contacts | id, account_id, kind, value_ciphertext, lookup_digest, verified_at, revoked_at (optional) | Store verified private phone or email. Normalise before computing a keyed digest for lookup. Restrict active verified phone ownership to one account. A public business number needs separate permission and publication review. |
| businesses | id, operating_status, created_at, updated_at | Enabled, suspended or closed. This controls operation independently of approval and payment. Business names and public details belong to reviewed profile revisions. |
| business_memberships | id, business_id, account_id, role, granted_at, ended_at (optional) | Owner only at launch. Partial unique indexes enforce one current owner per business and one current ownership per account. Retain previous memberships. |
| staff_role_grants | id, account_id, role, granted_by, granted_at, revoked_at (optional) | Reviewer, support, finance or platform owner. Require MFA and a current grant. Unique active account and role pair. Record the initial owner bootstrap as a controlled deployment event. |
| access_events | id, actor_account_id (optional for system events), actor_kind, business_id (optional), action, target_type, target_id, occurred_at, reason_code, request_id | Append-only history for grants, revocations, sensitive reads, ownership changes and overrides. Capture identifiers and reasons, never raw credentials or customer contact details. |

The identity provider owns OTP delivery and credential verification. The application checks the verified issuer and subject, current account, access version and relevant permission on each protected operation. No OTP values are stored in these tables. A provider session alone grants no staff privileges.

## 3. Permissions

The [final login and permission matrix](FrameSetu-V2-Security.md) governs all roles, including developer access and new-device checks. The table below summarises the application roles.

| Actor | Access |
|---|---|
| Public visitor | Approved public fields and eligible content only. No private identity data. |
| Guest | A specific enquiry after verification. A public reference alone grants no access. |
| Customer | Optional mobile login. Manage own saved profiles, linked enquiries, quotes, bookings, reviews and preferences. No creator or staff rights. |
| Creator owner | Own business, draft revisions, assigned enquiries, quotes, booking records and renewal. Cannot grant staff roles or approve a listing. |
| Reviewer | Assigned review evidence and moderation decisions. Cannot approve a business they own or control. |
| Support | Case-specific contact access, disputes and recovery. Cannot impersonate a customer or grant subscription time. |
| Finance | Subscription orders, reconciliation and refunds. No general access to customer enquiries. |
| Platform owner | Staff grants, catalogue and market management, aggregate reports and operational oversight. Sensitive actions require fresh authentication and an audit event. |
| Developer | Separate workforce login and MFA. Staging by default. Independently approved, time-limited production incident access only. No application admin role. |

Use separate staff and creator sessions with a recorded active context. An admin who is also a creator must switch context. Protect against self-review using the account and business relationship, including disclosed conflicts. Authorisation is checked on the server and reinforced by database policies for business-scoped records. Use a non-owner runtime role without row-security bypass. Set verified actor context locally for each transaction, including pooled connections. Missing context must deny private access. Restrict writes and sensitive fields separately. Keep migration credentials separate.

## 4. Changes and failure cases

- **Registration.** Verify phone, create or resolve the account, create the business and ownership together. Retrying a registration returns the existing draft. No trial or public visibility is created.
- **Phone change.** Require fresh authentication and verification of the new number. Revoke the old contact and sessions. A new phone cannot automatically inherit an existing account. Lost-phone recovery requires staff review and an audit trail.
- **Ownership transfer.** Verify the incoming owner and authorisation from the current owner or an independently reviewed recovery case. Lock the business row, end the old membership, create the new one, invalidate old access and record the event in one transaction. Preserve the business ID, trial and booking history. Block old private leads until the customer explicitly authorises the new owner for each assignment. Recheck contact permissions before publication.
- **Suspension.** Locking an account stops that person's access. Suspending a business stops public discovery, contact and new leads. Keep an authorised appeal and support path. An expired subscription independently ends public eligibility while allowing the same authorised owner to service existing leads.
- **Duplicate registration.** Flag matching evidence for human review. A new account or business ID alone cannot establish eligibility for a second trial. Record the verified business identity and duplicate resolution in step 3, then bind the trial to that identity in step 4.
- **Privacy.** Keep customer contacts, staff evidence and creator login details separate from public data. Define retention and deletion before launch. Preserve necessary financial and audit records while removing personal data when retention ends.

## 5. Review checks

1. Concurrent registration attempts leave exactly one active owner and one business for the same account.
2. A revoked owner loses access immediately, including from an old session. A transfer preserves the original business and trial.
3. A founder with reviewer privileges cannot approve their own profile. Another authorised reviewer can.
4. A user changing a business ID cannot read or modify another creator's leads. A pooled connection never carries the previous actor's permissions.
5. A public profile cannot expose the verified login number through an API response, search result, page metadata or media URL.

**Confirmed.** A creator account owns one business with multiple categories. The business has one trial and subscription regardless of how many services it offers.

Continue to [Step 2 — Categories, services, styles and locations](FrameSetu-V2-Catalogue.md) or see the [production pilot architecture](FrameSetu-V2-Architecture.md).

[PostgreSQL constraints](https://www.postgresql.org/docs/current/ddl-constraints.html) · [Partial indexes](https://www.postgresql.org/docs/current/indexes-partial.html) · [Row security](https://www.postgresql.org/docs/current/ddl-rowsecurity.html)
