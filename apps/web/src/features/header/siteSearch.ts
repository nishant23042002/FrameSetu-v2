import { crafts, creators, isSample, type Craft, type Photo } from "../creators/creators";
import { countFor, findCreators, matchingService, parseSearch, servicesOf, styles, towns, type Filters } from "../creators/directory";
import { routes } from "./content";

/** What the search window shows for a few typed words. Pure, so it is tested without a browser. */

export type CreatorHit = {
  slug: string;
  name: string;
  craft: Craft;
  base: string;
  /** The town asked for, when they travel there and live elsewhere. */
  visits?: string;
  photo: Photo;
  service: string;
  from: number;
  sample: boolean;
};

export type Choice = { group: "services" | "styles" | "places"; label: string; query: string; count: number };

export type Found = {
  /** What was searched for, after tidying the spelling and finishing a half-typed word. */
  query: string;
  corrected: boolean;
  /** The parts of the search that were understood. */
  understood: string[];
  total: number;
  hits: CreatorHit[];
  /** When nothing matches everything: the closest search that does find someone. */
  relaxed?: { without: string; query: string; total: number };
  /** Ways to narrow what was found. */
  narrow: Choice[];
  /** Services, styles and towns with the typed words in their names. */
  matches: Choice[];
};

const words = (value: string) => value.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const filler = new Set(["in", "near", "at", "for", "and", "the", "a"]);
const places = [...towns, ...styles].flatMap(words);
const vocabulary = [...new Set([
  ...places,
  ...[...servicesOf(), ...creators.map(({ name }) => name)].flatMap(words),
  "alibaug", "bridal", "film", "filmmaker", "films", "makeup", "photo", "photographer", "photography",
  "raigad", "shoot", "video", "videographer", "videography", "wedding", "artist",
])];

/** Edits between two words, counting two swapped letters as one. */
function distance(a: string, b: string) {
  const rows = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) rows[0]![j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let best = Math.min(rows[i - 1]![j]! + 1, rows[i]![j - 1]! + 1, rows[i - 1]![j - 1]! + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) best = Math.min(best, rows[i - 2]![j - 2]! + 1);
      rows[i]![j] = best;
    }
  }
  return rows[a.length]![b.length]!;
}

/** A misspelt word becomes the one known word it is closest to. Anything else is left as typed. */
function spell(word: string) {
  if (word.length < 4 || /\d/.test(word) || filler.has(word) || vocabulary.some((known) => known.startsWith(word))) return word;
  if (word.endsWith("s") && vocabulary.includes(word.slice(0, -1))) return word.slice(0, -1);
  let best = word.length < 7 ? 2 : 3;
  let close: string[] = [];
  for (const known of vocabulary) {
    if (known[0] !== word[0]) continue;
    const edits = distance(word, known);
    if (edits < best) { best = edits; close = [known]; }
    else if (edits === best && close.length) close.push(known);
  }
  return close.length === 1 ? close[0]! : word;
}

function read(query: string, scope?: Craft): Filters {
  const filters = parseSearch(query);
  return scope ? { ...filters, craft: scope } : filters;
}

/** Where a search leads: the creator list, keeping the chosen craft. */
export function resultsHref(query: string, scope?: Craft) {
  const address = [query && `q=${encodeURIComponent(query)}`, scope && `craft=${encodeURIComponent(scope)}`].filter(Boolean).join("&");
  return address ? `${routes.creators}?${address}` : routes.creators;
}

const best = (choices: Choice[]) => choices.filter(({ count }) => count > 0).sort((a, b) => b.count - a.count).slice(0, 4);

export const popularTowns = (scope?: Craft) =>
  best(towns.map((town) => ({ group: "places" as const, label: town, query: town, count: countFor({ craft: scope, town }) })));

function hitsFor(filters: Filters) {
  return findCreators(filters, "mixed").slice(0, 4).map((creator): CreatorHit => {
    const service = matchingService(creator, filters) ?? creator.services[0];
    return {
      slug: creator.slug,
      name: creator.name,
      craft: creator.craft,
      base: creator.base,
      visits: filters.town && creator.base !== filters.town ? filters.town : undefined,
      photo: service.photo,
      service: service.name,
      from: service.price[0],
      sample: isSample(creator),
    };
  });
}

/** A few creators to show before anything is typed. */
export const someCreators = (scope?: Craft) => hitsFor({ craft: scope }).slice(0, 3);

export function searchSite(input: string, scope?: Craft): Found {
  const typed = words(input.slice(0, 100));
  if (!typed.length) return { query: "", corrected: false, understood: [], total: 0, hits: [], narrow: [], matches: [] };

  const spelt = typed.map(spell);
  const corrected = spelt.join(" ") !== typed.join(" ");
  let query = corrected ? spelt.join(" ") : input.trim();
  let filters = read(query, scope);
  let total = countFor(filters);

  // "alib" is Alibag while it is being typed.
  const last = spelt.at(-1)!;
  if (!total && last.length >= 3) {
    const endings = [...new Set(places.filter((known) => known.startsWith(last) && known !== last))];
    if (endings.length === 1) {
      const finished = [...spelt.slice(0, -1), endings[0]].join(" ");
      const count = countFor(read(finished, scope));
      if (count) { query = finished; filters = read(finished, scope); total = count; }
    }
  }

  const { style, service, craft, town, text } = filters;
  const craftLabel = craft && !scope ? crafts[craft] : undefined;
  const plain = !style && !service && !craftLabel && !town;
  const understood = plain ? [] : [style, service ?? craftLabel, text, town].filter((part) => part !== undefined);

  let relaxed: Found["relaxed"];
  if (!total && !plain) {
    for (const part of ["town", "style", "text", "service"] as const) {
      const value = filters[part];
      if (!value) continue;
      const rest = { ...filters, [part]: undefined };
      const next = [rest.style, rest.service ?? (rest.craft && !scope ? crafts[rest.craft] : undefined), rest.text, rest.town].filter(Boolean).join(" ");
      const count = next ? countFor(read(next, scope)) : 0;
      if (count) { relaxed = { without: value, query: next, total: count }; break; }
    }
  }

  let narrow: Choice[] = [];
  if (total && !town && (service || craft || style || text)) {
    narrow = best(towns.map((name) => ({ group: "places", label: name, query: `${query} ${name}`, count: countFor({ ...filters, town: name }) })));
  } else if (total && town && !service && !text) {
    narrow = best(servicesOf(craft).map((name) => ({ group: "services", label: name, query: `${name} ${town}`, count: countFor({ ...filters, service: name }) })));
  }

  // Names with every typed word in them; failing that, with the word being typed.
  const sought = spelt.filter((word) => !filler.has(word));
  const named = (list: readonly string[], wanted: readonly string[]) => list.filter((label) => {
    const parts = words(label);
    return wanted.length > 0 && wanted.every((word) => parts.some((part) => part.startsWith(word)));
  });
  const offer = (group: Choice["group"], list: readonly string[]): Choice[] => {
    const all = named(list, sought);
    return (all.length ? all : named(list, sought.slice(-1)))
      // Not what has already been typed out in full.
      .filter((label) => !words(label).every((word) => spelt.includes(word)))
      .map((label) => {
        const place = group === "places";
        const count = countFor({ craft: scope, ...(place ? { town: label } : group === "services" ? { service: label, town } : { style: label, town }) });
        return { group, label, query: !place && town ? `${label} ${town}` : label, count };
      })
      .filter(({ count }) => count > 0)
      .slice(0, 4);
  };

  return {
    query,
    corrected,
    understood,
    total,
    hits: total ? hitsFor(filters) : [],
    relaxed,
    narrow,
    matches: [...offer("services", servicesOf(scope)), ...offer("styles", styles), ...offer("places", towns)],
  };
}
