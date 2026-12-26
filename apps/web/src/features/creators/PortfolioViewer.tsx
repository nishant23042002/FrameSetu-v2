"use client";

import Image from "next/image";
import { useRef, useState, type RefObject } from "react";
import { ArrowLeftIcon, ArrowRightIcon, CloseIcon } from "../header/icons";
import type { Creator } from "./creators";

type Props = { ref: RefObject<HTMLDialogElement | null>; creator: Creator; /** The photograph it opens on. */ first: number };

/** One creator's photographs, full screen. */
export function PortfolioViewer({ ref, creator, first }: Props) {
  // Null until someone browses, so it opens on whatever the lens is showing.
  const [browsed, setBrowsed] = useState<number | null>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const photos = [...creator.services.map(({ photo }) => photo), ...(creator.more ?? [])];
  const index = browsed ?? first;
  const current = photos[index]!;

  function step(direction: number) {
    setBrowsed((index + direction + photos.length) % photos.length);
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
          alt={current.alt}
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
            <strong>{creator.name}</strong>
            <span>Photo {index + 1} of {photos.length}</span>
          </div>
          <button type="button" aria-label="Previous photo" onClick={() => step(-1)}><ArrowLeftIcon /></button>
          <button type="button" aria-label="Next photo" onClick={() => step(1)}><ArrowRightIcon /></button>
        </div>
      </div>
    </dialog>
  );
}
