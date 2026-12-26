# Phase 8 · Supporting pages and exceptions

**Ready for owner review**

Open the [screen index](index.html) in a browser. It includes four walkthroughs, 16 screens and states with desktop and mobile previews, and 28 links to exception states across discovery, customers, creators and staff.

## Review the pages

- [Our Story](guide.html?page=story) introduces the three founders and their roles. The three wedding scenes reuse the [Phase 3 placeholders](../phase-3/IMAGE-SOURCES.md). Initials reserve space for authorised portraits. A group photograph and a candid founder photograph are still needed.
- [Trust and verification](guide.html?page=trust) explains manual checks, two independent reviews for a founder, customer-confirmed completion, direct contact and reporting.
- [Help](guide.html?page=help) covers guest tracking, consent, recovery, joining, billing and local coverage.
- [Contact support](guide.html?page=contact) accepts a topic, optional reference, description and callback number. The [privacy request](guide.html?page=contact&topic=privacy) offers access, correction or deletion. [Recovery](guide.html?page=contact&topic=recovery&state=offline) demonstrates retry without losing entries.
- [Report a concern](guide.html?page=report) supports guests. A profile, review or individual image can supply the target. Evidence and callback are optional. The preview checks a single JPG, PNG or PDF up to 5 MB. This is a design proposal.
- [Privacy](guide.html?page=privacy) and [Terms](guide.html?page=terms) are drafts for review. They cover sharing, retention, renewal, refunds and appeals.

## Boundaries

Support is represented by a form. Confirm the public contact channels, escalation contacts, retention periods, legal wording and tax treatment before publication. No file content is read or uploaded. The case numbers are samples. The forms remain local demonstrations and do not update staff queues. Phase 10 will connect the role walkthroughs.

## Checks

All 52 Phase 8 checks and all 294 earlier journey checks passed. The final layout and contrast checks found no issues in the 16 Phase 8 screens. All 32 preview images are available.

Run from the project root.

```
node docs/design/phase-8/render-previews.cjs
node docs/design/phase-8/check-contrast.cjs
node docs/design/phase-8/check-journeys.cjs
```

The review uses Chromium with six widths from 320 to 1440 pixels, including 150% and 200% text at 320. It checks the 16 screens, their contrast at 390 and 1440, keyboard navigation, report targeting, optional callbacks, invalid evidence, retry, privacy requests and links to earlier phases. The journey script checks that each linked exception opens and has a visible action where applicable.

## Next review

Phase 9 covers responsive layouts and accessibility across the full canvas. Phase 7 staffing and access proposals remain open for owner review.
