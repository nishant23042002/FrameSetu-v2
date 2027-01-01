"use client";

import Link from "next/link";
import { useEffect, useState, type MouseEvent } from "react";
import { useShortlist } from "../creators/useShortlist";
import { AccountButton } from "./AccountButton";
import { routes } from "./content";
import { BookmarkIcon, HomeIcon, PaletteIcon, SearchIcon } from "./icons";
import { useSearch } from "./SearchProvider";

/** Follow the visible section, including after a swipe or a deep link. */
export function HomeDock() {
  const [active, setActive] = useState<"home" | "styles">("home");
  const [overTools, setOverTools] = useState(false);
  const [overTrust, setOverTrust] = useState(false);
  const openSearch = useSearch();
  const { saved } = useShortlist();

  useEffect(() => {
    const section = document.getElementById("feed");
    if (!section) return;
    const observer = new IntersectionObserver(([entry]) => {
      setActive(entry?.isIntersecting ? "styles" : "home");
    }, { rootMargin: "-60px 0px -45% 0px" });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const tools = document.querySelector(".hero-tools");
    if (!tools) return;
    // Keep the floating buttons away from the search and category row while it's in view.
    const observer = new IntersectionObserver(([entry]) => {
      setOverTools(Boolean(entry?.isIntersecting));
    });
    observer.observe(tools);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const board = document.querySelector(".trust-board");
    if (!board) return;
    // That board fills the screen, so the floating buttons step aside once it reaches the strip they sit in.
    const observer = new IntersectionObserver(([entry]) => {
      setOverTrust(Boolean(entry?.isIntersecting));
    }, { rootMargin: "-75% 0px -94px 0px" });
    observer.observe(board);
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
    <nav aria-label="Quick navigation" className="dock" data-section={active} data-over-tools={overTools || overTrust}>
      <div className="dock-track">
        <a href="#page-top" className="dock-tab" aria-current={active === "home" ? "location" : undefined}
          onClick={(event) => jump(event, "page-top")}>
          <HomeIcon />
          Home
        </a>
        <a href="#styles" className="dock-tab" aria-current={active === "styles" ? "location" : undefined}
          onClick={(event) => jump(event, "styles")}>
          <PaletteIcon />
          Styles
        </a>
        <button type="button" className="dock-tab dock-search" aria-label="Search creators" aria-haspopup="dialog"
          onClick={(event) => openSearch(false, event.currentTarget)}>
          <SearchIcon width={22} height={22} strokeWidth={1.8} />
        </button>
        <Link href={routes.shortlist} className="dock-tab">
          <span className="dock-ico">
            <BookmarkIcon />
            {saved.length > 0 && <b className="dock-badge">{saved.length > 99 ? "99+" : saved.length}</b>}
          </span>
          Shortlist
        </Link>
        <AccountButton dock />
      </div>
    </nav>
  );
}
