"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The official Instagram handle, floating on every page: a lens whose ring turns as the page scrolls.
 * Its label slides out once after arrival, on hover or focus, and stays out at the end of the page.
 */
export function InstagramFloat() {
  const end = useRef<HTMLDivElement>(null);
  const [intro, setIntro] = useState(false);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const node = end.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setAtEnd(Boolean(entry?.isIntersecting)));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const show = window.setTimeout(() => setIntro(true), 1400);
    const hide = window.setTimeout(() => setIntro(false), 4600);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, []);

  return (
    <>
      <div ref={end} className="insta-end" aria-hidden="true" />
      <a
        className="insta-float"
        data-open={intro || atEnd}
        data-intro={intro && !atEnd}
        href="https://www.instagram.com/framesetu.in/"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Follow us @framesetu.in on Instagram (opens in a new tab)"
      >
        <span className="insta-float-label" aria-hidden="true">
          <span>Follow us</span>
          <strong>@framesetu.in</strong>
        </span>
        <span className="insta-float-orb" aria-hidden="true">
          <span className="insta-float-ring" />
          <span className="insta-float-core">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8">
              <rect x="3" y="3" width="18" height="18" rx="5.5" />
              <circle cx="12" cy="12" r="4.2" />
              <circle cx="17.1" cy="6.9" r="1.2" fill="currentColor" stroke="none" />
            </svg>
          </span>
        </span>
      </a>
    </>
  );
}
