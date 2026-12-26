# FrameSetu-V2 | Step 2 of 3 — Integrations and monthly budget

**Planning baseline · RDS Mumbai, Vercel Pro, AWS Lambda, Razorpay and MSG91 confirmed · No purchases, setup or deployment**

[Core stack review](FrameSetu-V2-Tech-Review.md) · [Cost constraints](FrameSetu-V2-Cost-Plan.md) · [Database comparison](FrameSetu-V2-India-Database-Costs.md) · [Security](FrameSetu-V2-Security.md)

The selected database is Amazon RDS PostgreSQL db.t4g.micro in Mumbai (ap-south-1), with db.t4g.small as the upgrade path. Vercel Pro is the recommended single fixed platform subscription. All other services use free allowances, open-source libraries, prepaid usage or metered billing. Costs are a planning estimate, not a provider invoice. No account access or merchant eligibility has been verified.

## 1. Integration decisions

| Integration | Pilot design | Monthly cost basis |
|---|---|---|
| Website and dashboards | Vercel Pro, one deploying seat, Next.js in Mumbai (bom1). Public pages, guest and optional customer access, creator dashboard and protected staff origin. Separate preview environment with synthetic data. | $20 including $20 eligible usage credit. No second deployment seat, paid add-ons or dedicated IP. Check capacity and opt-in billing features. |
| PostgreSQL | RDS db.t4g.micro, PostgreSQL 17 baseline, Single-AZ Mumbai, 20 GiB gp3, encrypted private subnets. Confirm version and extension availability. Upgrade to db.t4g.small after sizing tests or sustained pressure. | $15.33 compute + $2.62 storage = $17.95. 730 hours. No reserved commitment. |
| Backups and recovery | 30-day automated RDS backups, point-in-time recovery, deletion protection, alert on restore lag. Keep snapshots, logs, exports and recovery copies inside India. Protect independent withdrawal and payment evidence. | $0 additional RDS backup storage in the model, assuming retained backups stay within 20 GiB regional allowance. Excess billed separately. |
| Private database path | Vercel server functions use short-lived AWS OIDC credentials scoped to the production project and environment. Invoke named Lambda operations inside the Mumbai VPC. Verify the user session and role there. | No public RDS endpoint, permanent NAT, paid proxy or Vercel Static IP. Lambda metered by invocations and duration. |
| Background processing | PostgreSQL transactional job records, AWS Lambda workers and EventBridge Scheduler for due work and recovery. Use a post-commit wake-up and bounded retries. Separate private database work from external message/payment calls. | $0 incremental in the model within free allowances. No permanent worker, Redis or separate queue subscription. |
| SMS and OTP | MSG91 confirmed for login. Use SendOTP and Verify OTP APIs for India. Obtain DLT sender and template approvals for OTP, service messages, booking verification and consented reminders. | ₹0.25 per chargeable SMS segment at the published entry slab. Model 2,000 segments/month = ₹500 consumed before tax. Confirm credit packs, expiry and route-specific fees. |
| Identity | Application-owned, server-verified sessions in PostgreSQL. MSG91 verifies mobile possession. SimpleWebAuthn for passkeys and otplib for authenticator codes. Use independent staff MFA, new-device checks and separate account contexts. | No identity subscription. Review, maintenance and implementation effort remain. No custom cryptography or raw OTP storage. |
| Email | Amazon SES in Mumbai for recovery email, verified transactional email and operational notifications. Configure verified domain, DKIM, SPF, DMARC, bounce handling and production sending approval. | $0.10 per 1,000 recipients. 500 plain messages = $0.05. No dedicated IP or paid deliverability package. |
| Payments | Razorpay Standard Checkout, one-time Orders, automatic capture, signed webhooks, refunds and reconciliation. No automatic debit. | Standard domestic fee 2% plus GST on the fee. Count successful collections separately. No recurring gateway subscription. |
| Media | Private S3 in Mumbai, separate originals, derivatives and evidence. Short-lived scoped uploads, Sharp processing, malware screening and permission-checked serving. | $0.59 example for 20 GB, 10,000 writes and 100,000 reads. Actual transfer and versioning usage can increase cost. |
| Encryption and service credentials | AWS-managed storage encryption and one customer-managed Mumbai KMS key for application envelope encryption. Separate credentials, restricted roles and managed secrets. Use standard Parameter Store where appropriate. | $1/month for one customer-managed key, subject to request volume and future key rotation charges. No long-lived personal keys. |
| Bot protection | Cloudflare Turnstile Free on abusive or high-risk flows. Validate each challenge server-side in addition to rate limits. | $0 in the proposed tier. No paid bot subscription. |
| Monitoring and incident alerts | CloudWatch metrics, restricted logs, alarms and AWS notifications. Check public availability, queue health, abnormal OTP spend, payments, restore lag and security events. | Budget $1.36 as a shared monitoring, network and metered-usage reserve. It is an allowance, not a quoted service rate. Retained logs can exceed it. |
| Infrastructure access | AWS IAM Identity Center with named accounts, MFA and independently approved, time-limited production incident roles. Separate Vercel deployment identity and review. | IAM Identity Center has no additional fee. No application admin privileges from infrastructure login. |
| Search and location | PostgreSQL catalogue, place aliases, coverage and indexes. Curated place records and explicit customer selection. | Included in database usage. No paid maps, geocoding, or external search provider. |
| Analytics and reports | First-party aggregate events, PostgreSQL reports, restricted exports and redacted operational logs. | Included in database and application usage. No third-party tracking pixels on private pages. |
| WhatsApp and calls | Creator-approved direct WhatsApp and telephone links. No automated WhatsApp messaging in the pilot. | No WhatsApp Business API subscription or template charges. SMS handles approved reminders. |
| Domain and DNS | Confirm ownership and renewal of the existing domain, configure DNS, TLS, domain email and sender records. | No new domain assumed. Add the actual registrar renewal divided by 12 for a monthly reserve. Mailbox hosting, if required, is separate from SES. |
| Delivery and testing | Reviewed release pipeline, isolated staging, local PostgreSQL with synthetic fixtures, dependency checks, Vitest and Playwright. Deploy through one authorised Vercel seat. | No additional subscription assumed. Verify source-control, build-minute and independent review limits before choosing a CI provider. |

## 2. Integration boundaries and failure handling

**Database and identity.** Store verified account and guest identities independently. The OTP provider is a verification service, not the source of permissions. Use purpose-bound challenges with five-minute expiry, limited attempts, resend controls and one-time consumption. Use the SendOTP API rather than the widget because the documented widget minimum is 15 minutes. Never expose provider credentials. Redact sensitive request URLs and responses from application logs, monitoring and error reporting. Verify overlapping OTP requests for one number cannot cross guest, creator and customer contexts.

**Second factors.** Require independent verification for new creator devices and sensitive account changes. Staff use MFA with passkeys preferred. A new customer device cannot see old private history after SMS alone. A customer can use an existing trusted device, passkey or previously verified recovery channel. If those are unavailable, require reviewed recovery. Keep customer accounts optional. A guest link alone grants no access.

**Jobs and private connectivity.** Keep the durable job in the same transaction as the business event. A fast post-commit signal wakes a worker. EventBridge runs a periodic recovery sweep for missed signals. A private Lambda function claims work via a lease. An authorised non-VPC sender performs external calls and submits the outcome via a separate scoped operation. Recheck consent and state before sending. A private database function needs no outbound internet access. Use an S3 gateway endpoint where appropriate. No generic SQL proxy. Set explicit concurrency and connection limits before load testing.

**Payment and SMS failure.** Distinguish saved enquiries from successful message deliveries. Verify signed provider callbacks and reconcile uncertain outcomes before retry. Only a verified captured payment can grant a paid period. Never activate a suspended business through billing. An expired but eligible listing can renew. Do not store raw OTP, card details, private contact values or credentials in telemetry.

**Media and recovery.** Use approved image derivatives and permission checks before delivery. No public S3 bucket or permanent origin link. Strip metadata, validate size and type, quarantine uploads and keep evidence restricted. Require India-only database snapshots, restore destinations and exported recovery records. Verify that a restore does not reactivate withdrawn work or replay notifications. Confirm backup lag and timed recovery before launch.

## 3. Monthly budget model

Illustrative month, no promotional offers. Assumptions: 730 hours, ₹93/USD planning rate, 18% illustrative GST, 20 GiB database plus up to 20 GiB retained backups, 20 GB S3, 10,000 write-class and 100,000 read requests, 500 emails, 2,000 SMS segments, one KMS key, one Vercel deploying seat. No paid second seat, public database endpoint, paid static IP, standby instance, separate persistent staging database or fixed-price add-on.

| Line | Before tax |
|---|---:|
| Vercel Pro | $20.00 |
| RDS micro compute and storage | $17.95 |
| S3 storage and requests | $0.59 |
| AWS KMS key | $1.00 |
| SES email | $0.05 |
| Monitoring, data transfer, provider requests and unexpected usage allowance | $1.36 |
| Lambda, Scheduler, IAM Identity Center, Turnstile and authentication libraries | $0 incremental in scenario |
| **USD subtotal** | **$40.95** |
| SMS consumption | **₹500** |

S3 example: 20 × $0.025 + 10 × $0.005 + 100 × $0.0004 = $0.59. The S3 Mumbai rates are indicative third-party figures. RDS costs use the prior Mumbai estimate. Assume AWS transfer remains inside eligible account-level allowances and Vercel usage stays within allowances and credit. The monitoring/network reserve is not a guaranteed cap.

**Monthly pilot budget before payment processing** — ($40.95 × ₹93) + ₹500 = ₹4,308.35 before taxes. At an illustrative 18% on all lines, **₹5,084/month**. Actual billing currency, exchange rate, Indian taxes and provider terms vary.

| Captured renewals in a month | Gateway costs including fee GST | Total pilot estimate |
|---|---:|---:|
| 0 | ₹0 | ₹5,084 |
| 10 | ₹278 | ₹5,362 |
| 20 | ₹556 | ₹5,640 |
| 50 | ₹1,391 | ₹6,475 |

Example assumes a ₹999 subscription plus illustrative 18% tax and no extra creator fee. Razorpay charges 2% of the collected ₹1,178.82 plus illustrative 18% GST on that fee, approximately ₹27.82 per payment. The tax on the subscription is not an operating expense in this table. Verify actual tax treatment with the accountant. Ignore promotional offers unless activated. Do not automatically pass gateway costs to creators.

**Upgrade effect.** RDS small adds $15.33/month for compute, or roughly ₹1,682 with the illustrative tax rate. The baseline becomes about ₹6,766/month before payment fees. Upgrade after testing memory, CPU credits, connection saturation, query latency and restore time.

**Cash due at setup.** MSG91 lists ₹5,000 plus GST for DLT principal entity registration, or ₹5,900 at 18%, subject to operator confirmation. Check whether an existing registration is reusable, how validity and renewals work, and any template charges. Its published 5,000-message example costs ₹1,250 plus GST, or ₹1,475. This is a prepaid balance rather than additional monthly consumption. Confirm whether SMS and OTP share credits before funding. If a single pack covers both, illustrative registration and first pack total ₹7,375. Do not count a prepaid pack twice.

**Excluded from the baseline.** Actual domain renewal, external mailbox, additional CI/build use, paid monitoring/support, excess storage, backup or network charges, additional SMS, extra Vercel seats, standby database, longer log retention and incident labour. No temporary free-trial assumption. A separate paid staging database would be an extra metered cost. Use ephemeral synthetic staging resources and budget a representative restore drill separately.

## 4. Production gates and spending controls

- Validate all accounts, production sender routes, consent templates, merchant eligibility, actual tariffs, tax treatment and domain ownership. Do not start a merchant or SMS subscription automatically.
- Confirm Vercel commercial terms and exact project/region settings. Disable automatic paid seat assignment. Use alerts for spend, SMS balances, provider usage and unusual access. Do not let a budget cutoff silently disable booking verification or recovery.
- Keep production and test credentials isolated. Verify the private network, scoped AWS identity, database access policies, secrets, webhook signatures and cache withdrawal on the actual deployment.
- Prove OTP expiry, resend and challenge limits, new-device protection, separate role sessions and recovery. Validate failure behaviour before accepting customer records.
- Measure database connection headroom, CPU credits and response times. Verify recovery within 15 minutes of lost changes and four hours to restore core service. Single-AZ has no automatic standby failover.
- Check the first bill against the scenario and review usage monthly. Keep a named escalation owner for service incidents, security alerts, reconciliation and recovery. Managed hosting reduces routine work; it does not eliminate maintenance.

## 5. Status and next step

RDS micro, Razorpay, Vercel Pro hosting, AWS Lambda for private database access and background jobs, and MSG91 for login are confirmed. No subscription should be purchased during planning. MSG91, SES, security libraries and operating costs must be validated against real accounts before launch. Continue to [Step 3 — Project structure and build order](FrameSetu-V2-Project-Structure.md).

### Sources

[Vercel Pro](https://vercel.com/docs/plans/pro-plan) · [Vercel commercial terms](https://vercel.com/legal/terms) · [Vercel Mumbai pricing](https://vercel.com/docs/pricing/regional-pricing/bom1) · [AWS federation](https://vercel.com/docs/oidc/aws)

[Amazon RDS pricing](https://aws.amazon.com/rds/postgresql/pricing/) · [Mumbai RDS rate estimate](https://instances.usage.ai/aws/rds/region/ap-south-1) · [Mumbai storage estimate](https://hostethical.com/blog/saas-hosting-india) · [RDS backup allowance](https://aws.amazon.com/rds/faqs/) · [RDS engine support](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.DBInstanceClass.Support.html)

[Lambda](https://aws.amazon.com/lambda/pricing/) · [EventBridge Scheduler](https://aws.amazon.com/eventbridge/scheduler/) · [S3](https://aws.amazon.com/s3/pricing/) · [Mumbai S3 estimate](https://www.znetlive.com/blog/akamai-object-storage-vs-amazon-s3-for-indian-isvs/) · [CloudWatch](https://aws.amazon.com/cloudwatch/pricing/) · [KMS](https://aws.amazon.com/kms/pricing/) · [SES](https://aws.amazon.com/ses/pricing/) · [IAM Identity Center](https://aws.amazon.com/iam/identity-center/faqs/)

[MSG91 OTP](https://msg91.com/in/pricing/otp) · [SMS pricing](https://msg91.com/in/pricing/sms) · [OTP expiry](https://msg91.com/help/sendotp/what-is-the-maximum-and-minimum-otp-expiry-time) · [DLT registration](https://msg91.com/help/dlt-registration-in-india/dlt-faqs) · [TRAI sender guidance](https://www.trai.gov.in/advice-to-senders)

[SimpleWebAuthn](https://simplewebauthn.dev/docs/) · [otplib](https://github.com/yeojz/otplib) · [Turnstile](https://developers.cloudflare.com/turnstile/plans/) · [Razorpay pricing](https://razorpay.com/blog/razorpay-payment-gateway-pricing-explained/) · [AWS India GST](https://aws.amazon.com/tax-help/india/)
