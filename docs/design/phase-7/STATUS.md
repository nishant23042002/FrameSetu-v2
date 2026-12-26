# Phase 7 status: staff experience

**Awaiting owner review · 26 December 2026**

[Review of Phases 1–7](../PHASE-1-7-REVIEW.md) records the follow-up fixes, refreshed previews and additional checks. Phase 7 still awaits owner review.

Open [the screen index](index.html). Each screen works as a page, with 1440 and 390 pictures beside it. The index lists four walkthroughs to try, and each one starts from a clean state.

The app's file preview shows this index unstyled and without screens. Open it in a browser, or start the `design` preview in `.claude/launch.json` and go to `http://localhost:4185/phase-7/index.html`.

This is a local design-only artifact. There is no 21st canvas for this phase, for the same reason as Phase 6: the screens depend on shared files. The Phase 2 canvas was not touched.

## Completed

57 screens and states, including one narrow-phone view with larger text. They cover all 12 staff templates.

| Template | Screens |
| --- | --- |
| A01 Sign-in | Sign-in, second step, invitation, active role, session ended, access removed |
| A02 Work queue | Reviewer, support, finance, owner's overview, outside your role |
| A03 Verification | New application, confirming an approval, change to a live page, founder listing, your own business, appeal |
| A04 Moderation and appeals | List, urgent photo report, appeal of a removal, price complaint, held customer review |
| A05 Enquiry and dispute support | Cases, disputed booking before and after opening, one more creator, withdrawn details |
| A06 Recovery and privacy | Lost number (checks, second decision), ownership transfer, deletion request, legal hold |
| A07 Billing | Payments, refund (asked, sent, failed), amount mismatch, double charge, bank dispute, your own proposal |
| A08 Catalogue and places | Services, places and spellings, markets, preview before publishing |
| A09 Expansion | Unmet demand, inviting a creator, an accepted invitation |
| A10 Reports and exports | Owner's reports, finance revenue, making an export |
| A11 Staff and access | Access request, people, invitations, removal |
| A12 History | Message deliveries, audit trail, restore practice and incidents |

## How the rules show up

- A menu per role, and a page outside your role loads nothing.
- Every decision asks for a reason. Sensitive ones ask for the passkey again.
- Nobody decides their own business, their own first decision on appeal, their own checks on a recovery, or their own refund.
- A founder listing needs two reviewers, who do not see each other's answers.
- Support opens one customer's case for 60 minutes, with a reason. It cannot confirm a booking for a customer.
- Finance sees no enquiry or booking information. Reports keep booking value apart from FrameSetu revenue.
- Approving an application publishes nothing. The creator presses **Publish my page**, as you decided.

## For you to decide

These are drawn as proposals. The written rules do not set them.

| Choice | Drawn as |
| --- | --- |
| How long support can see a case | 60 minutes, then it closes by itself |
| Wait before a lost-number recovery can be approved | 48 hours, so the real owner can stop it |
| Staff sign-out when idle | 30 minutes |
| Staff sign-in | Passkey and authenticator app. No password and no text message code. |
| How long an export link lasts | 24 hours |
| Who gives the second decision on recovery and transfer | A reviewer, after support records the checks |

## Sample material

Staff, creators, customers, cases, payments, figures and dates are fictional. Shree Ganesh, its lead references and its payment match the Phase 6 screens. Report figures are examples that show the definitions; the filters do not change them. No real documents, photos, reviews or ratings exist. No images were made or downloaded.

Preview shortcuts are not product behaviour: the sign-in page lists people, any six digits pass, a passkey step is a button, `?as=` in an address chooses the person, `?state=` forces a state, `?reset=1` starts again, and dashed or "Preview only" controls play the other side. Roles, access limits, two-person rules, the audit trail and every payment step must be enforced on the server when built.

## Checks

- All 57 screens at 1440, 1280, 910, 768, 390 and 320, and again at 320 with all text one and a half times larger: no sideways scroll, nothing outside the screen, no clipped text, no broken images, no script errors. Column headings hidden on narrow screens are left out of the measure.
- Text contrast at 1440 and 390: nothing below 4.5:1 (3:1 for large text).
- 94 journey checks pass, including role boundaries, the two-person rules, signed-out pages loading nothing, the dispute, refund and recovery flows, export limits, and no dead links.
- Previews were reviewed by eye. The screen index was checked at 1440, 768, 390 and 320.
- Application code, dependencies, integrations and deployment were not touched. In `phase-6`, only `STATUS.md` changed, to record the approval and your decision.

Not checked: Safari, Firefox, real phones, screen readers, slow networks, a real passkey, message or payment.

To repeat the checks from the repository root:

```
node docs/design/phase-7/render-previews.cjs
node docs/design/phase-7/check-journeys.cjs
node docs/design/phase-7/check-contrast.cjs
```

## Open issues

- **Joining the phases:** the public site links to the creator application. Staff, customer and creator scenarios still use separate sample records. Joining their decisions and outcomes belongs to Phase 10.
- **One-person roles:** finance approvals and owner invitations need a second person. With one finance person or one platform owner, those actions would stall. Plan for at least two of each, and two reviewers who are not founders.
- **Targets:** response times are shown as proposals. Only the appeal, urgent and routine report targets appear in the written rules.
- **Legal and tax:** retention periods, the invoice format and the tax rate need counsel and the accountant.
- Customer account and privacy requests have one screen (deletion). Access and correction requests use the same case pattern but are not drawn.
- The follow-up review fixed the narrow-screen overflow and checked the designs at 320 pixels with 150% and 200% text.

## Exact next step

The owner requested the next phase. See [Phase 8](../phase-8/STATUS.md) for the supporting pages and exception walkthroughs. Staff policy proposals still need a decision.
