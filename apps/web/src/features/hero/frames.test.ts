import { expect, it, vi } from "vitest";
import { frames, shuffledRound } from "./frames";

it("keeps the last two photos out of the next two slots after server serialization", () => {
  const previous = [frames[0], frames[1]].map((frame) => ({ ...frame }));
  const random = vi.spyOn(Math, "random").mockReturnValue(0);
  try {
    const next = shuffledRound(previous);
    const recent: string[] = previous.map(({ src }) => src);
    expect(next.slice(0, 2).every(({ src }) => !recent.includes(src))).toBe(true);
    expect(new Set(next.map(({ src }) => src)).size).toBe(frames.length);
  } finally {
    random.mockRestore();
  }
});
