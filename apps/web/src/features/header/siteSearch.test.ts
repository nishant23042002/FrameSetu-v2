import { describe, expect, it } from "vitest";
import { popularTowns, resultsHref, searchSite, someCreators } from "./siteSearch";

const names = (list: readonly { name: string }[]) => list.map(({ name }) => name);
const labels = (list: readonly { label: string }[]) => list.map(({ label }) => label);

describe("site search", () => {
  it("finds a creator by part of their name", () => {
    expect(names(searchSite("bhar").hits)).toEqual(["Bharat Thakre"]);
  });

  it("reads a sentence, and counts who matches all of it", () => {
    const found = searchSite("Bridal Makeup in Alibag");
    expect(found.total).toBe(2);
    expect(found.understood).toEqual(["Bridal Makeup", "Alibag"]);
    expect(names(found.hits)).toEqual(["Vermilion Room", "Kesar & Kohl"]);
  });

  it("forgives spelling, and says what it searched for", () => {
    const found = searchSite("weding photograper alibag");
    expect(found.corrected).toBe(true);
    expect(found.query).toBe("wedding photographer alibag");
    expect(found.total).toBeGreaterThan(0);
  });

  it("leaves an unknown word alone", () => {
    const found = searchSite("pune");
    expect(found).toMatchObject({ corrected: false, total: 0, hits: [] });
  });

  it("finishes a half-typed town", () => {
    const found = searchSite("alib");
    expect(found.query).toBe("alibag");
    expect(found.total).toBeGreaterThan(0);
    expect(labels(found.matches)).toContain("Alibag");
  });

  it("offers the nearest search when nothing matches everything", () => {
    const found = searchSite("bridal makeup in atlantis");
    expect(found.total).toBe(0);
    expect(found.relaxed).toMatchObject({ without: "atlantis", query: "Bridal Makeup" });
    expect(found.relaxed!.total).toBeGreaterThan(0);
  });

  it("stays inside the chosen craft", () => {
    expect(searchSite("alibag", "Makeup artist").hits.every(({ craft }) => craft === "Makeup artist")).toBe(true);
    expect(someCreators("Filmmaker").every(({ craft }) => craft === "Filmmaker")).toBe(true);
    expect(popularTowns("Filmmaker").every(({ count }) => count > 0)).toBe(true);
    expect(resultsHref("wedding", "Filmmaker")).toBe("/creators?q=wedding&craft=Filmmaker");
    expect(resultsHref("")).toBe("/creators");
  });

  it("suggests how to narrow a wide search", () => {
    expect(searchSite("wedding").narrow.every(({ group }) => group === "places")).toBe(true);
    expect(searchSite("alibag").narrow.every(({ group }) => group === "services")).toBe(true);
  });
});
