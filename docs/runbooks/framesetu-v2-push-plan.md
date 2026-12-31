# Push plan: from this computer to framesetu.in

Use the [production readiness review](framesetu-v2-production-readiness.md) for the full marketplace.

## Release 1: public showcase

The public domains serve the showcase. The new release adds Artists and 13 sample profiles in total. Keep accounts, enquiries, creator applications and admin closed. Keep the repository public and local reports out of Git.

Before publishing, confirm the rights to names and photographs. Review the palette, fonts and seasonal effects separately.

### Verify the release candidate

- Run the foundation checks with browser flags scoped to the browser build and test. Check both artist share cards and the Join tabs on mobile.
- Inspect every outgoing commit for internal identifiers. Keep the repository public and confirm the local report is ignored.
- Verify the Vercel project root is apps/web. Use production and staging for the respective FRAMESETU_ENV settings. Keep the two HTTPS origins distinct. Production requires https://www.framesetu.in and a separate staff origin.
- Verify the protected preview through its exact VERCEL_URL. Check that other hosts, staff routes and admin return 404. Confirm the showcase has no scheduled jobs.
- Record the current production deployment privately for rollback.

### Ship after owner approval

1. Push the reviewed branch and open a pull request. Wait for checks and inspect the protected preview.
2. Confirm the merge gate before merging to main, which deploys automatically.
3. Check the apex redirect, home, creators, profile, Join, contact and admin isolation on phone and desktop. Verify noindex and the public sign-in message.
4. If rollback is needed, promote the previous production deployment in Vercel.

## Release 2: the working marketplace

Each step needs the one before it. The project's own estimate is 8 to 12 weeks for one full-time engineer.

| Step | Work | Needs from you |
|---|---|---|
| 1. Customer pilot | Hosted PostgreSQL 18, 2Factor SMS, Turnstile, one permitted number | DLT sender and templates, 2Factor account |
| 2. Real enquiries | Store, deliver, track and withdraw enquiries | |
| 3. Creator and staff rehearsal | Hosted creator sign-in, staff address with passkeys | Named owner and reviewer |
| 4. Studio and publishing | Profile editor, Go live, directory read from the database, private media | Real creators, their rights and prices |
| 5. Billing and messages | Razorpay one-time payments, subscription ledger, email | Merchant account, tax rules |
| 6. Release | Contact and report intake, backups and a restore drill, legal review, sitemap, remove `noindex` | Privacy policy, terms, complaints contact |

Start the DLT registration and the Razorpay application now. Both depend on outside approval.

Before real SMS goes on, add a daily limit per number on codes sent, including successful sign-ins.
