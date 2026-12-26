# Phase 6 status: creator experience

**Approved by the owner · 26 December 2026**

The owner approved these screens, kept the **Publish my page** button and asked for Phase 7. See [Phase 7 status](../phase-7/STATUS.md). The approved files here stay as reviewed.

Open [the screen index](index.html). Each screen works as a page, with 1440 and 390 pictures beside it. The index lists four walkthroughs to try, and each one starts from a clean state.

The app's file preview shows this index unstyled and without screens. Open it in a browser, or start the `design` preview in `.claude/launch.json` and go to `http://localhost:4185/phase-6/index.html`.

This is a local design-only artifact. There is no 21st canvas for this phase: the canvas tool takes inline HTML only, and these screens depend on shared files. The Phase 2 canvas was not touched.

## Completed

73 screens and states. Three are extra narrow-phone views with larger text.

| Journey | Screens |
| --- | --- |
| Join and apply | Join and pricing, create account, code, the seven steps (account, business, services and coverage, packages, portfolio and rights, contact, preview), missing details, offline, changed on another device, makeup before-and-after permission |
| Review and publication | Not sent, sent, being reviewed, changes needed, rejected, appeal, founder listing with two reviewers, approved, second sign-in step, publish, live |
| Run the studio | Dashboard (live, first day, unfinished, paused, month ended, suspended), listing and changes waiting for review, editing a live page, coverage invitation, security and devices, new device, hidden details, recovery, ownership transfer |
| Lead, quote and booking | Inbox and filters, new, quoted and withdrawn leads, quote (first, revised, outside the shown range), booking report, waiting, disputed, completion, correction |
| Renewal and refunds | Billing during the free month, payment stand-in, receipt, next month paid, window closed, checking, failed, held for finance, after expiry, suspended, refunds (ask, in progress, failed, month started), charged twice |

Templates map to R01–R19 in the Phase 1 page list.

## Decisions made

- One studio with photo and film services has one profile, one inbox and one ₹999 subscription throughout.
- Seven application steps, saved one at a time, with a reviewer's view of the public page before sending.
- The creator area has its own header: Dashboard, Leads, Listing, Billing and Help.
- The dashboard opens with what needs doing, worked out from the leads.
- On phones, the actions on a lead, the amount to pay and the price of joining come before the explanations.
- Removing work, a service or a phone button happens at once. Adding or changing waits for review, and the approved page stays live.
- The customer's number is masked in this preview.

## Decided by the owner

**The creator starts the free month.** An approved creator adds a passkey or authenticator, then presses **Publish my page**. The free month starts at that press. Nothing is published automatically on approval.

## Sample material

The studio is Shree Ganesh from Phase 4. Customers, requests, references, quotes, payments, dates and phone numbers are fictional. The studio's quote to Asha Patil matches what that customer sees in Phase 5. No new images were made or downloaded; the studio's work shows as labelled placeholders. No ratings, review text or Verified badges exist.

**Charges.** ₹999.00 plus an example 18% tax (₹179.82), no payment fee, total ₹1,178.82. The rate and fee are not confirmed.

**Payment.** The payment page is a stand-in with no card, bank or password fields. Nothing is charged and Razorpay is not contacted.

Preview shortcuts are not product behaviour: any six digits pass (`000000` fails the text message code), `?state=` in an address forces a state, `?reset=1` starts again, and the review status page lets you play the reviewer. Sign-in, device checks, review decisions, payments and refunds must all be enforced on the server when built.

## Checks

- All 73 screens and states at 1440, 1280, 910, 768, 390 and 320, and again at 320 with all text one and a half times larger: no sideways scroll, nothing outside the screen, no clipped text, no broken images, no script errors.
- Text contrast at 1440 and 390: nothing below 4.5:1 (3:1 for large text).
- 88 journey checks pass, including a full application to publication, a new studio showing no borrowed history, quote and booking rules, no customer details on an unconfirmed device, withdrawn sharing hiding the number, each payment result, one paid month ahead, refunds, and no dead links.
- Previews were reviewed by eye. The screen index was checked at 1440, 768, 390 and 320.
- Application code, dependencies, services and deployment were not touched. In `phase-5`, only `STATUS.md` changed, to record the approval.

Not checked: Safari, Firefox, real phones, screen readers, slow networks, a real text message, passkey, upload or payment.

To repeat the checks from the repository root:

```
node docs/design/phase-6/render-previews.cjs
node docs/design/phase-6/check-journeys.cjs
node docs/design/phase-6/check-contrast.cjs
```

## Open issues

- **Tax and invoice:** the accountant needs to confirm the tax rate, any customer fee and the invoice format.
- **Staff side:** review decisions, refund approval, recovery, ownership transfer and coverage invitations are Phase 7.
- **Joining the phases:** earlier pages now link to the creator invitation. Creator actions and listing edits still use separate sample records from customer and public screens. See the [review](../PHASE-1-7-REVIEW.md).
- Makeup and training creators use the same screens. Their package details and the before-and-after permission are drawn; there is no full sample application for them.
- Creator terms and privacy now link to [Phase 8 drafts](../phase-8/index.html).
- The Marathi lines need a native-speaker check.

## Exact next step

Phase 6 is closed. Work continues in [Phase 7](../phase-7/STATUS.md).
