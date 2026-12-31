# FrameSetu V2 | Integration contracts

Follow the [implementation plan](FrameSetu-V2-Implementation-Plan.md) and [security invariants](FrameSetu-V2-Security.md). All hosted integrations require independent environment credentials and verified residency. Keep local tools isolated. No provider account is assumed ready.

| Boundary | Contract |
| --- | --- |
| Hosting | Vercel Pro bom1, Node.js route handlers call server-only functions directly. Pin origins and protect the staff host separately. Cloudflare Free DNS after reviewed DNS cutover. Keep the canonical redirect and deploy protection. |
| Data | PostgreSQL 18, prefer Mumbai and use Singapore after documented review. Use TLS with hostname verification, restricted pooled runtime identities and direct migration and recovery identities. Set transaction-local scope, enforce RLS and measure connection limits. |
| Recovery | Daily encrypted pg_dump to an independent private R2 bucket, 30-day expiry, restore drills and independent journals. Require verified India storage for independent recovery copies. |
| Login | 2Factor custom SMS codes, approved DLT entity, sender and purpose templates. Retain keyed proofs, single-use challenge scope, five-minute maximum, device checks and independent MFA. Verify provider receipts, limits and abuse handling. |
| Bot protection | Cloudflare Turnstile Free, server-validated action and hostname, replay denial and separate database throttling. Keep guest browsing and shortlist OTP-free. |
| Staff | Named workforce gate, invitation, user-verified passkey, per-action proof and independent recovery. Keep developer and deployment identities separate. |
| Media | Private R2, encrypted verification material, quarantine and screening. Sharp derivatives only through an authorising Worker. Check every read against the current record. No durable public origin URL. |
| Jobs and email | PostgreSQL transactional outbox, bounded Vercel Cron, lease fencing, retries and manual reconciliation. SES Mumbai primary. Optional Resend only by explicit configuration and jurisdiction review. Validate sender, SPF, DKIM, DMARC, bounces and complaints. |
| Billing | Razorpay Standard Checkout, manual one-time renewals, verified captures and signed webhooks. Preserve refunds, reconciliation, tax disclosure and suspension rules. |
| Secrets and operations | Host-managed scoped secrets and authenticated encryption. Rotate identifiers and keys with a tested recovery path. Redacted monitoring, alerts, independent incident access and revocation records. |

Separate vendor references from internal IDs. Use validated inputs, scoped transactions, immutable snapshots and audited state transitions. Store no OTP, card details, raw contact values or provider secrets in telemetry. Recheck access, consent and retention before delivery. A failed message cannot undo a saved enquiry. Retain durable delivery and payment evidence across rollback. Keep direct customer and creator contact outside tracked bookings.

[Costs](FrameSetu-V2-Cost-Plan.md) · [Deployment gates](../runbooks/framesetu-v2-production-readiness.md) · [TRAI](https://www.trai.gov.in/advice-to-senders) · [Turnstile](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/) · [Razorpay](https://razorpay.com/docs/webhooks/validate-test/)
