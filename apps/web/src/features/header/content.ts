import { servicesOf, styles, towns } from "../creators/directory";

export type SearchSuggestion = { group: "services" | "styles" | "places"; label: string };

export const routes = {
  home: "/",
  join: "/creator/application",
  signIn: "/sign-in",
  creators: "/creators",
  shortlist: "/shortlist",
  track: "/track",
  privatePreview: "/track/preview",
  compareQuotes: "/track/preview/compare",
  enquire: "/enquire",
  confirmation: "/enquire/confirmation",
  compare: "/compare",
  story: "/our-story",
  trust: "/trust",
  help: "/help",
  contact: "/contact",
  report: "/report",
  terms: "/terms",
  privacy: "/privacy",
  /** Until dedicated craft pages exist, the tiles open the filtered creator directory. */
  craftBase: null as string | null,
};

/** Links grouped under "Discover"; the other header links stand alone. */
export const DISCOVER_IDS: readonly string[] = ["inspiration", "categories", "styles", "locations"];

export const links = [
  { id: "inspiration", label: "Inspiration", href: "/#feed" },
  { id: "categories", label: "Creators", href: routes.creators },
  { id: "styles", label: "Styles", href: "/#styles" },
  { id: "locations", label: "Locations", href: "/#locations" },
  { id: "trust", label: "Trust", href: routes.trust },
  { id: "our-story", label: "Our Story", href: routes.story },
] as const;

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
  statement: "Every moment deserves its *frame.*",
  desc: {
    inspiration: "Fresh work from creators near you",
    categories: "Photography, films and makeup",
    styles: "Pick a look, then find who creates it",
    locations: "Creators town by town across Raigad",
    trust: "How verification and reviews work",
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

export const popular = ["Wedding in Alibag", "Wedding Films in Alibag", "Bridal Makeup in Alibag"];

const names: Record<SearchSuggestion["group"], readonly string[]> = {
  services: servicesOf(),
  styles,
  places: towns,
};

export const suggestions: SearchSuggestion[] = (["services", "styles", "places"] as const).flatMap((group) =>
  names[group].map((label) => ({ group, label })),
);
