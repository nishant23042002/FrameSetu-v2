"use client";

import { FrameContent } from "./FrameContent";
import Image from "next/image";
import Link from "next/link";
import { Fragment, useEffect, useId, useRef } from "react";
import type { HeaderCopy } from "./content";
import type { HeaderLink } from "./HeaderBar";
import { ArrowRightIcon } from "./icons";
import { CRAFT_ICONS } from "./nav-icons";
import { ThemeToggle } from "./ThemeToggle";
import { JoinGlow } from "./JoinGlow";

/** "Every moment deserves its *frame.*": the asterisk-marked word is set in the accent serif italic. */
function Accent({ text }: { text: string }) {
  return (
    <>
      {text
        .split("*")
        .map((part, i) => (i % 2 === 1 ? <em key={i}>{part}</em> : <Fragment key={i}>{part}</Fragment>))}
    </>
  );
}

/**
 * How big each frame is on the menu's contact sheet. The first link is the big one; if an odd number are
 * left after it, the last is a wide, shallow one; the rest are squares. (With all six links that is wide,
 * four squares, wide.)
 */
function sizes(count: number): ("wide" | "sq")[] {
  return Array.from({ length: count }, (_, i) =>
    i === 0 || (i === count - 1 && (count - 1) % 2 === 1) ? "wide" : "sq",
  );
}

/**
 * The full-screen menu for widths where the header links do not fit (below 1100px). It is a contact sheet:
 * every link is a numbered frame with its own photograph, an icon, a line about it, and viewfinder
 * corners that snap in when you press it (and stay on the page you are on). Beside it, or below it on a
 * phone, come the Join button, the four crafts, the brand line and the theme switch. The sheet fades in
 * and its contents settle together. It is always in the page once it has
 * been opened, so closing is instant; while closed it is hidden and inert (not reachable by Tab or a
 * screen reader). HeaderBar owns open/closed, Escape, and returning focus to the menu button.
 */
export function MenuSheet({
  id,
  open,
  links,
  current,
  copy,
  joinHref,
  signInHref,
  craftHref,
  craftBase,
  onNavigate,
}: {
  id: string;
  open: boolean;
  links: HeaderLink[];
  current: Record<string, "page" | "location">;
  copy: HeaderCopy;
  joinHref: string | null;
  signInHref: string | null;
  craftHref: string | null;
  /** The category pages' address ("/c"), when they exist. */
  craftBase: string | null;
  onNavigate: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const uid = useId();

  useEffect(() => {
    const el = ref.current;
    if (!el || !open) return;
    const sheet = el.querySelector<HTMLElement>(".hdr-sheet-in");
    if (sheet) sheet.scrollTop = 0;
    const first = el.querySelector<HTMLElement>("nav a");
    first?.focus({ preventScroll: true });
  }, [open]);

  const crafts = [
    { key: "photo", slug: "photography", label: copy.craftPhoto, Icon: CRAFT_ICONS.photo },
    { key: "film", slug: "films-and-videography", label: copy.craftFilm, Icon: CRAFT_ICONS.film },
    { key: "beauty", slug: "beauty-and-makeup", label: copy.craftBeauty, Icon: CRAFT_ICONS.beauty },
    { key: "salon", slug: "salon-and-beauty", label: copy.craftSalon, Icon: CRAFT_ICONS.salon },
  ];
  const size = sizes(links.length);

  return (
    <div id={id} ref={ref} className="hdr-sheet" data-open={open ? "" : undefined} inert={!open}>
      <div className="hdr-sheet-in" data-lenis-prevent>
        <nav aria-label={copy.nav}>
          <ul className="hdr-sheet-list" data-count={links.length}>
            {links.map((link, i) => {
              const desc = copy.desc[link.id];
              const descId = `${uid}-d${i}`;
              return (
                <li key={link.id} data-size={size[i]}>
                  <Link
                    href={link.href}
                    prefetch={false}
                    className="hdr-frame"
                    data-art={link.id}
                    aria-current={current[link.id]}
                    // The line under the name is the link's description, not part of its name.
                    aria-describedby={desc ? descId : undefined}
                    onClick={onNavigate}
                  >
                    <span className="fr-art">
                      <Image
                        src={link.artwork.src}
                        alt=""
                        fill
                        unoptimized
                        loading="eager"
                        className="fr-photo"
                        style={{ objectPosition: `${link.artwork.x}% ${link.artwork.y}%` }}
                        onError={(event) => { event.currentTarget.hidden = true; }}
                      />
                    </span>
                    <FrameContent link={link} index={i} description={desc} descriptionId={descId} />
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="hdr-sheet-side">
          {joinHref ? (
            <Link
              href={joinHref}
              prefetch={false}
              className="hdr-sheet-cta"
              onClick={onNavigate}
            >
              <JoinGlow />
              <span>{copy.join}</span>
              <span className="arr" aria-hidden="true">
                <ArrowRightIcon width={18} height={18} strokeWidth={1.7} />
              </span>
            </Link>
          ) : null}

          {signInHref ? (
            <Link
              href={signInHref}
              prefetch={false}
              className="hdr-sheet-signin"
              onClick={onNavigate}
            >
              {copy.signIn}
            </Link>
          ) : null}

          {craftHref ? (
            <div
              role="group"
              aria-label={copy.craftsTitle}
              className="hdr-crafts"
            >
              <p aria-hidden="true">{copy.craftsTitle}</p>
              <ul>
                {crafts.map(({ key, slug, label, Icon }) => (
                  <li key={key}>
                    <Link href={craftBase ? `${craftBase}/${slug}` : `${craftHref}?q=${encodeURIComponent(label)}`} prefetch={false} className="hdr-craft" onClick={onNavigate}>
                      <Icon width={22} height={22} strokeWidth={1.4} aria-hidden="true" />
                      <span>{label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <p className="hdr-sheet-statement">
            <Accent text={copy.statement} />
          </p>

          <div className="hdr-sheet-theme">
            <span aria-hidden="true">{copy.themeLabel}</span>
            <ThemeToggle toDarkLabel={copy.toDark} toLightLabel={copy.toLight} />
          </div>
        </div>
      </div>
    </div>
  );
}
