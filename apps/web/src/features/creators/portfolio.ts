import { works } from "../inspiration/works";
import type { Creator, Photo } from "./creators";
import { styleFor } from "./directory";
import { sampleWork } from "./samples";

export type PortfolioItem = {
  id: string;
  photo: Photo;
  style?: string;
  caption?: string;
  collection: string;
};

export type Collection = {
  id: string;
  label: string;
  service?: string;
  /** The creator's own words about this set of work. */
  description?: string;
  items: readonly PortfolioItem[];
};

// Preview assignments only. A published Studio revision supplies ordered collections and stable item IDs.
// The lens's three lead photos remain independent of the number of items in each collection.
const extraWork: Record<string, Record<string, string[]>> = {
  "jay-satve": {
    Portrait: ["jay-satve-bridal", "jay-satve-editorial"],
    Event: ["jay-satve-concert"],
    "Pre-wedding": ["jay-satve-couple"],
  },
  "bharat-thakre": {
    Wedding: ["bharat-thakre-garland", "bharat-thakre-wedding-details", "bharat-thakre-evening-portrait"],
    "Pre-wedding": ["bharat-thakre-couple", "bharat-thakre-walk"],
    Portrait: ["bharat-thakre-candid"],
  },
};

export function previewCollections(creator: Creator): Collection[] {
  const library = [...(creator.more ?? []), ...works.filter((work) => work.creator === creator.name)];
  const extras = extraWork[creator.slug];
  return creator.services.map((service) => {
    const photos = [service.photo, ...(sampleWork[creator.slug]?.[service.short] ?? [])];
    for (const name of extras?.[service.short] ?? []) {
      const photo = library.find(({ src }) => src.endsWith(`/${name}.webp`));
      if (photo) photos.push(photo);
    }
    return {
      id: service.short,
      label: service.short,
      service: service.name,
      items: photos.map((photo) => ({
        id: photo.src,
        photo,
        collection: service.short,
        style: styleFor(photo.src),
        caption: works.find(({ src }) => src === photo.src)?.title,
      })),
    };
  });
}

/** Start with a representative image from each collection, then continue in the creator's order. */
export function portfolioOverview(collections: readonly Collection[]) {
  const items: PortfolioItem[] = [];
  const longest = Math.max(0, ...collections.map(({ items }) => items.length));
  for (let index = 0; index < longest; index++) {
    for (const collection of collections) {
      const item = collection.items[index];
      if (item) items.push(item);
    }
  }
  return items;
}
