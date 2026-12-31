import { catalogue } from "./catalogue";
import { distinctPlaces, placeKey } from "@framesetu/contracts/locations";
import { artistGroups } from "@framesetu/contracts/catalogue";
import { works } from "../inspiration/works";
import { crafts, creators, type Craft, type Creator, type Service } from "./creators";

export const sorts = ["mixed", "name", "price"] as const;
export type Sort = (typeof sorts)[number];
export type Filters = { craft?: Craft; town?: string; service?: string; style?: string; max?: string; text?: string };

const unique = (values: readonly string[]) => [...new Set(values)].sort((a, b) => a.localeCompare(b));

export const craftNames = Object.keys(crafts) as Craft[];
export function servicePlaces(creator: Creator, service: Service) {
  return service.towns ?? [creator.base, ...creator.covers];
}

export const towns = unique(distinctPlaces(creators.flatMap(creator =>
  [creator.base, ...creator.services.flatMap(service => servicePlaces(creator, service))])));
const searchTowns = [...towns].sort((a, b) => b.length - a.length);
const workStyles = new Map<string, string>(works.map(({ src, style }) => [src, style]));
export const styleFor = (src: string) => workStyles.get(src);
export const styles = unique(creators.flatMap(({ services }) =>
  services.map(({ photo }) => workStyles.get(photo.src)).filter((style) => style !== undefined),
));

/** Every service on offer, or only those from one craft. */
export function servicesOf(craft?: Craft) {
  return unique(creators.filter((creator) => !craft || creator.craft === craft).flatMap(({ services }) => services.map(({ name }) => name)));
}

function normalize(value: string) {
  return value.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();
}

/** Match style, service and budget on the same work. A creator's other photos don't inherit its style. */
export function matchingService(creator: Creator, { service, style, max, text, town }: Filters): Service | undefined {
  const words = normalize(text ?? "").split(" ");
  if (text && !words[0]) return undefined;
  const name = normalize(creator.name);
  return creator.services.find((item) => {
    const label = normalize(item.name);
    if (text === "wedding" && label.startsWith("pre wedding")) return false;
    return (!service || item.name === service)
      && (!town || servicePlaces(creator, item).some(place => placeKey(place) === placeKey(town)))
      && (!style || workStyles.get(item.photo.src) === style)
      && (!max || item.price[0] <= Number(max))
      && words.every((word) => name.includes(word) || label.split(" ").some((part) => part.startsWith(word)));
  });
}

function matches(creator: Creator, filters: Filters) {
  const { craft } = filters;
  return (!craft || creator.craft === craft)
    && matchingService(creator, filters) !== undefined;
}

export const countFor = (filters: Filters, source = creators) => source.filter((creator) => matches(creator, filters)).length;

export function findCreators(filters: Filters, sort: Sort, source = creators) {
  const found = source.filter((creator) => matches(creator, filters));
  const from = ({ services }: Creator) => services.find(({ name }) => name === filters.service)?.price[0] ?? 0;
  if (sort === "name") return found.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "price") return found.sort((a, b) => from(a) - from(b));
  // The usual mix, with the people who live in the chosen town first.
  return found.sort((a, b) => Number(b.base === filters.town) - Number(a.base === filters.town));
}

/** Translate a search into editable choices. Keep unfamiliar words so they can't silently broaden a search. */
export function parseSearch(query: string): Filters {
  let phrase = normalize(query)
    .replace(/\balibaug\b/g, "alibag")
    .replace(/\b(?:cinematic wedding films|wedding cinematic films)\b/g, "wedding films")
    .replace(/\b(?:photographers?|photos?)\b/g, "photography")
    .replace(/\b(?:filmmakers?|videographers?|videos?|film)\b/g, "films")
    .replace(/\bmakeup artists?\b/g, "makeup")
    .replace(/\b(?:mehndi|mehandi)\b/g, "mehendi");
  const take = (values: readonly string[]) => {
    const choice = values.find((value) => ` ${phrase} `.includes(` ${normalize(value)} `));
    if (choice) phrase = ` ${phrase} `.replace(` ${normalize(choice)} `, " ").trim();
    return choice;
  };
  const town = take(searchTowns) ?? phrase.match(/\b(?:in|near|at) (.+)$/)?.[1];
  if (town && !towns.includes(town)) phrase = phrase.replace(/\b(?:in|near|at) .+$/, "");
  phrase = phrase.replace(/\b(?:in|near|at|for|and|raigad)\b/g, " ").replace(/ +/g, " ").trim();
  const style = take(styles);
  const service = take(Object.values(catalogue).flat());
  const artists = take(artistGroups.map(group => group.label));
  const category = artists ? crafts.Artist : take(Object.values(crafts));
  const craft = craftNames.find((name) => crafts[name] === category);
  return { town, style, service, craft, text: phrase || (!town && !style && !service && !craft ? query : undefined) };
}

/** Read URL filters, preserving the existing directory links and their price-sort rules. */
export function readChoices(params: Pick<URLSearchParams, "get">): { filters: Filters; sort: Sort } {
  const query = params.get("q")?.trim().slice(0, 100);
  const parsed = query ? parseSearch(query) : {};
  const craft = craftNames.find((name) => name === params.get("craft")) ?? parsed.craft;
  const townParam = params.get("town");
  const town = towns.find((name) => townParam && placeKey(name) === placeKey(townParam)) ?? parsed.town;
  const requested = params.get("service") ?? parsed.service;
  const names = craft ? catalogue[craft] : Object.values(catalogue).flat();
  const service = names.find((name) => name === requested) ?? servicesOf(craft).find((name) => name === requested);
  const asked = sorts.find((name) => name === params.get("sort")) ?? "mixed";
  // Prices only compare like for like, within one service.
  const filters: Filters = { ...parsed, craft, town, service };
  const style = styles.find((name) => name === params.get("style")) ?? parsed.style;
  const max = params.get("max");
  const text = params.get("text")?.trim().slice(0, 100);
  // An unlisted place typed into search must survive a subsequent filter change.
  if (townParam && params.get("unlisted") === "1" && !towns.includes(town ?? "")) filters.town = townParam.slice(0, 100);
  if (style) filters.style = style;
  if (service && max && /^[1-9]\d{0,7}$/.test(max)) filters.max = max;
  if (text) filters.text = text;
  return { filters, sort: asked === "price" && !service ? "mixed" : asked };
}
