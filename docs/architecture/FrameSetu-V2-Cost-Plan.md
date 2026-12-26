# FrameSetu-V2 | Cost and maintenance constraints

**RDS micro in Mumbai confirmed · No purchases, account activation or implementation**

The [Step 2 integration budget](FrameSetu-V2-Integrations.md) supersedes the earlier provider shortlist and cost scenarios below. The confirmed starting instance is db.t4g.micro, with db.t4g.small as the upgrade path.

Target free allowances or usage-based billing, with Vercel Pro as the only optional fixed platform subscription. Keep the production pilot's security, review, payment and recovery requirements. Provider pricing is a public reference, not a merchant quote. Check availability, taxes, region, current limits and account terms before procurement.

## 1. Hosting options

| Option | Cost model | Trade-off |
|---|---|---|
| Recommended for low operational effort — Vercel Pro | $20/month for one deploying seat, with $20 monthly usage credit. Additional seats, add-ons, taxes and usage beyond allowances can cost more. | Managed Next.js deployment, preview environments and scheduled functions. Disable automatic paid-seat additions. Commercial deployment requires a paid plan. |
| No fixed hosting subscription — AWS Lambda with OpenNext, S3 and CloudFront | Usage-based compute, requests, transfer and storage. Avoid always-on compute, provisioned concurrency and fixed-price add-ons. | More setup and ongoing responsibility for adapter upgrades, deployment, routing, cache behaviour, security and rollback. Verify compatibility with the exact Next.js release. |
| Excluded for live production | Vercel Hobby is non-commercial. AWS Amplify Basic can pause resources on quota exhaustion. Supabase paid subscriptions do not meet the recurring-fee constraint. | Free-tier availability is not equivalent to uninterrupted production service. |

Do not purchase Vercel Pro for design work. Use local development and synthetic data. If the Vercel route is selected, activate Pro before commercial deployment, including a commercial pilot. Keep one paid deploying seat only if it meets the independent review and deployment requirements. Separate application staff accounts from hosting seats.

## 2. Proposed usage-based services

| Need | Candidate and cost model | Gate |
|---|---|---|
| PostgreSQL | Recommend Amazon RDS for PostgreSQL on demand in Mumbai (ap-south-1). Metered by provisioned time and storage, including quiet periods. | Verify the selected version, btree_gist, connection limits, private network, backups and restore time. No production database or backup outside India. |
| Background work | Bounded Node.js jobs on Vercel Functions or AWS Lambda. Use a transactional PostgreSQL job record, a fast wake-up after commit and scheduled recovery checks. | No continuously polling process. Test timeouts, retries, claim leases, deduplication and failed delivery. Use a protected scheduler endpoint. Vercel Queues is in beta and is not a critical dependency. |
| Media and backups | Private Amazon S3 storage, metered by storage, requests and transfer. Use an access-controlled delivery path. | Keep originals and evidence private. Budget for derivatives, object versions, backup retention and network transfer. Test withdrawal and restoration. |
| Identity | Select a free or metered provider only after testing customer, creator and staff flows. SMS delivery is a separate cost. | Supabase Auth's experimental passkey support and paid project tiers require review. Cognito's passwordless and MFA combinations have restrictions. Do not assume either meets the approved second-factor requirements. |
| SMS | MSG91 prepaid credits. Published minimum panel purchase for India is ₹500. Check the applicable route rate, taxes, expiry and sender registration costs. | Verify DLT sender and template approval, real delivery, remaining balance alerts and recharge policy. No paid WhatsApp API required for direct click-to-chat links. |
| Payments | Razorpay standard transaction pricing. Published headline rate 2% on successful payments, with applicable tax and method-specific pricing. | Confirm merchant terms. Treat merchant processing costs separately from permitted fees charged to creators. |
| Monitoring | Usage-based CloudWatch logging and alerts or equivalent. | Keep restricted security logs in the required region, redact personal data and verify alert delivery and retention. |
| Domain | Confirm ownership and renewal cost of the existing domain. | Registration and renewal are separate from hosting. No new purchase unless required. |

## 3. Background jobs without a permanent server

Replace the proposed continuously running pg-boss worker with an on-demand worker design for review. Keep one codebase. The web request writes the business event and job together. After commit, a lightweight signal wakes a bounded processing function. The job remains durable even if the signal fails. Use one authoritative job record and an independent delivery history. Do not store raw customer details in queue payloads.

Use scheduled recovery for missing signals, due reminders, reconciliation and expired leases. Coalesce checks and avoid a one-minute database poll. Verify latency for urgent jobs and test the recovery delay. If checks need to be frequent, include that compute in the cost estimate. Expiry and access are enforced at read time.

Use serverless functions for bounded jobs. Keep processor time, upload size and memory inside provider limits. Upload directly to private storage through short-lived scoped permissions. Run heavier image processing separately from page requests. Secure webhooks and scheduler routes, use idempotency, reconcile uncertain outcomes before retrying and record failure alerts.

## 4. India database, private access and recovery

See the [India database comparison](FrameSetu-V2-India-Database-Costs.md) for the lower-cost RDS micro option, storage, backups, tax assumptions and website budget scenarios. The database size remains open.

**Residency requirement.** Keep production PostgreSQL, replicas, transaction logs, snapshots, exports, recovery copies and restored instances in India. Use Mumbai for the primary deployment. Disable cross-border backup replication. Require explicit review before adding another region. Keep production records out of development and preview databases. Verify the region of all resources and restore destinations before release. This covers database residency. Separately check the data flows of identity, SMS, payment, analytics and monitoring providers.

**Illustrative cost.** A third-party Mumbai rate listing for PostgreSQL db.t4g.small, Single-AZ, shows $0.042 per hour. At 730 hours that is **$30.66/month for database compute alone**. This is an estimate, not an AWS quote or a final sizing decision. Allow separately for allocated storage, excess backup storage, CPU credits where applicable, network, application functions, monitoring and taxes. Confirm region-specific rates in the AWS calculator. An on-demand database is billed while running, even with no traffic. No reserved term is proposed.

**Availability.** Compare Single-AZ with Multi-AZ in Mumbai. Single-AZ reduces cost but can require manual restoration during a failure. Multi-AZ adds a standby in a second availability zone and automatic failover at additional cost. Use Single-AZ only if a timed recovery exercise meets the agreed targets and the downtime risk is accepted. Confirm the actual instance size with representative load and connection tests.

**Private connection.** Do not expose the database to the internet. Use private subnets, encrypted connections with certificate verification, narrowly scoped runtime roles and a separate migration identity. If using Vercel Pro for the website, run database-backed operations in AWS Lambda in the Mumbai VPC. Invoke named business operations from server-side Vercel functions using short-lived OIDC credentials restricted to the exact production project and environment. No arbitrary SQL endpoint, direct browser access or Vercel Static IP add-on. Validate the end user's session and permissions again inside the operation. Keep preview and production roles separate.

**Cost of networking.** Avoid a permanent NAT gateway solely for external provider calls. Keep private database functions focused on database operations. Use separate on-demand functions outside the VPC for approved external calls. Confirm routing, timeout, authentication and logging behaviour. Price any required private endpoints, NAT, connection proxy or extra networking before adoption.

**Recovery.** Configure encrypted automated backups with 30 days of retention in India and point-in-time recovery. RDS documents transaction-log uploads every five minutes. Check the latest restorable time and alert on lag. Use independent, protected recovery evidence and backups within India. Test the 15-minute recovery-point and four-hour recovery-time targets, including permissions, payments, media and notifications. A daily snapshot alone cannot meet the recovery-point target.

Set usage alerts for spending, SMS credits, storage, compute, alert failure and unusual traffic. Separate staging from production. Do not configure a hard cutoff that silently disables active checkout or recovery. Review actual usage after the first week and monthly. Report recurring platform fees separately from metered usage and prepaid balances.

## 5. What can be automated

Managed providers can handle infrastructure patching, scaling, certificates, scheduled backups and deployment rollbacks. Automate dependency alerts, tests, security scans, restore checks, billing reconciliation and health monitoring. Keep named owners for critical alerts, provider account changes, failed delivery, abuse, disputed refunds and recovery. Human approval of creators and reviews is part of the business operation.

No service can guarantee a maintenance-free production website. Minimise routine infrastructure work and define who handles exceptions. Paid support or managed operations would have a cost if no one on the team can respond.

## 6. Decisions before locking the stack

- Confirmed hosting choice — Vercel Pro as the single fixed subscription, with AWS Lambda for private data access and background work.
- India is mandatory for the database and all recovery copies. RDS micro is confirmed. Validate availability mode, private network design and full cost before provisioning.
- Verify a production-ready identity and SMS setup against the security plan. Do not downgrade role separation, customer recovery or creator new-device protection to obtain a free tier.
- Preserve the approved live pilot and its recovery targets. Keep folder structure and implementation pending until hosting and integration choices are settled.

[Core architecture review](FrameSetu-V2-Tech-Review.md) · [Security plan](FrameSetu-V2-Security.md) · [Operations and recovery](FrameSetu-V2-Operations.md)

### Pricing and compatibility references

[Vercel terms](https://vercel.com/legal/terms) · [Pro pricing](https://vercel.com/docs/plans/pro-plan) · [Vercel Cron](https://vercel.com/docs/schedules/cron-jobs/usage-and-pricing) · [Vercel Queues](https://vercel.com/docs/queues)

[RDS PostgreSQL pricing](https://aws.amazon.com/rds/postgresql/pricing/) · [Mumbai rate estimate](https://instances.usage.ai/aws/rds/db.t4g.small) · [RDS backup retention](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_WorkingWithAutomatedBackups.BackupRetention.html) · [Point-in-time recovery](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_PIT.html) · [Multi-AZ](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZSingleStandby.html)

[Vercel to AWS OIDC](https://vercel.com/docs/oidc/aws) · [AWS Lambda invocation](https://docs.aws.amazon.com/lambda/latest/dg/invocation-sync.html) · [Private VPC connectivity](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_VPC.Scenarios.html) · [Lambda outbound networking](https://docs.aws.amazon.com/lambda/latest/dg/configuration-vpc-internet.html)

[AWS Lambda](https://aws.amazon.com/lambda/pricing/) · [S3](https://aws.amazon.com/s3/pricing/) · [CloudWatch](https://aws.amazon.com/cloudwatch/pricing/) · [OpenNext AWS compatibility](https://opennext.js.org/aws/compatibility) · [Amplify plans](https://aws.amazon.com/amplify/pricing/)

[MSG91 funding FAQ](https://msg91.com/help/msg91-common-faq-s) · [Razorpay pricing](https://razorpay.com/pricing/) · [Cognito MFA rules](https://docs.aws.amazon.com/cognito/latest/developerguide/user-pool-settings-mfa.html) · [Supabase pricing](https://supabase.com/pricing) · [Supabase passkeys](https://supabase.com/docs/guides/auth/passkeys)
