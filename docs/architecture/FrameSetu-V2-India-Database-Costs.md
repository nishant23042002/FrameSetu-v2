# FrameSetu-V2 | India PostgreSQL monthly cost comparison

**Decision recorded · RDS db.t4g.micro in Mumbai confirmed, with db.t4g.small as the upgrade path**

India is mandatory for the live database, replicas, transaction logs, snapshots, exports and restores. This comparison keeps the proposed 30-day backup window, 15-minute recovery-point target and four-hour recovery-time target. It assumes one production database, no standby, no reserved commitment and no promotional credits. A single-zone design needs an explicit outage-risk decision and a timed restore.

## 1. Cost model

- 730 billable hours/month, 20 GiB SSD, 20 GiB average retained backup usage, private networking and one India region. The 20 GiB backup assumption is a scenario, not a forecast. Actual backups depend on data size and churn.
- Planning conversion ₹93/USD, not a live exchange quote. The tax illustration adds 18% to the database estimate, assuming Indian billing entities. Confirm actual invoice currency, taxes and input credits.
- AWS RDS rates use Mumbai listings from Usage AI and HostEthical, pending confirmation in the AWS calculator. Google machine and SSD estimates use their Mumbai figures. The Google backup allowance uses a conservative planning rate of $0.096/GiB-month, not a verified Mumbai quote. Google's displayed generic price is about $0.08/GiB-month. At $0.08, the Cloud SQL totals below decrease by $0.32.
- No public IPv4, no paid proxy, no NAT gateway, no inter-zone or cross-region database transfer, and no excess burst credits. Use a same-region private function for DB access and limit connection counts. Verify the network path before relying on zero extra charges.
- The calculations cover the database only. A separate website scenario follows. No card or bank charge, support contract, extra availability zone, tax credit or currency conversion spread is assumed.

| India option | Compute | SSD | Backup | Monthly DB subtotal | Approx. INR with 18% |
|---|---:|---:|---:|---:|---:|
| Cloud SQL Mumbai db-f1-micro, shared, 0.6 GiB | $9.20 | $4.08 | $1.92 | $15.20 | ₹1,668 |
| RDS Mumbai db.t4g.micro, 1 GiB | $15.33 | $2.62 | $0 within allowance | $17.95 | ₹1,970 |
| RDS Mumbai db.t4g.small, 2 GiB | $30.66 | $2.62 | $0 within allowance | $33.28 | ₹3,652 |
| Cloud SQL Mumbai db-g1-small, shared, 1.7 GiB | $30.66 | $4.08 | $1.92 | $36.66 | ₹4,023 |
| Cloud SQL Mumbai db-n1-standard-1, dedicated, 3.75 GiB | $59.20 | $4.08 | $1.92 | $65.20 | ₹7,155 |

**Why there is no $0 production recommendation.** Supabase supports Mumbai, but its free tier recommends manual exports and can pause inactive projects. A periodic export alone does not establish the required recovery point. Paid subscription plans are outside the constraint. WoWSQL advertises 256 MB free; I could not verify an India-resident free configuration with the required backups. Selfhost.dev advertises a Mumbai 1 GiB / 20 GB option at $10.44 before backup storage, network and any public IP. Its standard backup count is seven. A 30-day India-only recovery configuration, private connectivity and final charges need a written quote before treating it as comparable.

**Google Cloud SQL.** Google expressly advises against production use of shared-core machines. Its SLA excludes shared-core and single-zone instances. The dedicated instance shown is also single-zone. Set the backup location explicitly to Mumbai; Google's default can be a multi-region. Standard Enterprise PITR logs in Cloud Storage can cover up to seven days without an additional log charge. Retain 30 daily backups separately. Do not promise 30 days of point-in-time recovery.

**AWS RDS.** Backup storage within the region's total provisioned DB storage is included for active databases. Excess usage, CPU credits and additional snapshot storage can add costs. Verify the 30-day backup configuration, latest restorable time and restore drill in Mumbai. RDS documents log uploads every five minutes. Use PostgreSQL 17 as the compatibility baseline for these T4g sizes, subject to the regional engine and extension check. The estimate does not assume PostgreSQL 18 support on these sizes.

## 2. Website budget illustration

For a low-volume pilot on Vercel Pro, add one $20 deploying seat, $3 as a planning allowance for media/backup storage, monitoring and function usage, and ₹500 of SMS credit consumption. The $3 is an allowance, not a provider quote. The ₹500 is a sample monthly consumption equal to the published minimum MSG91 panel top-up, not a mandatory monthly subscription. The actual cost depends on message volume and rates.

| Recommended candidates | Database incl. illustrative GST | Website scenario before tax | Website scenario with illustrative 18% on all lines |
|---|---:|---:|---:|
| RDS micro | ₹1,970 | ₹4,308 | ₹5,084 |
| RDS small | ₹3,652 | ₹5,734 | ₹6,766 |
| Cloud SQL dedicated | ₹7,155 | ₹8,703 | ₹10,269 |

Formula before tax: (database USD + $20 + $3) × ₹93 + ₹500. This scenario assumes no Vercel overages or extra seats, a free identity allowance and no new domain purchase. It excludes merchant transaction fees, paid identity options, sender registration, domain renewals, optional high availability, staging databases and extra transfer. Add these at actual rates. The final tax treatment differs by supplier and billing account. This is a budgeting scenario, not an exact full-site invoice.

A low-volume function bridge can fit within available AWS Lambda or Cloud Run free allowances, with usage and regional limits checked per account. Use a private RDS Lambda operation or a Cloud Run operation with direct VPC egress for Cloud SQL. Connect from the server using a scoped workload identity. Avoid a public database, a permanent NAT gateway and Vercel Static IP fees. Verify region, network charges and permissions before deployment.

## 3. Recommendation

Start by evaluating RDS db.t4g.micro with 20 GiB gp3, a strict connection budget and 30-day backups. Keep db.t4g.small as the upgrade path. Compare both with representative concurrent enquiries, media metadata, reporting queries and payment events. Reject the micro if memory pressure, sustained burst charges or recovery tests fail. No downtime guarantee is inferred from the estimated monthly spend.

A single-zone database cannot guarantee continuity during a zone outage. If automatic failover is required, price a second availability zone separately. Confirm the selected configuration in the AWS calculator before procurement. The [Step 2 budget](FrameSetu-V2-Integrations.md) records the approved provider and size.

## Sources

- [AWS Mumbai machine rates](https://instances.usage.ai/aws/rds/region/ap-south-1) · [Google Cloud Mumbai machine rates](https://instances.usage.ai/gcp/sql/region/asia-south1) · [Mumbai storage estimates](https://hostethical.com/blog/saas-hosting-india)
- [AWS PostgreSQL pricing](https://aws.amazon.com/rds/postgresql/pricing/) · [RDS backup allowance](https://aws.amazon.com/rds/faqs/) · [RDS engine support](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.DBInstanceClass.Support.html) · [RDS recovery](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_PIT.html)
- [Cloud SQL pricing](https://cloud.google.com/sql/pricing) · [Shared-core restrictions and backup settings](https://docs.cloud.google.com/sql/docs/postgres/instance-settings) · [Cloud SQL SLA](https://cloud.google.com/sql/sla) · [PITR logs](https://docs.cloud.google.com/sql/docs/postgres/backup-recovery/restore)
- [Supabase Mumbai](https://supabase.com/docs/guides/platform/regions) · [Supabase backups](https://supabase.com/docs/guides/platform/backups) · [Free project pausing](https://supabase.com/docs/guides/platform/free-project-pausing) · [WoWSQL](https://wowsql.com/pricing) · [Selfhost.dev](https://selfhost.dev/databases/postgres/)
- [AWS India GST](https://aws.amazon.com/tax-help/india/) · [Google Cloud GST](https://docs.cloud.google.com/billing/docs/resources/vat-overview) · [Vercel Pro](https://vercel.com/docs/plans/pro-plan) · [MSG91 credits](https://msg91.com/help/msg91-common-faq-s)
- [Lambda](https://aws.amazon.com/lambda/pricing/) · [Cloud Run](https://cloud.google.com/run/pricing) · [Direct VPC egress](https://docs.cloud.google.com/run/docs/configuring/vpc-direct-vpc) · [Vercel AWS identity](https://vercel.com/docs/oidc/aws) · [Vercel Google Cloud identity](https://vercel.com/docs/oidc/gcp)
