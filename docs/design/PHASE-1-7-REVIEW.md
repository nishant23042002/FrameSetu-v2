# FrameSetu V2 · Design review through Phase 7

Open the [homepage](phase-3/homepage.html) in a browser. The [discovery](phase-4/index.html), [customer](phase-5/index.html), [creator](phase-6/index.html) and [staff](phase-7/index.html) indexes include walkthroughs and refreshed screenshots. Use sample information throughout.

## What changed

- **Phases 1–2.** Checked the [inventory](FrameSetu-V2-Phase-1.md) and the approved [desktop](phase-2/B-desktop.png) and [mobile](phase-2/B-mobile.png) direction against the homepage. The three categories, creator credits, price units and Raigad search remain visible together.
- **Phases 3–4.** Homepage search passes the query and town into discovery. Gallery links open the corresponding work and return to the previous scroll position. The homepage shares the device shortlist. Profiles, availability, packages, comparison and saved selections lead to enquiries. Creator invitations lead to the joining page.
- **Phase 5.** Starting a new enquiry clears the previous draft. Changing shared details clears consent in the form and stored draft. Package details appear in the recipient preview.
- **Phase 6.** Retained creator-controlled publication and a single subscription per business. Portfolio thumbnails show initials when there is too little room for the placeholder caption.
- **Phase 7.** A reviewer sees their own checks while the other decision is pending. The first reviewer cannot approve twice. The combined outcome appears once both approve.

## Verification

Chromium checked the homepage and 231 listed screens and states at applicable widths from 320 to 1440 pixels. The review also checked 320 pixels at 150% and 200% text size, and 390 pixels at 150%. The final checks found no horizontal overflow, clipped text, broken images or script errors. Visual checks covered representative desktop and phone previews. Contrast checks at 390 and 1440 passed for measured text on solid backgrounds.

| Journey checks | Passed |
| --- | ---: |
| Discovery and homepage | 44 |
| Customer | 67 |
| Creator | 88 |
| Staff | 95 |
| Total | 294 |

## Next review

Phase 7 awaits owner approval. Review the [staff proposals](phase-7/STATUS.md) before advancing. The support window, recovery delay, idle timeout, sign-in method, export expiry and recovery approver are still proposals.

The previews simulate sign-in, payments, messages and staff decisions. Customer, creator and staff sample records remain separate. Phase 8 covers supporting pages and exceptions. Phase 10 covers the shared walkthrough. Creator-owned imagery, tax treatment and legal wording still need confirmation. Browser checks used Chromium with simulated viewports.
