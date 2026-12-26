"use client";

import Image from "next/image";
import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { ArrowLeftIcon, ArrowRightIcon, CloseIcon } from "../header/icons";
import { works, type Work } from "./works";
import "./inspiration.css";

const styles = {
  Editorial: { description: "Soft light and intentional poses.", mood: "Bold · Poised · Sharp", tones: [3, 5, 2] },
  Traditional: { description: "Rituals, jewellery and classic portraits.", mood: "Rich · Ritual · Warm", tones: [3, 3, 5] },
  Candid: { description: "Moments captured as they unfold.", mood: "Unposed · Honest · Golden", tones: [4, 2, 4] },
} satisfies Record<Work["style"], { description: string; mood: string; tones: number[] }>;

const toneLabels = ["Light", "Contrast", "Warmth"] as const;

const names = Object.keys(styles) as Work["style"][];
const count = works.length;
const behind = Math.floor((count - 1) / 2);

/** Where a photograph sits from the one in focus, going the short way round. 3 and -3 are out of sight. */
function place(index: number, active: number) {
  const offset = ((index - active + count + behind) % count) - behind;
  return Math.max(-3, Math.min(3, offset));
}

/** The dial lands on the middle of a style's run, so its neighbours share the style. */
function middle(style: Work["style"]) {
  const run = works.flatMap((work, index) => (work.style === style ? [index] : []));
  return run[Math.floor((run.length - 1) / 2)]!;
}

type Drag = { pointer: number; x: number };

/** How far a drag has to travel sideways to count as a swipe. Anything shorter is still a click. */
const swipe = 40;

export function Inspiration() {
  const [active, setActive] = useState(() => middle("Editorial"));
  const viewer = useRef<HTMLDialogElement>(null);
  const cards = useRef<(HTMLButtonElement | null)[]>([]);
  const drag = useRef<Drag | null>(null);
  const swiped = useRef(false);
  const current = works[active]!;
  const styleIndex = names.indexOf(current.style);

  function move(step: number) {
    setActive((index) => (index + step + count) % count);
  }

  function keys(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const next = (active + (event.key === "ArrowLeft" ? -1 : 1) + count) % count;
    setActive(next);
    // Keyboard focus follows the focused frame, rather than riding off to the side with the old one.
    if (event.target !== event.currentTarget) cards.current[next]?.focus({ preventScroll: true });
  }

  function start(event: PointerEvent<HTMLDivElement>) {
    swiped.current = false;
    if (!event.isPrimary || event.button !== 0) return;
    drag.current = { pointer: event.pointerId, x: event.clientX };
  }

  function track(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current;
    if (!gesture || gesture.pointer !== event.pointerId || swiped.current) return;
    // The button may have been let go outside the rack.
    if (event.buttons === 0) {
      drag.current = null;
      return;
    }
    if (Math.abs(event.clientX - gesture.x) <= swipe) return;
    // Capture only once it is clearly a swipe, so a plain click still reaches the photograph.
    swiped.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function finish(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current;
    if (!gesture || gesture.pointer !== event.pointerId) return;
    drag.current = null;
    const dx = event.clientX - gesture.x;
    if (event.type === "pointerup" && swiped.current && Math.abs(dx) > swipe) move(dx < 0 ? 1 : -1);
  }

  return (
    <section id="feed" className="inspiration" aria-labelledby="inspiration-title">
      <div className="inspiration-heading">
        <h2 id="inspiration-title">Inspiration <em>by style</em></h2>
      </div>
      {/* The header's "Styles" link lands here: a target that takes focus would arrive wearing a focus ring. */}
      <div id="styles" className="inspiration-rack">
        <div
          className="inspiration-stage"
          role="group"
          aria-roledescription="carousel"
          aria-label="Photographs by style. Use the left and right arrow keys."
          tabIndex={0}
          onKeyDown={keys}
          onPointerDown={start}
          onPointerMove={track}
          onPointerUp={finish}
          onPointerCancel={finish}
        >
          {/* A new key replays the word's and the brackets' focusing animation. */}
          <p key={current.style} className="inspiration-word" aria-hidden="true">{current.style}</p>
          {works.map((work, index) => {
            const position = place(index, active);
            const inFocus = position === 0;
            const far = Math.abs(position) > 1;
            return (
              <button
                key={work.src}
                ref={(node) => { cards.current[index] = node; }}
                type="button"
                className="inspiration-card"
                data-pos={position}
                tabIndex={far ? -1 : 0}
                aria-hidden={far || undefined}
                aria-haspopup={inFocus ? "dialog" : undefined}
                aria-label={inFocus
                  ? `Open ${work.title} by ${work.creator}`
                  : `Bring ${work.title} by ${work.creator} into focus`}
                onClick={(event) => {
                  // A swipe that ends on a photograph is not a click on it. Keyboard clicks have no detail.
                  if (swiped.current && event.detail > 0) return;
                  if (inFocus) viewer.current?.showModal();
                  else setActive(index);
                }}
              >
                <Image
                  src={work.src}
                  alt={work.alt}
                  fill
                  unoptimized
                  // Every photograph has to be ready before it glides in, so none waits to be seen. The low
                  // priority keeps them behind the hero.
                  loading="eager"
                  fetchPriority="low"
                  decoding="auto"
                  draggable={false}
                  style={{ objectPosition: work.position }}
                />
                {inFocus && <span className="inspiration-edge" aria-hidden="true" />}
                <span className="inspiration-details" aria-hidden="true">
                  <span className="inspiration-number">{String(index + 1).padStart(2, "0")}</span>
                  <span className="inspiration-mood">{styles[work.style].mood}</span>
                  <span className="inspiration-tones">
                    {toneLabels.map((label, i) => (
                      <span key={label}>
                        {label}
                        <span className="inspiration-track">
                          <span style={{ width: `${styles[work.style].tones[i]! * 20}%` }} />
                        </span>
                      </span>
                    ))}
                  </span>
                </span>
              </button>
            );
          })}
          <span key={`finder ${current.src}`} className="inspiration-finder" aria-hidden="true" />
        </div>
      </div>
      <p className="inspiration-read" role="status">
        <strong>{current.title}</strong>
        <span><b>{current.creator}</b> · {styles[current.style].description}</span>
        <span className="sr-only">{current.style}, photograph {active + 1} of {count}</span>
      </p>
      <div className="inspiration-controls">
        <button type="button" className="inspiration-step" data-step="previous" aria-label="Previous photograph" onClick={() => move(-1)}>
          <ArrowLeftIcon />
        </button>
        <div className="inspiration-dial" role="group" aria-label="Choose a style" style={{ "--at": styleIndex } as CSSProperties}>
          {names.map((style) => (
            <button key={style} type="button" aria-pressed={style === current.style} onClick={() => setActive(middle(style))}>
              {style}
            </button>
          ))}
        </div>
        <button type="button" className="inspiration-step" data-step="next" aria-label="Next photograph" onClick={() => move(1)}>
          <ArrowRightIcon />
        </button>
        <div className="inspiration-ticks" aria-hidden="true">
          {works.map((work, index) => (
            <i key={work.src} data-on={index === active} data-gap={index > 0 && work.style !== works[index - 1]!.style} />
          ))}
        </div>
      </div>
      <dialog
        ref={viewer}
        className="inspiration-viewer"
        aria-label="Photography preview"
        onClick={(event) => {
          if (event.target === event.currentTarget) viewer.current?.close();
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") move(-1);
          if (event.key === "ArrowRight") move(1);
        }}
        // The viewer may have moved on, so return to the photograph now in focus rather than the one opened.
        onClose={() => cards.current[active]?.focus({ preventScroll: true })}
      >
        <div className="inspiration-viewer-inner">
          <button className="inspiration-close" type="button" aria-label="Close preview" onClick={() => viewer.current?.close()}>
            <CloseIcon />
          </button>
          <Image
            className="inspiration-full"
            src={current.src}
            alt={current.alt}
            width={current.width}
            height={current.height}
            unoptimized
          />
          <div className="inspiration-caption">
            <div aria-live="polite">
              <span className="inspiration-credit">
                <strong>{current.title}</strong>
                <span>{current.creator}</span>
              </span>
            </div>
            <button type="button" aria-label="Previous photograph" onClick={() => move(-1)}><ArrowLeftIcon /></button>
            <button type="button" aria-label="Next photograph" onClick={() => move(1)}><ArrowRightIcon /></button>
          </div>
        </div>
      </dialog>
    </section>
  );
}
