import { describe, expect, it } from "vitest";
import { shareLinks } from "./links";

const shared = {
  url: "https://framesetu.example/creators/tamarind-lane-studio",
  title: "Tamarind & Lane",
  text: "Tamarind & Lane, photographer in Alibag, on FrameSetu #1?",
};

describe("share links", () => {
  it("carries the whole message and address to every app, whatever characters the name has", () => {
    const links = shareLinks(shared);
    const message = `${shared.text}\n${shared.url}`;

    expect(new URL(links.whatsapp).searchParams.get("text")).toBe(message);
    expect(new URL(links.facebook).searchParams.get("u")).toBe(shared.url);
    for (const link of [links.x, links.telegram]) {
      expect(new URL(link).searchParams.get("url")).toBe(shared.url);
      expect(new URL(link).searchParams.get("text")).toBe(shared.text);
    }
    expect(new URL(links.email).searchParams.get("subject")).toBe(shared.title);
    expect(new URL(links.email).searchParams.get("body")).toBe(message);
    // A literal plus would reach the reader as a plus: spaces must travel as %20.
    expect(Object.values(links).join("")).not.toContain("+");
    expect(decodeURIComponent(links.sms.split("body=")[1]!)).toBe(message);
  });
});
