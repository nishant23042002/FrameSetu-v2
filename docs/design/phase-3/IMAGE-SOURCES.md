# Phase 3 image source and replacement record

No new imagery was generated, downloaded or licensed for Phase 3. Every picture on the homepage is a resize or crop of the three Phase 2 placeholders. All are AI-generated, for private design review only, and none may be published or presented as a creator's work.

Sources are in `../phase-2/placeholders/`, each 1122 × 1402 px. Crop values are left, top, width, height in source pixels.

| File in `assets/` | Source | Crop | Used in | Alt text subject | Status |
|---|---|---|---|---|---|
| `hero-photo.jpg` | `wedding-photography.png` | Full frame, resized to 900 × 1125 | Opening | Couple laughing on a beach | Replace |
| `hero-film.jpg` | `wedding-film-still.png` | Full frame, resized | Opening | Couple walking towards the sea at dusk | Replace (still, not a film) |
| `hero-makeup.jpg` | `bridal-makeup.png` | Full frame, resized | Opening | Bridal makeup application | Replace |
| `work-shoreline.jpg` | photography | 200, 200, 800, 600 | Gallery · Candid | Couple laughing by the sea | Replace |
| `work-doorway-lamp.jpg` | film still | 0, 200, 480, 600 | Gallery · Traditional, Cinematic | Flower strings and brass lamp | Replace |
| `work-pallu.jpg` | film still | 100, 502, 720, 900 | Gallery · Cinematic | Sari pallu trailing in evening light | Replace |
| `work-eyes.jpg` | makeup | 360, 240, 640, 480 | Gallery · Natural | Eye makeup and maang tikka | Replace |
| `work-jhumka.jpg` | makeup | 40, 520, 460, 460 | Gallery · Traditional | Jhumka and gajra | Replace |
| `work-bangles.jpg` | photography | 180, 850, 480, 480 | Gallery · Candid | Bangles and mehendi | Replace |
| `logo-ivory.svg` | `apps/web/public/brand/framesetu-logo-primary.svg` | Ivory wordmark, tagline group removed, viewBox trimmed | Header, footer | Brand | Keep, confirm bracket shape |

The style tags on the gallery are invented for this review. In the product a style needs evidence from a project linked to that offer.

## Replacing a placeholder

Supply creator-owned work with publication permission, keep the same file name or update `homepage.html`, check the crop at 1440 and 390, then run `node docs/design/phase-3/render-previews.cjs`. The smaller gallery crops are only 460–640 px wide and look soft on high-density screens, so ask for originals at least 1600 px on the long edge.
