# FrameSetu V2 | India PostgreSQL costs and recovery

The [implementation plan](FrameSetu-V2-Implementation-Plan.md) prefers Mumbai and permits Singapore after a documented cross-border review. Neon currently lists Singapore. Keep media, logs and independent recovery copies in India. Confirm the region, storage, subprocessors, encryption, retention and recovery before real data.

Use a PostgreSQL 18 project per environment. Verify extensions, TLS, direct and pooled endpoints, role restrictions, scale-to-zero, wake latency and aggregate connection headroom. Branches inherit the project region and PostgreSQL major version. The linked Singapore project uses PostgreSQL 18.7. Never copy production records into staging.

Neon lists 100 CU-hours per Free project and Launch compute at $0.106/CU-hour. At 0.25 CU for 100 active hours the compute model is 25 CU-hours or $2.65 on Launch. At 730 hours it is 182.5 CU-hours or $19.35. Add storage, transfer, retained history and plan-specific charges. Cron, monitoring and per-image permission checks can wake idle compute. Measure before choosing a plan.

Daily encrypted full dumps with 30-day lifecycle retention provide discrete recovery points. Test a timed isolated restore, backup freshness, media availability and independent reconciliation of consent, withdrawals, access changes, payments and jobs. Require extra protection for shorter recovery targets. R2 location hints do not guarantee India.

[Regions](https://neon.com/docs/introduction/regions) · [Plans](https://neon.com/docs/introduction/plans) · [Pooler](https://neon.com/docs/connect/connection-pooling) · [R2 residency](https://developers.cloudflare.com/r2/reference/data-location/)
