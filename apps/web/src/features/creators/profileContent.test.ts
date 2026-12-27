import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { creators, isSample } from "./creators";
import { coverFor, embedSrc, fullWidth, inRows, previewContent } from "./profileContent";

const shaped = (...shapes: ("tall" | "wide")[]) =>
  shapes.map((shape) => ({
    photo: { src: shape, alt: "", position: "50% 50%", width: shape === "tall" ? 800 : 1200, height: shape === "tall" ? 1200 : 800 },
  }));

describe("creator portfolio", () => {
  it("has a preview picture for every creator's shared link (pnpm share:cards makes them)", () => {
    for (const { slug } of creators) {
      expect(existsSync(new URL(`../../../public/media/share/${slug}.jpg`, import.meta.url)), slug).toBe(true);
    }
  });

  it("only builds players for video IDs a provider would issue", () => {
    expect(embedSrc({ provider: "youtube", id: "aqz-KE-bpKQ" })).toBe(
      "https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ?autoplay=1&rel=0",
    );
    expect(embedSrc({ provider: "vimeo", id: "76979871" })).toContain("player.vimeo.com/video/76979871");
    expect(embedSrc({ provider: "youtube", id: "\"><script>" })).toBeUndefined();
    expect(embedSrc({ provider: "vimeo", id: "https://elsewhere.example" })).toBeUndefined();
  });

  it("never leaves a hole in the two phone columns or a lone upright photograph at the end of a row", () => {
    const items = shaped("tall", "tall", "wide", "tall", "tall", "tall");
    expect(fullWidth(items)).toEqual([true, true, true, false, false, true]);
    expect(inRows(shaped("tall", "tall", "tall", "tall")).map((row) => row.length)).toEqual([4]);
    expect(inRows(shaped("tall", "wide", "wide", "tall")).map((row) => row.length)).toEqual([2, 2]);
    expect(inRows([])).toEqual([]);
  });

  it("puts the creator's chosen photographs on the cover, and fills the rest from their collections", () => {
    const content = previewContent(creators.find(({ slug }) => slug === "bharat-thakre")!);
    expect(content.cover.map(({ collection }) => collection)).toEqual(["Wedding", "Pre-wedding", "Portrait"]);
    const chosen = content.collections[2]!.items[1]!;
    expect(coverFor(content.collections, [chosen.id, "removed"])[0]).toBe(chosen);
  });

  it("invents nothing about a real creator, and never repeats a photograph on one page", () => {
    for (const creator of creators) {
      const { about, since, availability, films, includes, collections } = previewContent(creator);
      if (!isSample(creator)) expect([about, since, availability, films, includes]).toEqual([undefined, undefined, undefined, [], {}]);
      const sources = collections.flatMap(({ items }) => items.map(({ photo }) => photo.src));
      expect(new Set(sources).size, creator.name).toBe(sources.length);
    }
  });
});
