import type { CSSProperties } from "react";

/*
 * Winter snow that drifts down from under the header: soft pale-blue dots and, every third one, a six-armed flake.
 * It is plain HTML and CSS rendered on the server, so there is no script to load and only transform and opacity move.
 */

/** Phones show the first 24; the golden-ratio spacing keeps any first few spread across the whole width. */
const COUNT = 46;
const GOLDEN = 0.618034;

/** The same numbers on every render, in place of Math.random. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

const random = seeded(2412);
const between = (low: number, high: number) => low + random() * (high - low);

const flakes = Array.from({ length: COUNT }, (_, at) => {
  const near = random(); // 0 is far off (small, slow, faint), 1 is close (large, quicker, clear)
  const flake = at % 3 === 0;
  const seconds = 19 - near * 9 + between(-1.5, 1.5);
  return {
    kind: flake ? (at % 2 ? "star" : "fern") : near < 0.35 ? "haze" : "dot",
    style: {
      "--s": `${(flake ? 14 + near * 12 : 7 + near * 9).toFixed(1)}px`,
      "--x": `${(((at * GOLDEN + 0.07) % 1) * 100).toFixed(1)}%`,
      "--o": (0.65 + near * 0.35).toFixed(2),
      "--t": `${seconds.toFixed(1)}s`,
      // Started part-way through, so the sky is already full when the page opens.
      "--d": `-${between(0, seconds).toFixed(1)}s`,
      "--w": `${between(3, 5.5).toFixed(1)}s`,
      "--a": `${between(8, 26).toFixed(0)}px`,
      "--m": `${between(-40, 60).toFixed(0)}px`,
    } as CSSProperties,
  };
});

export function Snow() {
  return (
    <div className="snow" aria-hidden="true">
      {flakes.map(({ kind, style }, at) => <i key={at} data-kind={kind} style={style}><b /></i>)}
    </div>
  );
}
