import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { creators, featured, isSample } from "./creators";
import { countFor, findCreators, readChoices } from "./directory";

const names = (list: readonly { name: string }[]) => list.map(({ name }) => name);

describe("creator directory", () => {
  it("gives everyone their own address and puts real creators before samples", () => {
    expect(new Set(creators.map(({ slug }) => slug)).size).toBe(creators.length);
    const firstSample = creators.findIndex(isSample);
    expect(creators.slice(firstSample).every(isSample)).toBe(true);
    expect(new Set(featured.map(({ craft }) => craft)).size).toBe(3);
  });

  it("only shows photographs that are in the repository", () => {
    const kept = new Set(execFileSync("git", ["ls-files", "apps/web/public/media"], { encoding: "utf8" }).split("\n"));
    const used = creators.flatMap(({ services, more = [] }) => [...services.map(({ photo }) => photo), ...more]);
    expect(used.map(({ src }) => src).filter((src) => !kept.has(`apps/web/public${src}`))).toEqual([]);
  });

  it("counts creators who travel to a town, and lists those who live there first", () => {
    const found = findCreators({ town: "Panvel" }, "mixed");
    expect(found).toHaveLength(countFor({ town: "Panvel" }));
    expect(names(found)).toEqual(["Jay Satve", "Monsoon Reel", "Kesar & Kohl", "Long Take Films"]);
  });

  it("sorts by price only within one service", () => {
    const wedding = findCreators({ service: "Wedding Photography" }, "price");
    expect(names(wedding)).toEqual(["Marigold Hour", "Tamarind Lane Studio", "Blue Jetty Pictures", "Bharat Thakre"]);
    expect(readChoices(new URLSearchParams("sort=price")).sort).toBe("mixed");
    expect(readChoices(new URLSearchParams("sort=price&service=Wedding+Photography")).sort).toBe("price");
  });

  it("ignores choices that are not on offer", () => {
    expect(readChoices(new URLSearchParams("craft=Plumber&town=Atlantis&service=Bridal+Makeup&sort=x")))
      .toEqual({ filters: { craft: undefined, town: undefined, service: "Bridal Makeup" }, sort: "mixed" });
  });
});
