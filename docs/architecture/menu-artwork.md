# Mobile and tablet menu artwork

Three photos come from FrameSetu's own collection: two by creator Jay Satve and one of founder Vijay More. The other three are illustrative stock images that represent themes, not FrameSetu founders, verified creators or portfolio submissions. The navigation labels carry the meaning, so the photos are decorative.

## Source record

FrameSetu's own photos were added on 27 December 2026. The stock photos were retrieved 26 December 2026 from [Pexels](https://www.pexels.com/license/). The local WebP derivatives use reduced dimensions and compression. The portrait originals were cropped for the contact sheet.

| Stable slot | Subject | Source |
| --- | --- | --- |
| `inspiration` | Couple at golden hour | Jay Satve |
| `categories` | Camera equipment and clapperboard | [cottonbro studio](https://www.pexels.com/photo/black-camera-lens-on-brown-table-3945314/) |
| `styles` | Bridal portrait | Jay Satve |
| `locations` | Raigad Fort | [ABHI MoRE](https://www.pexels.com/photo/aerial-view-of-raigad-fort-maharashtra-30308411/) |
| `trust` | Photographer reviewing a photo with a model | [Sanket Mishra](https://www.pexels.com/photo/young-indian-photographer-holding-a-professional-dslr-camera-and-showing-the-pictures-to-the-model-he-took-during-the-photoshoot-15598211/) |
| `our-story` | Founder Vijay More | FrameSetu |

## Publishing contract

The server component in `apps/web/src/features/header/Header.tsx` currently calls `resolveMenuArtwork()` with the bundled defaults. When the publication service exists, supply a single published snapshot to that function. Each slot maps to a record such as `{"src":"/media/menu/asset-42-v3.webp","x":50,"y":40}`. Coordinates are percentages from the top left for CSS object positioning. Use the stable slot identifiers above, independent of the menu order and translations.

1. Restrict editing and publishing to authorized staff. Store the media ID, slot, crop, revision, author, source, rights evidence and publication state. Keep originals and drafts private. Use the existing media pipeline for image validation, metadata stripping and versioned WebP derivatives.
2. Preview crops on narrow phones and tablets in both themes. Publish a revision only after checking rights and derivative availability. Update the published pointer transactionally with an audit entry and a revision check to prevent overwriting another editor's changes. Keep the prior revision for rollback.
3. Read only the published snapshot from a server-only operation. Serve approved derivatives through a same-origin route or CDN mapping at `/media/menu/`. Invalidate the public snapshot and page cache after publication or rollback. On withdrawal revoke the media, purge cached copies and restore a permitted fallback.
4. A missing or invalid slot uses its bundled default. If the read fails, log the failure server-side and render defaults. If a derivative fails to load, the menu retains a dark background, legible labels and working navigation.

The database, upload pipeline, staff editor and publication service are future work. No admin credentials or unpublished content are needed by the browser.
