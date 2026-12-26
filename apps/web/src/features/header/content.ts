/**
 * The header's fixed content. The wording is the first FrameSetu site's (web/messages/en.json) and the
 * search names are what framesetu.in listed on 2026-12-26. There is no catalogue here yet, so replace
 * `suggestions` and `popular` with real data when there is one.
 */
export type SearchSuggestion = { group: "services" | "styles" | "places"; label: string };

/** Home sections grouped under "Discover"; the other header links stand alone. */
export const DISCOVER_IDS: readonly string[] = ["inspiration", "categories", "styles", "locations"];

export const links = [
  { id: "inspiration", label: "Inspiration", href: "/#feed" },
  { id: "categories", label: "Categories", href: "/#categories" },
  { id: "styles", label: "Styles", href: "/#styles" },
  { id: "locations", label: "Locations", href: "/#locations" },
  { id: "trust", label: "Trust", href: "/#trust" },
  { id: "our-story", label: "Our Story", href: "/our-story" },
] as const;

export const routes = {
  home: "/",
  join: "/creator/application",
  signIn: "/sign-in",
  categories: "/#categories",
  /** Set to "/discover" once the results page is built; until then the search panel says so. */
  search: null as string | null,
  /** Set to the category pages' base address once they exist; until then the craft tiles go to `categories`. */
  craftBase: null as string | null,
};

export const copy = {
  home: "FRAMESETU home",
  wordmark: "FRAMESETU",
  nav: "Main",
  menu: "Menu",
  closeMenu: "Close menu",
  toDark: "Switch to dark theme",
  toLight: "Switch to light theme",
  join: "Join as a Creator",
  signIn: "Sign in",
  shortlist: "Shortlist",
  search: "Search",
  searchDialog: "Search FRAMESETU",
  searchPlaceholder: "Search styles, services or towns",
  searchClose: "Close search",
  searchTry: "Try “{q}”",
  jumpTo: "Jump to",
  groupPopular: "Popular",
  groupServices: "Services",
  groupStyles: "Styles",
  groupPlaces: "Places",
  noMatch: "No match yet.",
  soon: "Search results are built in the next update.",
  statement: "Every moment deserves its *frame.*",
  desc: {
    inspiration: "Fresh work from creators near you",
    categories: "Photography, films, makeup and salons",
    styles: "Pick a look, then find who creates it",
    locations: "Creators town by town across Raigad",
    trust: "Every creator is checked before going live",
    "our-story": "Why we built this, and who is behind it",
  } as Record<string, string>,
  discover: "Discover",
  megaTitle: "Find your *look*",
  megaLead: "Explore photography, films and makeup across Raigad. Start with a style you love.",
  popularNow: "Popular right now",
  craftsTitle: "Browse by craft",
  craftPhoto: "Photography",
  craftFilm: "Films",
  craftBeauty: "Makeup",
  craftSalon: "Salon",
  themeLabel: "Appearance",
  kbdNavigate: "Navigate",
  kbdSelect: "Select",
  kbdClose: "Close",
};

export type HeaderCopy = typeof copy;

export const popular = ["Wedding in Alibag", "Wedding Cinematic Films in Alibag", "Bridal Makeup in Alibag"];

const names: Record<SearchSuggestion["group"], string[]> = {
  services: [
    "Skin Care", "Bridal Makeup", "Wedding", "Wedding Cinematic Films", "Hair Treatments", "Pre-Wedding Films",
    "Engagement Makeup", "Pre-Wedding", "Candid", "Nail Art", "Event Videography", "Party Makeup", "Spa Services",
    "Commercial Films", "HD Makeup", "Portrait and Fashion", "Drone Videography", "Airbrush Makeup",
    "Reels and Social Media Videos", "Hairstyling", "Maternity and Baby", "Saree Draping", "Event",
  ],
  styles: [
    "Cinematic", "Traditional", "Candid", "Editorial", "Minimal", "Luxury", "Creative", "Natural", "Natural Makeup",
    "Glam Makeup", "HD Bridal", "Airbrush", "Traditional Bridal", "Minimal Bridal",
  ],
  places: ["Alibag", "Panvel", "Kharghar", "Pen"],
};

export const suggestions: SearchSuggestion[] = (["services", "styles", "places"] as const).flatMap((group) =>
  names[group].map((label) => ({ group, label })),
);
