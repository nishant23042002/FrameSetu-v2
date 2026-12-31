"use client";

import { useEffect, useRef, useState } from "react";
import { priceRange, type Service } from "./creators";

export const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const duration = 600;

/** The price range, counting up or down to the next one like the frame counter on a camera. */
export function LensPrice({ price }: Pick<Service, "price">) {
  const [shown, setShown] = useState(price);
  const last = useRef(price);

  useEffect(() => {
    const from = last.current;
    if (from === price) return;
    const began = performance.now();
    const length = calm() ? 0 : duration;
    let frame = requestAnimationFrame(function count(now) {
      const progress = length ? Math.min(1, Math.max(0, now - began) / length) : 1;
      const eased = 1 - (1 - progress) ** 4;
      const between = (index: 0 | 1) => {
        const start = from[index] ?? from[0];
        return Math.round((start + ((price[index] ?? price[0]) - start) * eased) / 100) * 100;
      };
      last.current = progress === 1 ? price : price[1] === undefined ? [between(0)] : [between(0), between(1)];
      setShown(last.current);
      if (progress < 1) frame = requestAnimationFrame(count);
    });
    return () => cancelAnimationFrame(frame);
  }, [price]);

  const range = priceRange({ price: shown });
  return <strong data-price={range}><span>{range}</span></strong>;
}
