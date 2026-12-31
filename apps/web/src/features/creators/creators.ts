import { samples } from "./samples";
import { pilot, showcase } from "../../showcase";

/** What each creator is called, and the craft they are found under. */
export const crafts = { Photographer: "Photography", Filmmaker: "Films", "Makeup artist": "Makeup", Artist: "Artists" } as const;
export type Craft = keyof typeof crafts;

/** `src` is under /media. */
export type Photo = { src: string; width: number; height: number; alt: string; position: string };

export type Service = {
  name: string;
  /** Published offer coverage. Older profiles use the creator's shared areas. */
  towns?: readonly string[];
  /** Short enough to be engraved on the lens ring and to fit three across a phone. */
  short: string;
  /** The usual range in rupees. */
  price: readonly [from: number, to?: number];
  unit: string;
  photo: Photo;
};

export type Creator = {
  /** The address of their page. It stays the same if the name changes. */
  slug: string;
  name: string;
  craft: Craft;
  base: string;
  covers: readonly string[];
  /** The ring has six stops, so each creator leads with exactly three services. */
  services: readonly [Service, Service, Service];
  /** Photographs shown in the full-screen portfolio after the three above. */
  more?: readonly Photo[];
  samplePackage?: { title: string; price: number; description: string };
};

// Sample prices and towns for the preview. Real ones come from published creator profiles.
const members: readonly Creator[] = [
  {
    slug: "bharat-thakre",
    name: "Bharat Thakre",
    craft: "Photographer",
    base: "Roha",
    covers: ["Pali", "Mangaon", "Alibag", "Pen"],
    services: [
      {
        name: "Wedding Photography",
        short: "Wedding",
        price: [25000, 60000],
        unit: "per event",
        photo: {
          src: "/media/hero/bharat-thakre-traditional.webp",
          width: 1078,
          height: 1620,
          alt: "A bride in a green sari touching the groom’s cheek at night",
          position: "50% 46%",
        },
      },
      {
        name: "Pre-wedding Photography",
        short: "Pre-wedding",
        price: [8000, 18000],
        unit: "per session",
        photo: {
          src: "/media/inspiration/bharat-thakre-garden-twirl.webp",
          width: 1085,
          height: 1620,
          alt: "A man twirling his partner in a teal sari under a tree",
          position: "50% 32%",
        },
      },
      {
        name: "Portrait Photography",
        short: "Portrait",
        price: [3500, 9000],
        unit: "per session",
        photo: {
          src: "/media/creators/bharat-thakre-saree.webp",
          width: 998,
          height: 1500,
          alt: "A woman in a dark green sari and gold jewellery at night",
          position: "50% 16%",
        },
      },
    ],
    more: [
      {
        src: "/media/creators/bharat-thakre-couple.webp",
        width: 998,
        height: 1500,
        alt: "A couple in blue and white smiling at each other outdoors",
        position: "50% 36%",
      },
      {
        src: "/media/creators/bharat-thakre-garland.webp",
        width: 1200,
        height: 798,
        alt: "Hands placing a flower garland during a wedding ceremony",
        position: "50% 50%",
      },
      {
        src: "/media/creators/bharat-thakre-walk.webp",
        width: 1031,
        height: 1500,
        alt: "A couple walking beneath trees in white and magenta",
        position: "50% 34%",
      },
    ],
  },
  {
    slug: "jay-satve",
    name: "Jay Satve",
    craft: "Photographer",
    base: "Panvel",
    covers: ["Karjat", "Alibag", "Pen", "Roha"],
    services: [
      {
        name: "Portrait Photography",
        short: "Portrait",
        price: [5000, 14000],
        unit: "per session",
        photo: {
          src: "/media/inspiration/jay-satve-bridal-portrait.webp",
          width: 853,
          height: 1280,
          alt: "A woman in a red blouse and gold jewellery resting her chin on her hand",
          position: "50% 36%",
        },
      },
      {
        name: "Event Photography",
        short: "Event",
        price: [15000, 40000],
        unit: "per event",
        photo: {
          src: "/media/inspiration/jay-satve-on-stage.webp",
          width: 854,
          height: 1281,
          alt: "A singer reaching out to the crowd under purple stage lights",
          position: "50% 72%",
        },
      },
      {
        name: "Pre-wedding Photography",
        short: "Pre-wedding",
        price: [10000, 22000],
        unit: "per session",
        photo: {
          src: "/media/inspiration/jay-satve-golden-hour.webp",
          width: 832,
          height: 1040,
          alt: "A couple looking at each other against a bright sky",
          position: "50% 30%",
        },
      },
    ],
    more: [
      {
        src: "/media/creators/jay-satve-bridal.webp",
        width: 853,
        height: 1280,
        alt: "A bride in a red blouse and cream sari looking down at her jewellery",
        position: "50% 44%",
      },
      {
        src: "/media/creators/jay-satve-concert.webp",
        width: 854,
        height: 1281,
        alt: "A singer performing on stage under spotlights",
        position: "50% 42%",
      },
      {
        src: "/media/creators/jay-satve-couple.webp",
        width: 832,
        height: 1040,
        alt: "A couple lying on the grass with their hands reaching towards the camera",
        position: "50% 54%",
      },
    ],
  },
];

/** Crafts take turns, so a long list of photographers never buries the makeup artists. */
export function takeTurns(list: readonly Creator[]) {
  const turn = new Map<Creator, number>();
  const seen: Partial<Record<Craft, number>> = {};
  for (const creator of list) turn.set(creator, (seen[creator.craft] = (seen[creator.craft] ?? 0) + 1));
  const place = Object.keys(crafts);
  return [...list].sort((a, b) => turn.get(a)! - turn.get(b)! || place.indexOf(a.craft) - place.indexOf(b.craft));
}

/** Everyone, in the order they are shown: real creators first, then the samples. */
export const creators: readonly Creator[] = [...takeTurns(members), ...takeTurns(samples)];

/** The homepage shows the first few however long the list grows. Everyone else is on /creators. */
export const featured = creators.slice(0, 6);

export const usesStock = (creator: Creator) => samples.some(({ slug }) => slug === creator.slug);
export const isSample = (creator: Creator) => showcase || pilot || usesStock(creator);

export function portfolioPhotos(creator: Creator) {
  return [...creator.services.map(({ photo }) => photo), ...(creator.more ?? [])];
}

/** Stock photographs are described, but never credited to a sample studio. */
export const describe = (creator: Creator, { alt }: Photo) => (usesStock(creator) ? alt : `${alt}, by ${creator.name}`);

const rupees = new Intl.NumberFormat("en-IN");

export function combinedPrices(services: readonly Service[]): Service["price"] {
  const from = Math.min(...services.map(item => item.price[0]));
  const upper = services.flatMap(item => item.price[1] === undefined ? [] : [item.price[1]]);
  return upper.length === services.length ? [from, Math.max(...upper)] : [from];
}

export function priceRange({ price: [from, to] }: Pick<Service, "price">) {
  return to === undefined ? `From ₹${rupees.format(from)}` : `₹${rupees.format(from)}–₹${rupees.format(to)}`;
}
