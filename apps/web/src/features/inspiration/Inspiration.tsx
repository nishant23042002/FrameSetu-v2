"use client";

import Image from "next/image";
import { useRef, useState, type TouchEvent } from "react";
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon, CloseIcon, GridIcon } from "../header/icons";
import { works, type Work } from "./works";
import "./inspiration.css";

const styles = {
  Editorial: "Soft light and intentional poses give these portraits a magazine feel.",
  Traditional: "Wedding jewellery and classic portraits capture the rituals of the day.",
  Candid: "A dance in the garden or a moment on stage, captured as it unfolds.",
} satisfies Record<Work["style"], string>;

const names = Object.keys(styles) as Work["style"][];

export function Inspiration() {
  const [filter, setFilter] = useState<Work["style"] | "All work">("Editorial");
  const [selected, setSelected] = useState(0);
  const viewer = useRef<HTMLDialogElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const all = filter === "All work";
  const visible = works.filter((work) => all || work.style === filter);
  const current = visible[selected];

  function choose(style: typeof filter) {
    setFilter(style);
    setSelected(0);
  }

  function swipe(event: TouchEvent<HTMLUListElement>) {
    const start = touch.current;
    touch.current = null;
    if (!start || all || event.changedTouches.length !== 1) return;
    const end = event.changedTouches[0]!;
    const dx = end.clientX - start.x;
    const dy = end.clientY - start.y;
    if (Math.abs(dx) < 48 || Math.abs(dx) <= Math.abs(dy)) return;
    const index = names.indexOf(filter);
    choose(names[(index + (dx < 0 ? 1 : -1) + names.length) % names.length]!);
  }

  function open(index: number) {
    setSelected(index);
    viewer.current?.showModal();
  }

  function move(step: number) {
    setSelected((index) => (index + step + visible.length) % visible.length);
  }

  return (
    <section id="feed" className="inspiration" aria-labelledby="inspiration-title">
      <div className="inspiration-heading">
        <h2 id="inspiration-title">Inspiration <em>by style</em></h2>
        <button type="button" className="inspiration-all" aria-pressed={all} onClick={() => choose("All work")}>
          <GridIcon width={18} height={18} /> All work
        </button>
      </div>
      <div className="inspiration-layout" data-style={filter} data-all={all}>
        <div id="styles" className="inspiration-filters" role="group" aria-label="Filter by style">
          {names.map((style) => (
            <button key={style} type="button" aria-pressed={style === filter} onClick={() => choose(style)}>
              {style}
              <ArrowRightIcon width={22} height={22} />
            </button>
          ))}
        </div>
        <div className="inspiration-intro" role="status">
          {!all && <p key={filter}>{styles[filter]}</p>}
          <span className="sr-only">{filter}, {visible.length} photographs shown</span>
        </div>
        <ul
          className="inspiration-grid"
          onTouchStart={(event) => {
            const point = event.touches[0]!;
            touch.current = event.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null;
          }}
          onTouchCancel={() => { touch.current = null; }}
          onTouchEnd={swipe}
        >
          {visible.map((work, index) => (
            <li key={work.src}>
              <button
                type="button"
                className="inspiration-work"
                aria-label={`${work.title} by ${work.creator}`}
                aria-haspopup="dialog"
                onClick={() => open(index)}
              >
                <span className="inspiration-photo">
                  <Image src={work.src} alt={work.alt} fill unoptimized />
                </span>
                <Credit work={work} />
                <ArrowUpRightIcon width={18} height={18} />
              </button>
            </li>
          ))}
        </ul>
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
      >
        <div className="inspiration-viewer-inner">
          <button className="inspiration-close" type="button" aria-label="Close preview" onClick={() => viewer.current?.close()}>
            <CloseIcon />
          </button>
          {current && (
            <>
              <Image
                className="inspiration-full"
                src={current.src}
                alt={current.alt}
                width={current.width}
                height={current.height}
                unoptimized
              />
              <div className="inspiration-caption">
                <div aria-live="polite"><Credit work={current} /></div>
                <button type="button" aria-label="Previous photograph" onClick={() => move(-1)}><ArrowLeftIcon /></button>
                <button type="button" aria-label="Next photograph" onClick={() => move(1)}><ArrowRightIcon /></button>
              </div>
            </>
          )}
        </div>
      </dialog>
    </section>
  );
}

function Credit({ work }: { work: Work }) {
  return (
    <span className="inspiration-credit">
      <strong>{work.title}</strong>
      <span>{work.creator}</span>
    </span>
  );
}
