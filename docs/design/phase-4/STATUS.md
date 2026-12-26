# Phase 4 status: discovery and profiles

**Approved by the owner · 26 December 2026**

The owner approved these screens and asked for Phase 5. See [Phase 5 status](../phase-5/STATUS.md). The approved files here stay as reviewed.

Open [the screen index](index.html). Each screen works as a page, with 1440 and 390 pictures beside it. The index lists four walkthroughs to try.

This is a local design-only artifact. There is no 21st canvas for this phase: the canvas tool takes inline HTML only, and these screens depend on shared files and local images. The Phase 2 canvas was not touched.

## Completed

35 screens and states, desktop and phone (the filter sheet is phone only).

| Journey | Screens |
| --- | --- |
| Start a search | Search suggestions, town picker, results, filters, category, service, makeup training, style, town page |
| Work to creator | Project viewer (photos and film), creator profile (single category, two categories, trainer), package, direct contact, verification explanation, approved and withdrawn review states |
| Shortlist and compare | Saved list, unavailable saved profile, empty list, compare same service, compare different services |
| Nothing matches | Filters too narrow, service missing in a town, online option, town with no creators, unclear place name, area request panel and page, Salon Services Coming Soon, loading, search failed |

Templates map to P02–P12 in the Phase 1 page list.

## Decisions made

- Same Concept B colours, type and components as the approved homepage.
- A style matches only when a linked project for that service shows it.
- A chosen town never changes by itself. Nearby towns are offered as buttons.
- The budget filter stays off until a service is chosen, so only like units are compared.
- Compare sets prices side by side only for the same service. Other services are listed, not compared.
- Save and Compare are separate actions. The saved page lists both and allows up to three ticks.
- Phones show one fixed action bar on profile and package pages instead of repeating the buttons.
- Creators without imagery show labelled placeholders. No creator borrows another's work.

## Sample material added in this phase

All of it is fictional and needs real data before launch: extra services per creator, packages, inclusions, advance and cancellation terms, "working since" years, languages, availability notes, project titles, nearby-town lists and town aliases. Phase 3 names, towns, lead prices and town counts are unchanged. No new images were made or downloaded; see [Phase 3 image sources](../phase-3/IMAGE-SOURCES.md). No ratings, reviews or Verified badges exist. The approved-review screen is a layout with no review text.

## Checks

- All 35 screens and states at 1440, 1280, 910, 768, 390 and 320: no sideways scroll, nothing outside the screen, no clipped text, no broken images, no script errors.
- Text contrast at 1440 and 390: nothing below 4.5:1 (3:1 for large text). Text over photographs was not measured.
- 39 journey checks pass, including typed search, town aliases, work sample to package, return to the same scroll position, the three-creator limit, filter mismatch against missing service, the area request with and without an alert, and keyboard use of suggestions.
- Previews were reviewed by eye. The screen index was checked at 1440, 768, 390 and 320.
- Application code, dependencies, services and deployment were not touched. In `phase-3`, only `STATUS.md` changed, to record the approval.

Not checked: Safari, Firefox, real phones, screen readers, 200% text size, slow networks, real video playback.

To repeat the checks from the repository root:

```
node docs/design/phase-4/render-previews.cjs
node docs/design/phase-4/check-journeys.cjs
node docs/design/phase-4/check-contrast.cjs
```

## Open issues

- Only three placeholder scenes exist, and three creators have no imagery. Licensed creator work is needed.
- Film previews are stills. No player is designed beyond the press-to-load control.
- The [follow-up review](../PHASE-1-7-REVIEW.md) linked the homepage to discovery and connected profiles, packages and comparison to the enquiry form.
- Nearby towns are hand-picked. Real coverage rules need confirming.
- The Marathi lines for Mira & Co. and Shree Ganesh need a native-speaker check.
- Phase 3 items still stand, including the wording of ₹999/month plus taxes.

## Exact next step

Phase 4 is closed. Work continues in [Phase 5](../phase-5/STATUS.md).
