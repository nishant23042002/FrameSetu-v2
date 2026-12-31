# FrameSetu-V2 | PostgreSQL design · Step 4 of 7

**Subscriptions, payment gateway, manual renewals and refunds · Commercial rules confirmed**

[Ownership](FrameSetu-V2-Database.md) · [Creator approval](FrameSetu-V2-Creator.md) · [Production pilot](FrameSetu-V2-Architecture.md)

## 1. Commercial rules

Confirmed — free registration, one free calendar month, then ₹999 per business per month. One business can offer all four active categories under the same subscription. Confirm the Artists launch terms before accepting payment. Customers browse and enquire for free. Creators and customers settle service bookings directly. FrameSetu collects only its own subscription fees.

**Confirmed checkout basis** — ₹999 excluding taxes. Store 99,900 paise as the base price. Advertise ₹999/month + applicable taxes and disclose any applicable fees before checkout. On the renewal screen show the base, each permitted customer charge, tax by component and total before the creator approves payment. Confirm GST status, tax treatment, invoice format and credit-note requirements with the accountant before activation. Keep a versioned breakdown on each order.

Gateway costs borne by FrameSetu are merchant expenses. Add a separate customer fee only if it is permitted under the merchant agreement and applicable payment method rules, approved and configured. Default to zero until confirmed. Never charge twice for the same fee. Recalculate on the server for the selected method; if the payable amount changes, require fresh confirmation before payment. Store base, fee, tax and total in integer paise and reconcile the exact total with Razorpay. Refund the full collected amount for an eligible full refund.

Use Razorpay Standard Checkout with one-time Orders, automatic capture and partial payments disabled. Each renewal requires a new affirmative checkout. No card mandate, saved card details, automatic debit or customer booking checkout. Enable only payment methods approved for the live merchant account. Keep gateway-specific details outside the subscription rules.

## 2. Trial and access

A verified business identity receives one trial across its lifetime. A phone change, new category, edited listing, suspension, ownership transfer or reapplication does not create a second trial. Reconcile duplicate business identities before first publication. Preserve the original trial when records are merged.

| Event | Result |
|---|---|
| Registration, submission or approval alone | No trial clock. Creator can work on the application and respond to review. |
| First eligible publication | In one transaction, record the publication and grant one trial. If either fails, neither takes effect. |
| Trial or paid period active | Public discovery, profile, contact and new leads are available only while all publication conditions hold. |
| Trial or paid period ends | Hide the listing and stop new enquiries immediately. Keep the dashboard, previous leads, replies, booking updates, history and renewal available. |
| Creator pauses the listing | Hide it immediately. The calendar continues. Allow resumption of the same eligible approved revision. |
| Admin suspends or revokes verification | Stop publication and block new checkout. A payment cannot override moderation. If payment arrives during a suspension, route it for review and refund if no period can be granted. |

Store UTC instants. Calculate calendar boundaries in Asia/Kolkata. Each period includes its start and excludes its end. Display the exact end time with IST, including the last effective day. Check eligibility at read and enquiry time even when a background job fails.

**Month-end example.** A first publication on 31 December 2026 at 10:00 IST starts a trial ending 31 January 2027 at 10:00 IST. A renewal paid on 20 January begins at the trial end and runs until 28 February at 10:00 IST. The next consecutive month ends 31 March at 10:00 IST. Keep the original day and time as the anchor and clamp only months that lack the day.

**Late renewal.** If coverage has lapsed, start a new monthly anchor when the server confirms the captured payment and grants access. Never backdate a paid period into an inactive gap. If confirmation is delayed, show the actual start and end on the receipt. An early renewal preserves all unused time. A verified capture arriving after expiry starts a full month when access is restored.

**Proposed limit.** Allow one future paid month at a time. When the next month is already paid, show its dates and prevent another checkout. Do not sell a second overlapping period. No grace period or automatic extension for a pending payment. Staff can grant a documented service credit for an outage through a separate audited decision.

## 3. Creator renewal journey

The dashboard shows trial or paid status, exact expiry, next period if prepaid, ₹999 base plus applicable charges, payment history, receipts, refunds and support. Show reminders seven days and one day before expiry and once at expiry, using permitted channels. Stop reminders when a future paid period exists or the business is closed. Show in-app notices independently of message delivery.

1. The owner selects Renew. Recheck ownership, publication eligibility, current coverage, future periods and unresolved payment attempts. Require fresh authentication for sensitive actions.
2. Show the exact payable amount, itemised tax and fee breakdown, expected coverage dates, refund terms and a Pay button displaying the final total. If already expired, explain that the month starts on confirmed activation.
3. Reserve a local order under a business lock and a unique retry key. Create the corresponding Razorpay order on the server. Bind it to the verified business, owner, amount, currency, plan version and intended period. Use a unique merchant reference. Reuse the open order on repeated clicks.
4. Open Standard Checkout. A closed window means the customer left checkout. An authorised payment means bank approval is pending capture. Neither proves renewal. Show “Checking payment” and a status refresh route.
5. Verify checkout signature against the server's original order ID. Independently verify the gateway payment and order, live account, currency, amount, captured status and refund state. Handle signed webhooks and an authenticated gateway lookup. A browser callback, screenshot or transaction reference alone cannot activate access.
6. Under a business lock, check current coverage and eligibility again. Record the verified payment, allocate a single period, create receipt data, close the order and enqueue confirmation in one database transaction. Revalidate publication and invalidate stale visibility caches.
7. Show the receipt, amount, payment reference, coverage dates, next renewal and support route. Keep merchant settlement status separate. Do not wait for bank settlement to grant a verified captured payment.

## 4. Failure and reconciliation

| Case | Required behaviour |
|---|---|
| Abandoned checkout | Let the owner resume the same unpaid order after checking provider status. Never label a close action as a payment failure. |
| Failed attempt | Show a safe retry when the gateway confirms no unsettled attempt. A later capture must still be reconciled. |
| Debited but pending | Show the existing reference and status. Block duplicate checkout while the outcome is uncertain. Recheck through the provider and offer support. |
| Order creation timed out | Keep the reservation in an unknown state. Reconcile by merchant reference before retrying. Never assume the gateway did not create an order. |
| Webhook arrives before browser callback | Process the verified event. The callback reads the same result. |
| Duplicate or out-of-order notifications | Verify the raw-body signature, persist the event and deduplicate by gateway event ID. Also deduplicate the business effect by payment and order IDs. A late failure cannot undo a verified capture. |
| Two charges for one month | Preserve the first valid allocation. Record the extra capture separately and refund the duplicate to its source. No extra month or credit without consent. |
| Amount, order, account or currency mismatch | Hold for finance review without granting access. Never use an unverified amount to calculate a refund. |
| Capture after ownership transfer or order supersession | Check the original purchase and current eligibility. Do not transfer a charge to another business. Refund an unapplied capture after reconciliation. |
| Missing notification | Reconcile unresolved payments and refunds with the gateway, alert staff on overdue items and compare daily transactions, refunds, fees and settlements. |

Use separate test and live credentials. Verify webhook signatures before accepting events. Persist accepted events durably before returning success. Do not hold database locks across remote calls. Store only necessary provider fields and protected evidence, excluding credentials and full payment instrument details.

## 5. Confirmed refund policy

**Stopping renewal requires no cancellation request.** The creator can simply let the paid period end. A refund is a separate request. Explain the terms before payment and make the request available from payment history.

| Situation | Proposed outcome |
|---|---|
| Duplicate charge or verified capture that cannot be applied | Full refund of the affected charge. Keep any valid coverage intact. |
| Prepaid month has not started | Allow a full refund on request. Preserve the active trial or earlier paid period. |
| Paid month already started | No automatic change-of-mind refund. Review billing errors, service failures, applicable consumer rights and exceptional cases. |
| FrameSetu service failure | Finance reviews the affected interval. Offer a documented full or partial refund or an agreed service credit. Never issue both for the same loss without an explicit decision. |
| Creator pauses, hides a listing or stops using it | No automatic refund or clock reset. Keep the original expiry. |
| Payment dispute or chargeback | Open a dispute, preserve evidence and prevent duplicate refunds. Review the affected period separately. Reconcile the final result with the gateway. |

A verified owner selects a payment, reason and optional evidence. Show the refundable balance, effect on coverage, status and support reference. For a prepaid cancellation, lock the future period against activation when the request qualifies before its start. If the refund fails, keep the case open for finance resolution. Do not silently consume the cancelled month.

Use normal source refunds through Razorpay. Refund to the original payment method. Record requested, approved, submitted, processing, processed or failed states. Show the provider reference and estimated timing when available. A submitted refund is not proof that funds reached the bank. Do not promise a fixed arrival day.

Reserve the refundable amount under lock. The sum of pending and processed refunds cannot exceed the capture. Use one stable refund idempotency key and unchanged payload for retries. If a request times out, reconcile before sending another. Require a named finance decision and reason for exceptions. Do not allow a staff member to approve their own refund.

**Access after refund.** A duplicate never had a period. A full refund of a future period cancels that period only. An approved full refund of an active period ends its remaining access at the documented effective time. Preserve historical dates and earlier periods. A partial refund leaves dates unchanged unless a separate reviewed adjustment specifies otherwise. Record refund failure and restore or compensate access through an audited decision where appropriate.

## 6. PostgreSQL logical records

Use UUID primary keys, UTC timestamps, integer paise, INR, foreign keys and immutable financial facts. Separate provider states from internal decisions. Avoid a single mutable subscription status as the source of truth.

| Record | Core data and integrity |
|---|---|
| plan_versions | Plan code, version, calendar duration, base price, currency, tax and fee configuration, effective dates and terms version. Preserve old versions. |
| billing_accounts | One per business. Verified business identity, billing name, optional tax details, current month anchor and access version. Keep private. |
| trial_grants | Verified identity, business, first publication, grant time and period. Unique verified identity and business. |
| renewal_orders | Business, initiating owner, plan snapshot, expected amount, currency, intended start, retry key, merchant reference, gateway order ID and state. One unresolved order per business. Unique provider order ID within merchant and mode. |
| payment_attempts | Order, gateway payment ID, captured amount, status, method label, timestamps and reconciliation state. Unique provider payment ID within merchant and mode. Multiple attempts may belong to one order. |
| entitlement_periods | Business, source, start, end, anchor, effective termination and reason. One paid allocation per order and payment. Require positive duration and no overlapping effective periods per business. |
| gateway_events | Merchant, mode, external event ID, event type, received time, verification result, protected payload reference and processing state. Unique accepted event ID per merchant and mode. |
| refund_cases, refunds | Payment, reason, actor, decision, reserved amount, provider refund ID, retry key, status and timestamps. Enforce the refundable balance under a payment lock. |
| disputes, billing_adjustments | Provider case, evidence reference, outcome, access effect, reason and approving actor. Keep manual credits separate from paid months. |
| billing_documents | Payment or refund reference, document kind, immutable numbering, amount, tax breakdown and issue time. Receipt, applicable invoice or credit note. |
| billing_events, reconciliation_runs | Actor, business, event, external reference, timestamp, outcome, outstanding mismatch and resolution. Preserve audit history. |

Use PostgreSQL exclusion constraints with btree_gist on business and effective time ranges to prevent overlap. Confirm extension availability with the database host. Preserve original period bounds and exclude cancelled future periods from effective coverage. Use a partial unique index for unresolved checkout. Enforce the one-future-month rule under a business lock at order creation and allocation. A current-time predicate cannot be a static uniqueness rule. Derive active, trial, expired and scheduled states from time and valid periods. Track payment disputes separately. Keep signed provider evidence, accounting records and access history under an approved retention policy.

## 7. Production release checks

- Activate the merchant account, confirm settlement details, approved payment methods, live keys, webhook endpoint, capture settings, tax handling and public refund terms.
- Verify registration, manual approval, first publication, one free month, early renewal, expiry, late renewal and month-end handling. Test concurrent approvals and repeated checkout clicks.
- Exercise failed, authorised, captured, delayed, duplicate, mismatched and out-of-order events. Test provider downtime, webhook replay, lost callbacks and reconciliation.
- Test prepaid cancellation, full and partial refunds, timeout retry, dispute handling and correct period impact. Verify that one refund never affects unrelated coverage.
- Perform a controlled live payment and source refund with an authorised test business. Reconcile the actual order, payment, receipt, refund, settlement and public listing. Keep test records out of business performance reports.
- Verify permissions for creator, support and finance. Keep service booking values out of subscription revenue. Report captures, refunds, net collections, fees and settlements separately.

## 8. Confirmed decisions

1. Razorpay Standard Checkout, one-time payment orders, one prepaid month maximum and no automatic debit.
2. ₹999 excluding taxes, with applicable charges and the final total presented before payment. Tax and invoice treatment require accountant confirmation.
3. Full refunds for duplicate or unapplied charges and unused future periods. Review active-period exceptions individually.

Continue to [Step 5 — Guest access, enquiries, quotes, booking verification and consent](FrameSetu-V2-Enquiries.md). This document specifies behaviour and records. It does not activate a merchant account or execute payments.

[Standard Checkout integration](https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps) · [Webhook verification](https://razorpay.com/docs/webhooks/validate-test) · [Refunds](https://razorpay.com/docs/payments/refunds) · [Normal refund API and retry keys](https://razorpay.com/docs/api/refunds/create-normal) · [CBIC invoice rules](https://cbic-gst.gov.in/gst-invoice-rules.html) · [PostgreSQL range constraints](https://www.postgresql.org/docs/current/rangetypes.html)
