import { creators, isSample, type Craft, type Photo } from "../creators/creators";
import { servicesOf } from "../creators/directory";
import { sampleWork } from "../creators/samples";
import { frames } from "../hero/frames";

export type Offer = {
  name: string;
  /** How many creators offer it. */
  creators: number;
  price: readonly [from: number, to: number];
  unit: string;
  photo: Photo;
  /** The creator for their own work, the photographer for stock. Absent where that is not recorded. */
  credit?: { name: string; source?: string };
};

/** The services of one craft, the most widely offered first, each with a price range and a photograph. */
export function categoryServices(craft: Craft): Offer[] {
  const used = new Set<string>();
  return servicesOf(craft)
    .map((name) => {
      const offered = creators
        .filter((creator) => creator.craft === craft)
        .flatMap((creator) => creator.services.filter((service) => service.name === name).map((service) => ({ creator, service })));
      // A day rate and an event price are never combined into one range.
      const unit = offered[0]!.service.unit;
      const alike = offered.filter(({ service }) => service.unit === unit);
      const price = [
        Math.min(...alike.map(({ service }) => service.price[0])),
        Math.max(...alike.map(({ service }) => service.price[1])),
      ] as const;
      return { name, unit, price, offered };
    })
    .sort((a, b) => b.offered.length - a.offered.length || b.price[1] - a.price[1])
    .map(({ name, unit, price, offered }) => {
      // A creator's own work comes before stock, and a photograph is not repeated within a category.
      const choices = [
        ...offered.map(({ creator, service }) => ({ creator, photo: service.photo })),
        ...offered.flatMap(({ creator, service }) => (sampleWork[creator.slug]?.[service.short] ?? []).map((photo) => ({ creator, photo }))),
      ].sort((a, b) => Number(isSample(a.creator)) - Number(isSample(b.creator)));
      const pick = choices.find(({ photo }) => !used.has(photo.src)) ?? choices[0]!;
      used.add(pick.photo.src);

      const stock = frames.find((frame) => frame.src === pick.photo.src);
      const credit = !isSample(pick.creator) ? { name: pick.creator.name }
        : stock && "source" in stock ? { name: stock.credit, source: stock.source }
        : undefined;
      return { name, unit, price, creators: offered.length, photo: pick.photo, credit };
    });
}
