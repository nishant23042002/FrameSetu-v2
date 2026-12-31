import { crafts, usesStock, type Creator, type Photo } from "./creators";
import { previewCollections, type Collection, type PortfolioItem } from "./portfolio";

/** A video on an approved provider. Only its ID is kept: a creator can never paste embed code. */
export type Video = { provider: "youtube" | "vimeo"; id: string };

export type Film = { id: string; title: string; poster: Photo; service?: string; video?: Video };

/**
 * Everything on a creator's page that their studio will edit, as a published revision supplies it. The layout
 * stays the same for everyone; whatever a creator has not added is simply left off.
 */
export type ProfileContent = {
  /** Up to three photographs across the top, chosen by the creator. */
  cover: readonly PortfolioItem[];
  /** One line under their name. */
  intro: string;
  portrait?: Photo;
  about?: readonly string[];
  since?: number;
  languages?: readonly string[];
  team?: string;
  collections: readonly Collection[];
  films: readonly Film[];
  /** What each service includes, by service name. */
  includes: Partial<Record<string, readonly string[]>>;
  /** A note, never a live calendar, with the day it was written. */
  availability?: { note: string; updated: string };
};

const videoIds = { youtube: /^[\w-]{11}$/, vimeo: /^\d{5,12}$/ };

/** The player for a video, or nothing if its ID is not one the provider would issue. */
export function embedSrc({ provider, id }: Video) {
  if (!videoIds[provider].test(id)) return undefined;
  return provider === "youtube"
    ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`
    : `https://player.vimeo.com/video/${id}?autoplay=1&dnt=1`;
}

/** The creator's pinned photographs, or else the first from each collection, topped up from whatever there is. */
export function coverFor(collections: readonly Collection[], pinned: readonly string[] = []) {
  const all = collections.flatMap(({ items }) => items);
  const chosen = pinned.flatMap((id) => all.find((item) => item.id === id) ?? []);
  const firsts = collections.flatMap(({ items }) => items.slice(0, 1));
  return [...new Map([...chosen, ...firsts, ...all].map((item) => [item.photo.src, item])).values()].slice(0, 3);
}

/** A photograph's shape, kept within what still looks right beside others. */
export const shapeOf = ({ width, height }: Photo) => Math.min(1.9, Math.max(0.62, width / height));

/**
 * Photographs grouped into rows that fill the width without cropping: about three upright ones, or an upright and
 * a wide one. A lone upright photograph left at the end joins the row before it.
 */
export function inRows<T extends { photo: Photo }>(items: readonly T[], full = 1.95) {
  const rows: T[][] = [];
  let row: T[] = [];
  let width = 0;
  for (const item of items) {
    row.push(item);
    width += shapeOf(item.photo);
    if (width >= full) {
      rows.push(row);
      row = [];
      width = 0;
    }
  }
  const last = rows.at(-1);
  if (last && row.length && width < 1) last.push(...row);
  else if (row.length) rows.push(row);
  return rows;
}

/** On a phone: which photographs take the full width, so that the two columns never leave a hole. */
export function fullWidth(items: readonly { photo: Photo }[]) {
  const wide = items.map(({ photo }) => photo.width > photo.height);
  // The first opens the collection. After it, upright photographs go in pairs.
  if (wide.length) wide[0] = true;
  for (let index = 1; index < items.length; index++) {
    if (wide[index]) continue;
    if (index + 1 < items.length && !wide[index + 1]) index++;
    else wide[index] = true;
  }
  return wide;
}

/** A plain summary of what a creator lists, for when they have not written their own line. */
export function summary({ craft, base, services }: Creator) {
  const kinds = new Intl.ListFormat("en-GB").format(
    services.map(({ short }, index) => (index ? short.toLowerCase() : short)),
  );
  return `${kinds} ${crafts[craft].toLowerCase()} from ${base}.`;
}

// Everything below is placeholder content for the preview. Sample studios are written out in full so the whole
// layout can be seen; real creators get nothing they have not supplied.

const sampleIntros: Record<string, string> = {
  "indigo-and-paper": "Commission a portrait or a canvas for someone you love.",
  "mogra-mehendi": "Bridal and engagement mehendi at home or at your venue.",
  "aangan-colour-studio": "Handmade rangoli and live painting for wedding celebrations.",
  "tamarind-lane-studio": "Unhurried wedding photography along the Alibag coast.",
  "blue-jetty-pictures": "Couples and celebrations, photographed around Murud.",
  "marigold-hour": "Warm, candid pictures of the whole family, not only the couple.",
  "monsoon-reel": "Wedding films that sound as good as they look.",
  "long-take-films": "Event and wedding films, from the ground and from the air.",
  "kesar-and-kohl": "Bridal makeup that still looks like you.",
  "vermilion-room": "Bold bridal looks, hair and saree draping in one place.",
  "window-light-beauty": "Soft, skin-first makeup for brides and their families.",
};

const sampleAbout = {
  Artist: ["Tell us about the occasion, the colours you love and the date you have in mind. We’ll agree on the design and time needed before you book."],
  Photographer: [
    "We photograph weddings and family days as they unfold: the haldi that gets out of hand, the quiet minute before the muhurta.",
    "You meet whoever will shoot your day before you book, and you can look through whole albums, not only the highlights.",
  ],
  Filmmaker: [
    "We film with two cameras and record the vows and music cleanly, so the film sounds the way the day felt.",
    "Each project ends with a short film you will want to share and a longer edit for the family.",
  ],
  "Makeup artist": [
    "We start with a trial and your own references, then plan makeup, hair and draping around the timings of the day.",
    "We come to your home or venue and stay ready with touch-ups through the long hours.",
  ],
} as const;

const sampleIncludes: Record<string, readonly string[]> = {
  "Wedding Photography": ["Full-day coverage", "Two photographers", "Edited online gallery", "Printed album"],
  "Engagement Photography": ["Up to 4 hours", "Family portraits", "Edited online gallery"],
  "Pre-wedding Photography": ["One location, 3 hours", "Two outfit changes", "30 edited photographs"],
  "Event Photography": ["Up to 5 hours", "Edited online gallery"],
  "Wedding Films": ["Two cameras with sound", "4–6 minute highlight film", "Full ceremony edit"],
  "Pre-wedding Films": ["Half-day shoot", "2–3 minute film", "One reel for sharing"],
  "Event Videography": ["Up to 5 hours", "3 minute highlight film", "Full-length edit"],
  "Drone Videography": ["Aerial shots where flying is permitted", "Edited clips"],
  "Bridal Makeup": ["Trial before the day", "Hairstyling", "Saree draping", "Touch-ups"],
  "Engagement Makeup": ["Makeup and hair", "Touch-ups"],
  "Party & Guest Makeup": ["Makeup for one guest", "Simple hairstyling"],
  "Hairstyling": ["Styling for one person", "Flowers and accessories fixed"],
  "Saree Draping": ["Nauvari or six-yard draping", "Pinned to last the day"],
};

// No sample video is linked: each shows its still until a creator adds a real one.
const sampleFilms: Record<string, readonly [title: string, service: number][]> = {
  "monsoon-reel": [["Walking into the evening", 0], ["Haldi morning", 1], ["Under the confetti", 2]],
  "long-take-films": [["Behind the stabiliser", 0], ["A haldi in full colour", 1], ["Raigad from above", 2]],
};

const realPortraits: Record<string, Photo> = {
  "bharat-thakre": {
    src: "/media/story/bharat-thakre.webp", width: 880, height: 1323,
    alt: "Bharat Thakre holding a camera", position: "50% 20%",
  },
};

export function previewContent(creator: Creator): ProfileContent {
  const collections = previewCollections(creator);
  const sample = usesStock(creator);
  return {
    collections,
    cover: coverFor(collections),
    intro: sampleIntros[creator.slug] ?? summary(creator),
    portrait: realPortraits[creator.slug],
    films: (sampleFilms[creator.slug] ?? []).map(([title, at]) => {
      const service = creator.services[at]!;
      return { id: title, title, service: service.name, poster: service.photo };
    }),
    includes: sample ? sampleIncludes : {},
    ...(sample && {
      about: sampleAbout[creator.craft],
      since: 2019,
      languages: ["Marathi", "Hindi", "English"],
      team: "2–3 people",
      availability: {
        note: creator.craft === "Artist" ? "Ask about weekend dates and lead times for custom work." :
          "Open to enquiries for the coming wedding season. Muhurta dates fill first, so ask early.",
        updated: "2026-12-01",
      },
    }),
  };
}
