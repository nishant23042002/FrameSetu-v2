# Phase 3 status

**Approved by the owner · 26 December 2026**

The owner approved this homepage and asked for Phase 4. See [Phase 4 status](../phase-4/STATUS.md). The approved files here stay as reviewed.

## Review artifact

Local design-only review page, used as the handover's fallback. **No 21st.dev canvas was created for Phase 3.** The canvas tool accepts board HTML only as inline text. Phase 2 embedded its images as base64 there (about 346,000 characters on a Concept B board), which could not be passed through reliably this session, and no 21st CLI is installed. The Phase 2 canvas was only read and is unchanged.

| File | What it is |
|---|---|
| [homepage.html](homepage.html) | Responsive page. Open in a browser. |
| [home-1440.png](home-1440.png) | Full-page desktop preview, 1440 × 5556 |
| [home-390.png](home-390.png) | Full-page mobile preview, 390 × 7104 |
| [IMAGE-SOURCES.md](IMAGE-SOURCES.md) | Source and replacement record |
| [render-previews.cjs](render-previews.cjs) | Re-exports both previews |

## Completed, in page order

1. Header. Discover, Saved, Sign in, Join as a Creator, mobile menu.
2. Concept B opening. Heading, search, desktop triptych, compact mobile rows. It is the only category entry.
3. A line under the opening labelling sample content, with Salon Services marked Coming Soon.
4. Find work by style. Style filter over a six-piece credited gallery.
5. Creators to know. Three further sample profiles with save, ranges and units.
6. Raigad first. Towns served, Mumbai, and a request form for an unserved town.
7. Before you enquire. Guest access, estimates, meaning of Verified, reviews.
8. Creator invitation. One free month, then ₹999/month plus applicable taxes.
9. Footer.

## Design decisions to confirm

- Style discovery and the work gallery are **one section**, so a style leads straight to work and its creator.
- Only styles with a sample piece are offered: Candid, Traditional, Cinematic, Natural.
- The featured list shows three new fictional profiles, to avoid repeating the opening: Saanjh Studio (based in Mumbai, serves Mumbai, Roha, Alibag), Shree Ganesh Digital Photo Studio & Wedding Films (long-name and Marathi test) and Rang Tara Makeup (makeup and online training).
- Towns served, creator counts and the ₹8,000–₹15,000 per course range are invented. Other ranges reuse the existing samples.
- No ratings, reviews or Verified badges are shown.
- The [follow-up review](../PHASE-1-7-REVIEW.md) connected discovery. The header and footer now link to the [Phase 8 supporting pages](../phase-8/index.html). The area request form simulates a submission.

## Checks run

Headless Chromium through the project's Playwright, on 1440, 1280, 910, 768, 390 and 320 px.

- No sideways scrolling or clipped text at any width. The only flag is the mobile Join button's enlarged touch area, which is invisible.
- No console errors or broken images.
- Screenshots reviewed for crops and legibility.
- Opening compared by eye with the B desktop and mobile references.
- Text contrast at least 4.5:1 against its background colour, checked at 1440.
- Style filter, save count, request form (required fields, optional alert, confirmation), search and film notes, mobile menu with Escape, and the skip link as first focus.

Not checked: Safari, Firefox, real devices, screen readers, 200% text scaling. These belong to Phase 9.

## Open issues

- The logo SVG in the repository has taller brackets than the logo in the Phase 2 PNGs (header mark about 42 px high against 34 px). The repository file was used. Confirm which is current.
- Only three placeholder scenes exist, so the gallery repeats their subjects as crops. It needs authorised creator work.
- Creator name links are under 44 px high on their own. Each row also has a View profile link.
- Confirm tax wording for ₹999 before publication, as the architecture requires.
- Have a Marathi speaker check the sample introduction.
- A Next.js dev server started at 01:05 on 26 December, outside this design work. It updated `apps/web/AGENTS.md`, `apps/web/next-env.d.ts` and `apps/web/.next/`, and `.claude/launch.json` changed at the same time. Phase 3 did not edit, start or stop any of them.

## Exact next step

Phase 3 is closed. Work continues in [Phase 4](../phase-4/STATUS.md).
