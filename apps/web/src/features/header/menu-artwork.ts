import "server-only";
import { z } from "zod";
import { links } from "./content";

type MenuSlot = (typeof links)[number]["id"];

const artwork = z.object({
  // Only published, versioned image derivatives on the public media path.
  src: z.string().regex(/^\/media\/menu\/[a-z0-9][a-z0-9-]*\.webp$/),
  x: z.number().min(0).max(100),
  y: z.number().min(0).max(100),
});

export type MenuArtwork = Record<MenuSlot, z.infer<typeof artwork>>;

const defaults: MenuArtwork = {
  inspiration: { src: "/media/menu/inspiration-jay-satve.webp", x: 50, y: 44 },
  categories: { src: "/media/menu/categories-3945314.webp", x: 50, y: 30 },
  styles: { src: "/media/menu/styles-jay-satve.webp", x: 40, y: 30 },
  locations: { src: "/media/menu/locations-30308411.webp", x: 50, y: 45 },
  trust: { src: "/media/menu/trust-15598211.webp", x: 54, y: 38 },
  "our-story": { src: "/media/menu/our-story-vijay-more.webp", x: 50, y: 20 },
};

// The future public content read supplies published records keyed by link ID.
// An invalid or missing record affects only its own slot.
export function resolveMenuArtwork(published: Partial<Record<MenuSlot, unknown>> = {}): MenuArtwork {
  const resolved = { ...defaults };
  for (const { id } of links) {
    const result = artwork.safeParse(published[id]);
    if (result.success) resolved[id] = result.data;
  }
  return resolved;
}
