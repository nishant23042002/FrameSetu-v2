"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { copy } from "../header/content";
import { ArrowRightIcon, CameraIcon, FilmIcon, BrushIcon, PaletteIcon, SearchIcon } from "../header/icons";
import { loadPalette, useSearch } from "../header/SearchProvider";
import { shuffledRound, type Craft, type Frame } from "./frames";

function HeroSearch() {
  const search = useSearch();
  return (
    <button
      type="button"
      className="hero-search"
      aria-label={copy.searchPlaceholder}
      aria-haspopup="dialog"
      onPointerEnter={loadPalette}
      onFocus={loadPalette}
      onClick={(event) => search(false, event.currentTarget)}
    >
      <span className="search-glow" aria-hidden="true" />
      <SearchIcon width={22} height={22} />
      <span>Search styles<span className="hero-search-detail">, services</span> or towns</span>
      <span className="hero-search-arrow"><ArrowRightIcon /></span>
    </button>
  );
}

const crafts = [
  { label: "Photography", Icon: CameraIcon },
  { label: "Films", Icon: FilmIcon },
  { label: "Makeup", Icon: BrushIcon },
  { label: "Artists", Icon: PaletteIcon },
] as const;

type Drag = { pointer: number; x: number; y: number; time: number; horizontal: boolean };

export function HeroGallery({ initial, children }: { initial: Frame[]; children: ReactNode }) {
  const [deck, setDeck] = useState({ queue: initial, position: 0, direction: 1 });
  const drag = useRef<Drag | null>(null);
  const gallery = useRef<HTMLElement>(null);
  const [motionEnabled, setMotionEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const respectMotion = () => setMotionEnabled(!motion.matches);
    respectMotion();
    motion.addEventListener("change", respectMotion);

    // Only count time while the gallery is on screen and the tab is active.
    let inView = false;
    const updateVisibility = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = (entry?.intersectionRatio ?? 0) >= 0.6;
      updateVisibility();
    }, { threshold: 0.6 });
    if (gallery.current) observer.observe(gallery.current);
    document.addEventListener("visibilitychange", updateVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", updateVisibility);
      motion.removeEventListener("change", respectMotion);
    };
  }, []);
  const { queue, position } = deck;
  const current = queue[position]!;
  const next = queue[position + 1]!;

  function previous() {
    if (position > 0) setDeck({ ...deck, position: position - 1 });
  }

  function advance(direction: -1 | 1, craft?: Craft) {
    let order = queue;
    if (craft) {
      if (current.craft === craft) return;
      const matches = (frame: Frame, index: number) =>
        index > position && frame.craft === craft && frame.src !== queue[position - 1]?.src;
      // Keep the rest of the round intact, even if the selected craft has already appeared.
      order = queue.some(matches) ? queue.slice() : [...queue, ...shuffledRound(queue)];
      const choice = order.findIndex(matches);
      if (choice < 0) return;
      order.splice(position + 1, 0, order.splice(choice, 1)[0]!);
    }
    if (order.length - position < 6) order = [...order, ...shuffledRound(order)];
    const trim = Math.max(0, position - 30);
    setDeck({ queue: order.slice(trim), position: position + 1 - trim, direction });
  }

  function showNext() {
    advance(Math.random() < 0.5 ? -1 : 1);
  }

  function start(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || (event.target as Element).closest("a, button")) return;
    drag.current = { pointer: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp, horizontal: false };
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current;
    if (!gesture || gesture.pointer !== event.pointerId) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    if (!gesture.horizontal) {
      if (Math.abs(dx) < 8 || Math.abs(dx) <= Math.abs(dy)) return;
      gesture.horizontal = true;
      event.currentTarget.dataset.dragging = "";
    }
    event.currentTarget.style.setProperty("--drag", `${dx}px`);
    event.currentTarget.style.setProperty("--tilt", `${Math.max(-12, Math.min(12, dx * 0.04))}deg`);
  }

  function finish(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current;
    if (!gesture || gesture.pointer !== event.pointerId) return;
    drag.current = null;
    setDragging(false);
    const stage = event.currentTarget;
    delete stage.dataset.dragging;
    stage.style.removeProperty("--drag");
    stage.style.removeProperty("--tilt");
    if (event.type !== "pointerup") return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    const speed = Math.abs(dx) / Math.max(1, event.timeStamp - gesture.time);
    if (Math.abs(dx) > Math.abs(dy) && (Math.abs(dx) > 65 || (Math.abs(dx) > 24 && speed > 0.45))) {
      advance(dx < 0 ? -1 : 1);
    }
  }

  return (
    <>
      <section
        ref={gallery}
        className="hero-gallery"
        aria-label="Style gallery"
        aria-roledescription="carousel"
        data-running={motionEnabled && visible && !dragging}
      >
        <div
          className="hero-stage"
          role="group"
          aria-label="Swipe left or right for a new style. Use the left and right arrow keys to go back or forward."
          tabIndex={0}
          data-direction={deck.direction}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
              event.preventDefault();

              if (event.key === "ArrowLeft") previous();
              else advance(-1);
            }
          }}
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={finish}
          onPointerCancel={finish}
          onLostPointerCapture={finish}
        >
          {queue.slice(Math.max(0, position - 1), position + 3).map((frame, index) => {
            const slot = index - Math.min(1, position);
            // Adjacent rounds can share a photo. Keep one rendered copy so the
            // active frame retains its identity during the transition.
            if (slot !== 0 && frame.src === current.src) return null;
            if (slot === 2 && frame.src === next.src) return null;
            if (slot === -1 && (frame.src === next.src || frame.src === queue[position + 2]?.src)) return null;
            return (
              <div className="hero-photo" data-slot={slot} key={frame.src} aria-hidden={slot !== 0}>
                <Image
                  src={frame.src}
                  alt={frame.alt}
                  fill
                  unoptimized
                  draggable={false}
                  loading="eager"
                  fetchPriority={slot === 0 ? "high" : "low"}
                  style={{ objectPosition: frame.position }}
                />
                {slot === 0 && (
                  <div className="hero-caption">
                    <span>{frame.craft === "Films" ? "Film still" : frame.craft}</span>
                    <h2>{frame.style}</h2>
                    {"source" in frame ? (
                      <a className="hero-credit" href={frame.source} target="_blank" rel="noopener noreferrer">
                        Photo by {frame.credit}
                        <span className="sr-only"> on Pexels (opens in a new tab)</span>
                      </a>
                    ) : (
                      <span className="hero-credit">Photo by {frame.credit}</span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <button type="button" className="hero-next" onClick={showNext}>
          <span className="hero-next-preview">
            <Image
              src={next.src}
              alt=""
              fill
              unoptimized
              loading="eager"
              fetchPriority="low"
              style={{ objectPosition: next.position }}
            />
            <svg className="hero-countdown" viewBox="0 0 44 52" aria-hidden="true">
              <rect x="1" y="1" width="42" height="50" rx="11" />
              {/* The same animation draws the border and advances the deck. */}
              <path
                key={current.src}
                pathLength="100"
                d="M22 1H32A11 11 0 0 1 43 12V40A11 11 0 0 1 32 51H12A11 11 0 0 1 1 40V12A11 11 0 0 1 12 1Z"
                onAnimationEnd={() => { if (motionEnabled && visible && !dragging) showNext(); }}
              />
            </svg>
          </span>
          <span className="hero-next-label">Up next <b>{next.style}</b></span>
          <ArrowRightIcon width={18} height={18} aria-hidden="true" />
        </button>
        <p role="status" aria-live={motionEnabled ? "off" : "polite"} className="sr-only">
          {current.style}, {current.craft}. Photo by {current.credit}.
        </p>
      </section>
      <div className="hero-intro">
        <div className="hero-copy">{children}</div>
        <div className="hero-tools">
          <span className="search-glow" aria-hidden="true" />
          <HeroSearch />
          <div className="hero-picker" role="group" aria-label="Explore by craft">
            {crafts.map(({ label, Icon }) => (
              <button key={label} type="button" aria-pressed={current.craft === label} onClick={() => advance(1, label)}>
                <Icon width={17} height={17} />{label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
