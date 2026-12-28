"use client";

import Image from "next/image";
import { useRef, useState, type RefObject } from "react";
import { ArrowLeftIcon, ArrowRightIcon, CloseIcon } from "../header/icons";
import { describe, usesStock, portfolioPhotos, type Creator } from "./creators";
import { styleFor } from "./directory";
import type { PortfolioItem } from "./portfolio";
import { ready } from "./ready";

type Props = {
  ref: RefObject<HTMLDialogElement | null>;
  creator: Creator;
  first: number;
  items?: readonly PortfolioItem[];
};

/** One creator's photographs, full screen. */
export function PortfolioViewer({ ref, creator, first, items }: Props) {
  // Null until someone browses, so it opens on whatever the lens is showing.
  const [browsed, setBrowsed] = useState<number | null>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const photos = items ? items.map(({ photo }) => photo) : portfolioPhotos(creator);
  // Changing collections can leave the last opened index outside the new gallery.
  const index = Math.min(browsed ?? first, photos.length - 1);
  const current = photos[index]!;
  const item = items?.[index];
  const service = item ? item.collection : creator.services[index]?.name;
  const style = item?.style ?? styleFor(current.src);

  function step(direction: number) {
    const at = (index + direction + photos.length) % photos.length;
    setBrowsed(at);
    // Whoever is browsing will likely carry on the same way.
    void ready(photos[(at + direction + photos.length) % photos.length]!.src);
  }

  return (
    <dialog
      className="creator-viewer"
      ref={ref}
      aria-label={`${creator.name}’s portfolio`}
      onClose={() => setBrowsed(null)}
      onClick={(event) => {
        if (event.currentTarget === event.target) event.currentTarget.close();
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") step(-1);
        if (event.key === "ArrowRight") step(1);
      }}
    >
      <div className="creator-viewer-inner">
        <button className="creator-close" type="button" aria-label="Close portfolio" onClick={() => ref.current?.close()}>
          <CloseIcon />
        </button>
        <Image
          className="creator-full"
          src={current.src}
          alt={describe(creator, current)}
          width={current.width}
          height={current.height}
          unoptimized
          onTouchStart={(event) => {
            const point = event.touches[0];
            touch.current = event.touches.length === 1 && point ? { x: point.clientX, y: point.clientY } : null;
          }}
          onTouchEnd={(event) => {
            const start = touch.current;
            touch.current = null;
            const end = event.changedTouches[0];
            if (!start || !end) return;
            const dx = end.clientX - start.x;
            const dy = end.clientY - start.y;
            if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
          }}
        />
        <div className="creator-caption">
          <div aria-live="polite">
            <strong>{usesStock(creator) ? "Sample · Stock photo" : creator.name}</strong>
            {service && <span>{service}{style && ` · ${style}`}</span>}
            {item?.caption && <span>{item.caption}</span>}
            <span>Photo {index + 1} of {photos.length}</span>
          </div>
          <button type="button" aria-label="Previous photo" onClick={() => step(-1)}><ArrowLeftIcon /></button>
          <button type="button" aria-label="Next photo" onClick={() => step(1)}><ArrowRightIcon /></button>
        </div>
      </div>
    </dialog>
  );
}
