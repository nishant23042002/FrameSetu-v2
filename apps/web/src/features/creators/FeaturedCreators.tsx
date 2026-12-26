"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon, CloseIcon } from "../header/icons";
import { portfolios, type Portfolio } from "./portfolios";
import "./creators.css";

export function FeaturedCreators() {
  const viewer = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<Portfolio | null>(null);
  const [index, setIndex] = useState(0);
  const current = selected?.photos[index];
  const touch = useRef<{ x: number; y: number } | null>(null);

  function open(portfolio: Portfolio, photoIndex: number) {
    setSelected(portfolio);
    setIndex(photoIndex);
    viewer.current?.showModal();
  }

  function step(direction: number) {
    if (!selected) return;
    const count = selected.photos.length;
    setIndex((current) => (current + direction + count) % count);
  }

  return (
    <section className="featured-creators" id="creators" aria-labelledby="creators-title">
      <div className="creators-heading">
        <h2 id="creators-title">Creators <em>to know</em></h2>
      </div>
      <ul className="creators-list">
        {portfolios.map((portfolio) => (
          <li key={portfolio.name}>
            <div className="creator-mosaic">
              {portfolio.photos.map((photo, photoIndex) => (
                <button
                  type="button"
                  className="creator-photo"
                  key={photo.src}
                  aria-haspopup="dialog"
                  aria-label={`${photo.alt} by ${portfolio.name}`}
                  onClick={() => open(portfolio, photoIndex)}
                >
                  <Image src={photo.src} alt={photo.alt} fill unoptimized style={{ objectPosition: photo.position }} />
                </button>
              ))}
            </div>
            <button
              className="creator-label"
              type="button"
              aria-label={`View ${portfolio.name}’s portfolio`}
              aria-haspopup="dialog"
              onClick={() => open(portfolio, 0)}
            >
              <span>
                <strong>{portfolio.name}</strong>
                <span>{portfolio.specialty}</span>
              </span>
              <span className="creator-open"><ArrowUpRightIcon width={22} height={22} /></span>
            </button>
          </li>
        ))}
      </ul>
      <dialog
        className="creator-viewer"
        ref={viewer}
        aria-label={selected ? `${selected.name}’s portfolio` : "Portfolio"}
        onClose={() => setSelected(null)}
        onClick={(event) => {
          if (event.currentTarget === event.target) viewer.current?.close();
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") step(-1);
          if (event.key === "ArrowRight") step(1);
        }}
      >
        <div className="creator-viewer-inner">
          <button className="creator-close" type="button" aria-label="Close portfolio" onClick={() => viewer.current?.close()}>
            <CloseIcon />
          </button>
          {selected && current && (
            <>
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
                  <strong>{selected.name}</strong>
                  <span>Photo {index + 1} of {selected.photos.length}</span>
                </div>
                <button type="button" aria-label="Previous photo" onClick={() => step(-1)}><ArrowLeftIcon /></button>
                <button type="button" aria-label="Next photo" onClick={() => step(1)}><ArrowRightIcon /></button>
              </div>
            </>
          )}
        </div>
      </dialog>
    </section>
  );
}
