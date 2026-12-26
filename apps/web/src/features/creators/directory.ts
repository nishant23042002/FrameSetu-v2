import { crafts, creators, type Craft, type Creator } from "./creators";

export const sorts = ["mixed", "name", "price"] as const;
export type Sort = (typeof sorts)[number];
export type Filters = { craft?: Craft; town?: string; service?: string };

const unique = (values: readonly string[]) => [...new Set(values)].sort((a, b) => a.localeCompare(b));

export const craftNames = Object.keys(crafts) as Craft[];
export const towns = unique(creators.flatMap(({ base, covers }) => [base, ...covers]));

/** Every service on offer, or only those from one craft. */
export function servicesOf(craft?: Craft) {
  return unique(creators.filter((creator) => !craft || creator.craft === craft).flatMap(({ services }) => services.map(({ name }) => name)));
}

function matches(creator: Creator, { craft, town, service }: Filters) {
  return (!craft || creator.craft === craft)
    // Someone who travels to a town belongs in its results too.
    && (!town || creator.base === town || creator.covers.includes(town))
    && (!service || creator.services.some(({ name }) => name === service));
}

export const countFor = (filters: Filters) => creators.filter((creator) => matches(creator, filters)).length;

export function findCreators(filters: Filters, sort: Sort) {
  const found = creators.filter((creator) => matches(creator, filters));
  const from = ({ services }: Creator) => services.find(({ name }) => name === filters.service)?.price[0] ?? 0;
  if (sort === "name") return found.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "price") return found.sort((a, b) => from(a) - from(b));
  // The usual mix, with the people who live in the chosen town first.
  return found.sort((a, b) => Number(b.base === filters.town) - Number(a.base === filters.town));
}

/** Reads the choices kept in the address, and ignores anything that is not on offer. */
export function readChoices(params: Pick<URLSearchParams, "get">): { filters: Filters; sort: Sort } {
  const craft = craftNames.find((name) => name === params.get("craft"));
  const town = towns.find((name) => name === params.get("town"));
  const service = servicesOf(craft).find((name) => name === params.get("service"));
  const asked = sorts.find((name) => name === params.get("sort")) ?? "mixed";
  // Prices only compare like for like, within one service.
  return { filters: { craft, town, service }, sort: asked === "price" && !service ? "mixed" : asked };
}
