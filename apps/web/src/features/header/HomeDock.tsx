"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties, type MouseEvent } from "react";
import { useShortlist } from "../creators/useShortlist";
import { AccountButton } from "./AccountButton";
import { routes } from "./content";
import { BookmarkIcon, HomeIcon, PaletteIcon, SearchIcon } from "./icons";
import { useSearch } from "./SearchProvider";

const photos = {
  home: { icon: HomeIcon, colour: "linear-gradient(140deg, #f7dca6, #e8708a)" },
  styles: { icon: PaletteIcon, colour: "linear-gradient(140deg, #b9a7e6, #5b3f8f)" },
};

/** The original mobile dock follows the visible section, including after a swipe or a deep link. */
export function HomeDock() {
  const [active, setActive] = useState<keyof typeof photos>("home");
  const openSearch = useSearch();
  const { saved } = useShortlist();
  const { icon: PhotoIcon, colour } = photos[active];

  useEffect(() => {
    const section = document.getElementById("feed");
    if (!section) return;
    const observer = new IntersectionObserver(([entry]) => {
      setActive(entry?.isIntersecting ? "styles" : "home");
    }, { rootMargin: "-60px 0px -45% 0px" });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  function jump(event: MouseEvent<HTMLAnchorElement>, target: "page-top" | "styles") {
    if (event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) return;
    const section = document.getElementById(target);
    if (!section) return;
    event.preventDefault();
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    section.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
    window.history.replaceState(null, "", target === "styles" ? "#styles" : routes.home);
  }

  return (
    <nav aria-label="Quick navigation" className="dock">
      <div className="dock-track" style={{ "--i": active === "home" ? 0 : 1 } as CSSProperties}>
        <span className="dock-slot" aria-hidden="true">
          <span key={active} className="dock-pol" data-tilt={active === "styles" ? "r" : "l"}>
            <span className="dock-pimg" style={{ "--dev": colour } as CSSProperties}>
              <PhotoIcon width={20} height={20} strokeWidth={1.8} />
            </span>
          </span>
        </span>
        <a href="#page-top" className="dock-tab" aria-current={active === "home" ? "location" : undefined}
          onClick={(event) => jump(event, "page-top")}>
          <span className="dock-ico"><HomeIcon width={22} height={22} strokeWidth={1.5} /></span>
          Home
        </a>
        <a href="#styles" className="dock-tab" aria-current={active === "styles" ? "location" : undefined}
          onClick={(event) => jump(event, "styles")}>
          <span className="dock-ico"><PaletteIcon width={22} height={22} strokeWidth={1.5} /></span>
          Styles
        </a>
        <button type="button" className="dock-tab" aria-label="Search creators" aria-haspopup="dialog"
          onClick={(event) => openSearch(false, event.currentTarget)}>
          <span className="dock-ico"><SearchIcon width={22} height={22} strokeWidth={1.5} /></span>
          Search
        </button>
        <Link href={routes.shortlist} className="dock-tab">
          <span className="dock-ico">
            <BookmarkIcon width={22} height={22} strokeWidth={1.5} />
            {saved.length > 0 && <b className="dock-badge">{saved.length}</b>}
          </span>
          Shortlist
        </Link>
        <AccountButton dock />
      </div>
    </nav>
  );
}
