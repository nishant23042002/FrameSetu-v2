import { servicesOf, styles, towns } from "../creators/directory";

export type SearchSuggestion = { group: "services" | "styles" | "places"; label: string };

export const routes = {
  home: "/",
  join: "/creator/application",
  creatorSignIn: "/creator/sign-in",
  creatorDashboard: "/creator/dashboard",
  creatorAccount: "/creator/application/account",
  creatorBusiness: "/creator/application/business",
  creatorServices: "/creator/application/services",
  creatorPackages: "/creator/application/packages",
  creatorPortfolio: "/creator/application/portfolio",
  creatorContact: "/creator/application/contact",
  creatorReview: "/creator/application/review",
  creatorStatus: "/creator/application/status",
  creators: "/creators",
  shortlist: "/shortlist",
  saved: "/account/saved",
  settings: "/account/settings",
  devices: "/account/devices",
  enquiries: "/account/enquiries",
  track: "/track",
  privatePreview: "/track/preview",
  bookingResponse: "/track/preview/booking",
  completion: "/track/preview/completion",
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
  jumpTo: "Go to",
  searchAnything: "Name, service, style or town",
  searchClear: "Clear search",
  scope: "Show",
  scopeAll: "All",
  groupRecent: "Recent",
  recentClear: "Clear",
  forgetRecent: "Clear recent",
  groupCreators: "Creators",
  creatorsToKnow: "Creators to know",
  byTown: "Browse by town",
  narrow: "Narrow it down",
  closest: "Closest matches",
  seeCreators: "See {people}",
  oneCreator: "1 creator",
  manyCreators: "{n} creators",
  searchFor: "Search for “{q}”",
  noMatch: "Nothing matches all of that yet",
  matching: "Matching “{q}”",
  without: "Without “{part}”",
  showingFor: "Showing results for “{q}”",
  travelsTo: "travels to {town}",
  sample: "Sample",
  fromPrice: "from {price}",
  groupPopular: "Popular",
  groupServices: "Services",
  groupStyles: "Styles",
  groupPlaces: "Places",
  statement: "Every moment deserves its *frame.*",
  desc: {
    inspiration: "Fresh work from creators near you",
    categories: "Photography, films, makeup and artists",
    styles: "Pick a look, then find who creates it",
    locations: "Creators town by town, from Mumbai to Raigad",
    trust: "How verification and reviews work",
    "our-story": "Why we built this, and who is behind it",
  } as Record<string, string>,
  discover: "Discover",
  megaTitle: "Find your *look*",
  megaLead: "Explore photography, films, makeup and artists near you. Start with a style you love.",
  popularNow: "Popular right now",
  craftsTitle: "Browse by craft",
  craftPhoto: "Photography",
  craftFilm: "Films",
  craftBeauty: "Makeup",
  craftArtists: "Artists",
  craftSalon: "Salon",
  themeLabel: "Appearance",
  kbdNavigate: "Navigate",
  kbdSelect: "Select",
  kbdClose: "Close",
};

export type HeaderCopy = typeof copy;

export const popular = ["Wedding in Alibag", "Wedding Films in Alibag", "Bridal Makeup in Alibag", "Bridal Mehendi in Roha"];

const names: Record<SearchSuggestion["group"], readonly string[]> = {
  services: servicesOf(),
  styles,
  places: towns,
};

export const suggestions: SearchSuggestion[] = (["services", "styles", "places"] as const).flatMap((group) =>
  names[group].map((label) => ({ group, label })),
);
