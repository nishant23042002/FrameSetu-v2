import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { creators, featured, isSample, usesStock } from "./creators";
import { countFor, findCreators, matchingService, parseSearch, readChoices } from "./directory";
import { portfolioOverview, previewCollections } from "./portfolio";

const names = (list: readonly { name: string }[]) => list.map(({ name }) => name);

describe("creator directory", () => {
  it("gives everyone their own address and puts real creators before samples", () => {
    expect(new Set(creators.map(({ slug }) => slug)).size).toBe(creators.length);
    const firstSample = creators.findIndex(isSample);
    expect(creators.slice(firstSample).every(isSample)).toBe(true);
    expect(new Set(featured.map(({ craft }) => craft)).size).toBe(4);
  });

  it("only shows photographs that are in the repository", () => {
    const kept = new Set(execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "apps/web/public/media"], { encoding: "utf8" }).split("\n"));
    const used = creators.flatMap((creator) => portfolioOverview(previewCollections(creator)).map(({ photo }) => photo));
    expect(used.map(({ src }) => src).filter((src) => !kept.has(`apps/web/public${src}`))).toEqual([]);
  });

  it("gives each sample profile a distinct social preview", () => {
    const cards = creators.filter(usesStock).map(({ slug }) =>
      readFileSync(`apps/web/public/media/share/${slug}.jpg`).toString("base64"));
    expect(new Set(cards).size).toBe(cards.length);
  });

  it("uses the supplied collection order and drops removed portfolio items", () => {
    const [portrait, event, ...other] = previewCollections(creators.find(({ slug }) => slug === "jay-satve")!);
    const added = { id: "studio", label: "Studio", items: [portrait!.items[1]!] };
    const updated = [added, event!, { ...portrait!, items: [] }, ...other];
    const items = portfolioOverview(updated);
    expect(items.slice(0, 3)).toEqual([added.items[0], event!.items[0], other[0]!.items[0]]);
    expect(items).not.toContain(portrait!.items[0]);
  });

  it("counts creators who travel to a town, and lists those who live there first", () => {
    const found = findCreators({ town: "Panvel" }, "mixed");
    expect(found).toHaveLength(countFor({ town: "Panvel" }));
    expect(names(found)).toEqual(["Jay Satve", "Monsoon Reel", "Aangan Colour Studio", "Kesar & Kohl", "Long Take Films"]);
  });

  it("sorts by price only within one service", () => {
    const wedding = findCreators({ service: "Wedding Photography" }, "price");
    expect(names(wedding)).toEqual(["Marigold Hour", "Tamarind Lane Studio", "Blue Jetty Pictures", "Bharat Thakre"]);
    expect(readChoices(new URLSearchParams("sort=price")).sort).toBe("mixed");
    expect(readChoices(new URLSearchParams("sort=price&service=Wedding+Photography")).sort).toBe("price");
  });

  it("matches a newly published locality only for services that cover it", () => {
    const creator = creators[0]!;
    const [first, second, third] = creator.services;
    const source = [{ ...creator, services: [{ ...first, towns: ["Kihim"] }, second, third] as const }];
    expect(countFor({ town: " kihim ", service: first.name }, source)).toBe(1);
    expect(countFor({ town: "Kihim", service: second.name }, source)).toBe(0);
    expect(countFor({ town: creator.base, service: first.name }, source)).toBe(0);
    expect(countFor({ town: creator.base, service: second.name }, source)).toBe(1);
  });

  it("finds artists by a service and location without mixing them with bridal makeup", () => {
    expect(names(findCreators(parseSearch("Bridal Mehendi in Roha"), "mixed"))).toEqual(["Mogra Mehendi"]);
    expect(names(findCreators(parseSearch("Rangoli Artists in Panvel"), "mixed"))).toEqual(["Aangan Colour Studio"]);
    expect(readChoices(new URLSearchParams("craft=Artist&service=Fabric+Painting")).filters.service).toBe("Fabric Painting");
  });

  it("ignores choices that are not on offer", () => {
    expect(readChoices(new URLSearchParams("craft=Plumber&town=Atlantis&service=Bridal+Makeup&sort=x")))
      .toEqual({ filters: { craft: undefined, town: undefined, service: "Bridal Makeup" }, sort: "mixed" });
  });

  it("matches a search against the actual service and town, including travel", () => {
    const filters = parseSearch("Wedding in Alibaug");
    const results = findCreators(filters, "mixed");
    expect(names(results)).toEqual(["Tamarind Lane Studio", "Bharat Thakre", "Monsoon Reel", "Blue Jetty Pictures", "Aangan Colour Studio"]);
    expect(matchingService(results[2]!, filters)?.name).toBe("Wedding Films");
    expect(names(findCreators(parseSearch("Bridal makeup in Alibag"), "mixed"))).toEqual(["Vermilion Room", "Kesar & Kohl"]);
    expect(countFor(parseSearch("Wedding in Atlantis"))).toBe(0);
  });

  it("applies the style and budget to the matching service only", () => {
    const filters = parseSearch("Candid in Alibag");
    expect(names(findCreators(filters, "mixed"))).toEqual(["Bharat Thakre", "Jay Satve"]);
    expect(countFor({ ...filters, service: "Wedding Photography" })).toBe(0);
    expect(countFor({ service: "Wedding Photography", max: "20000" })).toBe(2);
    expect(readChoices(new URLSearchParams("max=20000")).filters.max).toBeUndefined();
  });
});
