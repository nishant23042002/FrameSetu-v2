"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ArrowRightIcon, ArrowUpRightIcon } from "../../../features/header/icons";

const moments = [
  {
    title: "Discover",
    text: "Explore creative professionals and services in one place.",
    src: "/media/inspiration/jay-satve-golden-hour.webp",
    alt: "A couple looking at each other with sunlight between their faces",
    position: "50% 35%",
    credit: "Jay Satve",
    href: "/creators/jay-satve",
  },
  {
    title: "Connect",
    text: "Find the right professionals and connect with them for your requirements.",
    src: "/media/hero/32427370.webp",
    alt: "A makeup artist applying a finishing touch beside a window",
    position: "50% 38%",
    credit: "Alexander Mass",
    href: "https://www.pexels.com/photo/bridal-makeup-preparation-in-soft-lighting-32427370/",
  },
  {
    title: "Create",
    text: "Bring your ideas to life with the right people, skills and creativity.",
    src: "/media/hero/bharat-thakre-candid.webp",
    alt: "A father lifts his smiling daughter into the air in a park",
    position: "50% 24%",
    credit: "Bharat Thakre",
    href: "/creators/bharat-thakre",
  },
] as const;

export function VisionGallery() {
  const [active, setActive] = useState(0);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const moment = moments[active]!;
  const external = moment.href.startsWith("https:");

  return (
    <div className="vision-gallery">
      <div>
        <div className="vision-choices" role="group" aria-label="Our vision">
          {moments.map(({ title, text }, index) => (
            <button key={title} type="button" aria-pressed={index === active}
              aria-controls="vision-photo" onClick={() => setActive(index)}>
              <span>{title}<ArrowRightIcon width={22} height={22} /></span>
              <small>{text}</small>
            </button>
          ))}
        </div>
        <p className="vision-selected" aria-live="polite">{moment.text}</p>
      </div>
      <figure id="vision-photo" className="vision-photo" aria-live="polite"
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
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
            setActive((index) => (index + (dx < 0 ? 1 : -1) + moments.length) % moments.length);
          }
        }}>
        {moments.map(({ src, alt, position }, index) => (
          <Image key={src} src={src} fill unoptimized alt={index === active ? alt : ""}
            data-active={index === active} style={{ objectPosition: position }} />
        ))}
        <figcaption>
          <a href={moment.href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}>
            Photo by {moment.credit} <ArrowUpRightIcon width={16} height={16} />
          </a>
        </figcaption>
      </figure>
    </div>
  );
}
