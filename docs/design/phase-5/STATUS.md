# Phase 5 status: enquiries and customer accounts

**Approved by the owner · 26 December 2026**

The owner approved these screens and asked for Phase 6. See [Phase 6 status](../phase-6/STATUS.md). The approved files here stay as reviewed.

Open [the screen index](index.html). Each screen works as a page, with 1440 and 390 pictures beside it. The index lists four walkthroughs to try.

The app's file preview shows this index unstyled and without screens. Open it in a browser, or start the `design` preview in `.claude/launch.json` and go to `http://localhost:4185/phase-5/index.html`.

This is a local design-only artifact. There is no 21st canvas for this phase: the canvas tool takes inline HTML only, and these screens depend on shared files and local images. The Phase 2 canvas was not touched.

## Completed

66 screens and states. Three are extra narrow-phone views with larger text.

| Journey | Screens |
| --- | --- |
| Send as a guest | Choose up to three creators, event details (same service, mixed services, online training), missing details, sharing preview (guest, signed in), price changed, creator unavailable, code entry (wrong, locked), offline, receipt (delayed message, sent twice, signed in) |
| Follow and compare | Track an enquiry, private link, dead link, private request page, withdrawn sharing, closed session, report, support, quote (current, replaced, expired), prefer a quote, compare quotes (same and different services) |
| Booking and review | Confirm, confirmed, corrected total, disputed, cancellation, completion, review (waiting, published, withdrawn, invitation expired) |
| Optional account | Sign in, code, create account, save one request, My enquiries (and signed out, empty, loading, failed), add or remove a request, saved creators, settings, close account, devices and recovery, new device, change number, lost number |

Templates map to C01–C16 in the Phase 1 page list.

## Decisions made

- Four short steps: Creators, Details, Review, Verify. The same form serves quotes and date checks.
- Each recipient has its own "what they will see" panel. Budget sharing, consent and reminders all start unticked.
- A creator who becomes unavailable stays in the list, marked, until the customer removes them.
- A new account starts empty. Requests and device saves are added only when the customer asks.
- Choosing a preferred quote records interest only, and the screen says so before and after.
- Booking, date and total are answered separately. A corrected total asks again.
- Phones have no pinned action bar in the enquiry steps, so nothing covers the current step.

## Left as designed

- A review with no name shows as "A customer in Roha". The private alternative, "A FrameSetu customer", was offered to the owner, who approved without choosing it.

## Fixed after the owner's first walkthrough

- Settings and number change listed sample requests in a new account. They now list only linked requests.
- Devices showed another phone and a confirmed recovery email that a new account never added.
- A reminder ticked before sending showed as off on the request page and in settings.
- A sent request's title now uses the same capitals as the samples.

## Sample material

All people, requests, references, quotes, messages, dates and phone numbers are fictional and masked where shown. Creators, towns and lead prices are those of Phases 3 and 4. No new images were made or downloaded; see [Phase 3 image sources](../phase-3/IMAGE-SOURCES.md). No ratings, review text or Verified badges exist.

Preview shortcuts are not product behaviour: any six digits pass, `000000` fails, and `?state=` in an address forces a state. Code limits, session expiry, private links and access rules must all be enforced on the server when built.

## Checks

- All 66 screens and states at 1440, 1280, 910, 768, 390 and 320, and again at 320 with all text one and a half times larger: no sideways scroll, nothing outside the screen, no clipped text, no broken images, no script errors.
- Text contrast at 1440 and 390: nothing below 4.5:1 (3:1 for large text).
- 65 journey checks pass, including a guest send, saving that one request to a new account, no silent removal of a creator, a private link that shows nothing, withdrawal of one recipient, separate booking answers, review consent, code lockout, account pages showing only that account, and no phone number in any address.
- Previews were reviewed by eye. The screen index was checked at 1440, 768, 390 and 320.
- Application code, dependencies, services and deployment were not touched. In `phase-4`, only `STATUS.md` changed, to record the approval.

Not checked: Safari, Firefox, real phones, screen readers, slow networks, a real SMS or passkey flow.

To repeat the checks from the repository root:

```
node docs/design/phase-5/render-previews.cjs
node docs/design/phase-5/check-journeys.cjs
node docs/design/phase-5/check-contrast.cjs
```

## Open issues

- **Larger text on narrow phones:** the follow-up review fixed the header and long labels across Phases 3–7. The 320-pixel checks passed at 150% and 200% text size.
- The [follow-up review](../PHASE-1-7-REVIEW.md) connected the enquiry and sign-in screens and checked consent when a recipient changes.
- [Phase 8](../phase-8/index.html) links the policy drafts, support and recovery forms. Staff screens are in Phase 7. The creator side of quotes and bookings is in Phase 6.
- The Marathi line from Shree Ganesh needs a native-speaker check.
- Earlier items from Phases 3 and 4 still stand, including creator imagery and the ₹999/month wording.

## Exact next step

Phase 5 is closed. Work continues in [Phase 6](../phase-6/STATUS.md).
