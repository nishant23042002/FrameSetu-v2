# FrameSetu V2 | Operating costs

Use the [implementation plan](FrameSetu-V2-Implementation-Plan.md). Figures are planning inputs before tax, exchange costs and overages. Validate actual account rates and limits. A compliant region is mandatory even when cheaper regions are available.

| Item | Model |
| --- | --- |
| Vercel Pro | Existing $20/month baseline. Monitor Mumbai compute, transfer, functions, seats and image optimisation. Cron is included subject to execution usage. |
| PostgreSQL | See [India database costs](FrameSetu-V2-India-Database-Costs.md). Budget for active compute, storage, transfer and recovery. |
| R2 Standard | First 10 GB-month, 1 million Class A and 10 million Class B operations per month within free allowances. Standard storage $0.0185/GB-month for new subscriptions from January 2027. No R2 egress fee. Count originals, derivatives, backup copies, Worker requests and authorisation calls. |
| 2Factor | Prepaid usage. Obtain current delivery and DLT quote. Budget attempts, resends, contact changes and recovery. Enforce quotas and balance alerts. |
| Email | SES Mumbai estimated $0.10 per 1,000 outgoing messages plus data and optional services. Verify production access and limits. Resend is opt-in only. |
| Payments | Estimate 2% plus GST on gateway fees per eligible capture. Verify merchant terms. Keep expenses separate from creator tax and pricing. |
| DNS and bot controls | Cloudflare Free DNS and Turnstile within plan limits. Budget domain renewal, workforce access, approved backup runner, monitoring and any residency premiums separately. |

For 1,000 outgoing emails, estimate $0.10 before extras. A 200 MB daily dump retains roughly 6 GB over 30 days before media. Repeated polling can prevent scale-to-zero. Set usage alerts, measure idle time and restore throughput, and calculate worst-case abuse exposure before launch.

[Vercel](https://vercel.com/docs/plans/pro-plan) · [R2](https://developers.cloudflare.com/r2/pricing/) · [SES](https://aws.amazon.com/ses/pricing/) · [Razorpay](https://razorpay.com/pricing/)
