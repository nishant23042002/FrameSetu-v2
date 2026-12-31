import { describe, expect, it } from "vitest";
import { catalogue } from "../creators/catalogue";
import { creators } from "../creators/creators";
import { countFor, craftNames, readChoices } from "../creators/directory";
import { categoryServices } from "./services";

describe("categoryServices", () => {
  it("keeps all 44 catalogue filters intact, including services without offers", () => {
    const names = Object.values(catalogue).flat();
    expect(new Set(names).size).toBe(44);
    for (const craft of craftNames) {
      for (const service of catalogue[craft]) {
        expect(readChoices(new URLSearchParams({ craft, service })).filters.service).toBe(service);
      }
      for (const offer of categoryServices(craft)) expect(catalogue[craft]).toContain(offer.name);
    }
  });

  it.each(craftNames)("describes every %s service from the creators who offer it", (craft) => {
    const offers = categoryServices(craft);
    expect(offers.length).toBeGreaterThan(0);
    expect(new Set(offers.map(({ photo }) => photo.src)).size).toBe(offers.length);
    for (const offer of offers) {
      // The link it leads to finds exactly the creators it counts.
      expect(offer.creators).toBe(countFor({ craft, service: offer.name }));
      const listed = creators.flatMap((creator) => (creator.craft === craft ? creator.services : []))
        .filter((service) => service.name === offer.name && service.unit === offer.unit);
      expect(offer.price).toEqual([
        Math.min(...listed.map(({ price }) => price[0])),
        Math.max(...listed.map(({ price }) => price[1]!)),
      ]);
    }
    expect(offers.map((offer) => offer.creators)).toEqual(offers.map((offer) => offer.creators).sort((a, b) => b - a));
  });

  it("never credits a sample studio for a photograph", () => {
    const studios = new Set(["Bharat Thakre", "Jay Satve"]);
    for (const craft of craftNames) {
      for (const { credit } of categoryServices(craft)) {
        if (credit && !credit.source) expect(studios).toContain(credit.name);
      }
    }
  });
});
