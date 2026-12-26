"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import styles from "./public-header.module.css";

const destinations = [
  {
    href: "/discover",
    label: "Discover",
    description: "Browse photographers, filmmakers and makeup artists across Raigad. You can explore without signing in.",
  },
  {
    href: "/our-story",
    label: "Our Story",
    description: "Meet the three friends who started FrameSetu and learn how the marketplace grew from photography to film and beauty.",
  },
  {
    href: "/account/saved",
    label: "Saved",
    description: "Keep a shortlist of creators to revisit and compare.",
  },
  {
    href: "/sign-in",
    label: "Sign in",
    description: "Customer sign-in is optional. Use it to revisit saved creators and manage enquiries.",
  },
  {
    href: "/creator/application",
    label: "Join as a Creator",
    description: "Photographers, filmmakers and makeup artists can apply for a creator profile through a separate creator account.",
  },
] as const;

type Destination = (typeof destinations)[number];

function Heart() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M12 21 4 13C-2 7 6 0 12 6c6-6 14 1 8 7Z" strokeLinejoin="round" />
    </svg>
  );
}

export function PublicHeader() {
  const [expanded, setExpanded] = useState(false);
  const [preview, setPreview] = useState<Destination | null>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!expanded) return;
    const desktop = window.matchMedia("(min-width: 64rem)");
    const close = () => setExpanded(false);
    desktop.addEventListener("change", close);
    document.addEventListener("pointerdown", closeOutside);
    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Element && !event.target.closest("header")) close();
    }
    return () => {
      desktop.removeEventListener("change", close);
      document.removeEventListener("pointerdown", closeOutside);
    };
  }, [expanded]);

  useEffect(() => {
    if (preview) dialog.current?.showModal();
  }, [preview]);

  function previewLink(destination: Destination, compact = false) {
    const saved = destination.href === "/account/saved";
    const join = destination.href === "/creator/application";
    return (
      <Link
        key={destination.href}
        href={destination.href}
        prefetch={false}
        aria-haspopup="dialog"
        aria-label={saved ? "Saved creators" : undefined}
        className={compact ? styles.quickSave : join ? styles.join : styles.link}
        onNavigate={(event) => {
          event.preventDefault();
          setPreview(destination);
        }}
      >
        {saved && <Heart />}
        {!compact && destination.label}
        {join && (
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 0c1.6 8.5 3.5 10.4 12 12-8.5 1.6-10.4 3.5-12 12C10.4 15.5 8.5 13.6 0 12 8.5 10.4 10.4 8.5 12 0Z" />
          </svg>
        )}
      </Link>
    );
  }

  return (
    <header
      className={styles.header}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setExpanded(false);
      }}
      onKeyDown={(event) => {
        if (expanded && !dialog.current?.open && event.key === "Escape") {
          setExpanded(false);
          menuButton.current?.focus();
        }
      }}
    >
      <div className={styles.bar}>
        <div className={styles.identity}>
          <Link href="/" aria-current="page" onClick={() => setExpanded(false)}>
            <Image
              src="/brand/framesetu-logo-primary.svg"
              alt="FrameSetu home"
              width={1376}
              height={399}
              loading="eager"
              unoptimized
            />
          </Link>
          <span className={styles.location}>
            <svg aria-hidden="true" width="16" height="18" viewBox="0 0 20 22" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M17 8.5C17 14 10 20 10 20S3 14 3 8.5a7 7 0 1 1 14 0Z" />
              <circle cx="10" cy="8.5" r="2.4" />
            </svg>
            Raigad
          </span>
        </div>
        {previewLink(destinations[2], true)}
        <button
          ref={menuButton}
          type="button"
          className={styles.toggle}
          aria-controls="public-navigation"
          aria-expanded={expanded}
          aria-label={expanded ? "Close menu" : "Open menu"}
          onClick={() => setExpanded(!expanded)}
        >
          <span />
          <span />
        </button>
        <nav id="public-navigation" aria-label="Main" className={styles.navigation} data-open={expanded}>
          <div className={styles.discovery}>
            <Link className={styles.home} href="/" aria-current="page" onClick={() => setExpanded(false)}>Home</Link>
            {previewLink(destinations[0])}
            {previewLink(destinations[1])}
          </div>
          <div className={styles.actions}>
            {previewLink(destinations[2])}
            {previewLink(destinations[3])}
            {previewLink(destinations[4])}
          </div>
        </nav>
      </div>
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-labelledby="preview-title"
        aria-describedby="preview-description"
        onClose={() => setPreview(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div>
          <h2 id="preview-title">{preview?.label}</h2>
          <p id="preview-description">{preview?.description}</p>
          <p>Unavailable in this local preview.</p>
          <button type="button" onClick={() => dialog.current?.close()}>Close</button>
        </div>
      </dialog>
    </header>
  );
}
