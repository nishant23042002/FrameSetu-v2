"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type KeyboardEvent,
  type SVGProps,
} from "react";
import { craftNames, parseSearch, countFor } from "../creators/directory";
import { crafts, type Craft, type Photo } from "../creators/creators";
import { routes, type HeaderCopy, type SearchSuggestion } from "./content";
import { popularTowns, resultsHref, searchSite, someCreators, type Choice, type CreatorHit } from "./siteSearch";
import {
  ArrowRightIcon,
  BrushIcon,
  CameraIcon,
  CloseIcon,
  CornerDownLeftIcon,
  FilmIcon,
  PaletteIcon,
  PinIcon,
  SearchIcon,
} from "./icons";
import { NAV_ICONS } from "./nav-icons";

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;
type JumpLink = { id: string; label: string; href: string };
type Recent = { label: string; href: string };
type Row = {
  key: string;
  label: string;
  /** Nowhere to go: the row forgets the recent searches. */
  href?: string;
  meta?: string;
  note?: string;
  photo?: Photo;
  icon?: IconComponent;
  /** Kept under Recent once chosen. */
  remember?: string;
};
type Section = { title: string; layout: "lead" | "rows" | "chips"; rows: Row[] };

const GROUP_ICONS: Record<Exclude<Choice["group"], "services">, IconComponent> = { styles: PaletteIcon, places: PinIcon };
/** Each craft's services carry its own sign. */
const serviceIcon = (name: string) => (/mehendi|rangoli|art|painting|sketch/i.test(name) ? PaletteIcon :
  /makeup|hair|draping/i.test(name) ? BrushIcon : /film|video/i.test(name) ? FilmIcon : CameraIcon);
const RECENT_KEY = "fs-recent-searches";
const rupees = new Intl.NumberFormat("en-IN");

const people = (copy: HeaderCopy, count: number) => (count === 1 ? copy.oneCreator : copy.manyCreators.replace("{n}", String(count)));

/** Recent searches stay on this device. Anything unexpected in storage is dropped. */
function readRecent(): Recent[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]");
    return Array.isArray(value)
      ? value.filter((item): item is Recent => typeof item?.label === "string" && typeof item?.href === "string" && item.href.startsWith(routes.creators)).slice(0, 5)
      : [];
  } catch {
    return [];
  }
}

function keepRecent(list: Recent[]) {
  try {
    if (list.length) localStorage.setItem(RECENT_KEY, JSON.stringify(list));
    else localStorage.removeItem(RECENT_KEY);
  } catch {
    // Storage is blocked: searching still works, it just is not remembered.
  }
}

/**
 * The search window (Ctrl or Cmd K, "/" or the search button). It is a native modal dialog, so the
 * browser handles the focus trap, Escape and the inert page behind it. Before anything is typed it offers
 * recent and popular searches, a few creators, towns and pages. While typing it reads the words as the
 * creator list does, forgives spelling, shows who matches and how to narrow or widen the search. Opened from
 * the keyboard it appears at once (no animation for something used many times a day).
 */
export function SearchPalette({
  instant,
  initialQuery,
  copy,
  suggestions,
  popular,
  jump,
  onClose,
}: {
  instant: boolean;
  initialQuery: string;
  copy: HeaderCopy;
  suggestions: SearchSuggestion[];
  popular: string[];
  jump: readonly JumpLink[];
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const listId = useId();
  const [query, setQuery] = useState(initialQuery);
  const [scope, setScope] = useState<Craft>();
  const [active, setActive] = useState(initialQuery.trim() ? 0 : -1);
  const [recent, setRecent] = useState(readRecent);
  const [sample, setSample] = useState(0);
  const [closing, setClosing] = useState(false);
  const closeTimer = useRef(0);

  // Closing plays a short exit (the card lifts away, the scrim fades) before the dialog goes. Opened from the
  // keyboard, or with reduced motion, it goes at once.
  const requestClose = useCallback(() => {
    if (closeTimer.current) return;
    if (instant || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onClose();
      return;
    }
    setClosing(true);
    closeTimer.current = window.setTimeout(onClose, 180);
  }, [instant, onClose]);
  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    // A search carried over from the page is selected, so typing replaces it.
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  // Example searches that cycle in the empty box (still when the visitor asks for less motion).
  const examples = useMemo(
    () => (popular.length ? popular : suggestions.map((s) => s.label)).slice(0, 5),
    [popular, suggestions],
  );
  useEffect(() => {
    if (examples.length < 2 || query) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setSample((n) => n + 1), 2600);
    return () => window.clearInterval(id);
  }, [examples, query]);
  const example = examples.length ? examples[sample % examples.length] : undefined;

  const typed = query.trim();
  const found = useMemo(() => searchSite(typed, scope), [typed, scope]);

  const sections = useMemo(() => {
    const person = (hit: CreatorHit): Row => ({
      key: `c-${hit.slug}`,
      label: hit.name,
      href: `${routes.creators}/${hit.slug}`,
      remember: hit.name,
      photo: hit.photo,
      meta: [crafts[hit.craft], hit.base, hit.visits && copy.travelsTo.replace("{town}", hit.visits), hit.sample && copy.sample]
        .filter(Boolean).join(" · "),
      note: copy.fromPrice.replace("{price}", `₹${rupees.format(hit.from)}`),
    });
    const choice = (item: Choice): Row => ({
      key: `${item.group}-${item.label}`,
      label: item.label,
      href: resultsHref(item.query, scope),
      remember: item.query,
      icon: item.group === "services" ? serviceIcon(item.label) : GROUP_ICONS[item.group],
      meta: String(item.count),
    });
    const words = typed.toLowerCase();
    const pages: Row[] = jump
      .filter((link) => !words || link.label.toLowerCase().includes(words))
      .map((link) => ({ key: `j-${link.id}`, label: link.label, href: link.href, icon: NAV_ICONS[link.id] }));
    let list: Section[];

    if (!typed) {
      list = [
        {
          title: copy.groupRecent,
          layout: "chips",
          rows: recent.length
            ? [
              ...recent.map((item): Row => ({ key: `r-${item.href}`, label: item.label, href: item.href, remember: item.label, icon: SearchIcon })),
              { key: "forget", label: copy.forgetRecent, icon: CloseIcon },
            ]
            : [],
        },
        {
          title: copy.groupPopular,
          layout: "chips",
          rows: popular
            .filter((label) => !scope || countFor({ ...parseSearch(label), craft: scope }) > 0)
            .map((label) => ({ key: `p-${label}`, label, href: resultsHref(label, scope), remember: label })),
        },
        { title: copy.creatorsToKnow, layout: "rows", rows: someCreators(scope).map(person) },
        { title: copy.byTown, layout: "chips", rows: popularTowns(scope).map(choice) },
        { title: copy.jumpTo, layout: "chips", rows: pages },
      ];
    } else {
      // What was typed comes first, so Enter searches for exactly that.
      const lead: Row = {
        key: "typed",
        label: found.total ? copy.seeCreators.replace("{people}", people(copy, found.total)) : copy.searchFor.replace("{q}", typed),
        href: resultsHref(found.query || typed, scope),
        remember: found.query || typed,
        meta: found.total ? found.understood.join(" · ") || copy.matching.replace("{q}", found.query) : copy.noMatch,
      };
      const wider: Row[] = found.relaxed
        ? [{
          key: "wider",
          label: copy.without.replace("{part}", found.relaxed.without),
          href: resultsHref(found.relaxed.query, scope),
          remember: found.relaxed.query,
          meta: people(copy, found.relaxed.total),
          icon: ArrowRightIcon,
        }]
        : [];
      const group = (kind: Choice["group"], title: string): Section =>
        ({ title, layout: "chips", rows: found.matches.filter((item) => item.group === kind).map(choice) });
      list = [
        { title: copy.search, layout: "lead", rows: [lead] },
        { title: copy.closest, layout: "rows", rows: wider },
        { title: copy.groupCreators, layout: "rows", rows: found.hits.map(person) },
        { title: copy.narrow, layout: "chips", rows: found.narrow.map(choice) },
        group("services", copy.groupServices),
        group("styles", copy.groupStyles),
        group("places", copy.groupPlaces),
        { title: copy.jumpTo, layout: "chips", rows: pages },
      ];
    }
    return list.filter((section) => section.rows.length);
  }, [typed, scope, found, recent, popular, jump, copy]);

  const rows = sections.flatMap((section) => section.rows);
  const selected = Math.min(active, rows.length - 1);

  useEffect(() => {
    if (selected >= 0) document.getElementById(`${listId}-${selected}`)?.scrollIntoView({ block: "nearest" });
  }, [selected, listId]);

  function write(value: string) {
    setQuery(value);
    setActive(value.trim() ? 0 : -1);
  }

  function activate(row: Row | undefined) {
    if (!row) return;
    if (!row.href) {
      keepRecent([]);
      setRecent([]);
      setActive(-1);
      inputRef.current?.focus();
      return;
    }
    if (row.remember) {
      keepRecent([{ label: row.remember, href: row.href }, ...recent.filter((item) => item.href !== row.href)].slice(0, 5));
    }
    router.push(row.href);
    requestClose();
  }

  function onKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive(rows.length ? (selected + 1) % rows.length : -1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive(selected > 0 ? selected - 1 : rows.length - 1);
    } else if (event.key === "Enter") {
      event.preventDefault();
      activate(rows[selected] ?? (typed ? rows[0] : undefined));
    }
  }

  let index = -1;

  return (
    <dialog
      ref={dialogRef}
      className="hdr-pal"
      data-instant={instant ? "" : undefined}
      data-closing={closing ? "" : undefined}
      aria-label={copy.searchDialog}
      onCancel={(event) => {
        event.preventDefault();
        requestClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) requestClose();
      }}
    >
      <div className="hdr-pal-card" data-lenis-prevent data-ph={example && !query ? "" : undefined}>
        <div className="hdr-pal-top">
          <SearchIcon width={20} height={20} strokeWidth={1.7} />
          <div className="hdr-pal-field">
            <input
              ref={inputRef}
              className="hdr-pal-input"
              type="text"
              role="combobox"
              aria-label={copy.search}
              aria-expanded="true"
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={selected >= 0 ? `${listId}-${selected}` : undefined}
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="search"
              maxLength={100}
              placeholder={copy.searchAnything}
              value={query}
              onChange={(event) => write(event.target.value)}
              onKeyDown={onKey}
            />
            {example && !query ? (
              <span key={example} className="hdr-pal-ph" aria-hidden="true">
                {copy.searchTry.replace("{q}", example)}
              </span>
            ) : null}
          </div>
          {query ? (
            <button type="button" className="hdr-pal-clear" aria-label={copy.searchClear} onClick={() => { write(""); inputRef.current?.focus(); }}>
              {copy.recentClear}
            </button>
          ) : null}
          <button type="button" className="hdr-ico" onClick={requestClose}>
            <span className="sr-only">{copy.searchClose}</span>
            <CloseIcon strokeWidth={1.5} />
          </button>
        </div>

        <div className="hdr-pal-scope" role="group" aria-label={copy.scope}>
          {[undefined, ...craftNames].map((craft) => (
            <button
              key={craft ?? "all"}
              type="button"
              aria-pressed={scope === craft}
              // Keep focus, and a phone's keyboard, where it is.
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => { setScope(craft); setActive(typed ? 0 : -1); }}
            >
              {craft ? crafts[craft] : copy.scopeAll}
            </button>
          ))}
        </div>

        {typed && found.corrected ? (
          <p className="hdr-pal-note">{copy.showingFor.replace("{q}", found.query)}</p>
        ) : null}

        <div id={listId} role="listbox" aria-label={copy.search} className="hdr-pal-list">
          {sections.map((section) => (
            <div key={section.title} role="group" aria-label={section.title} className="hdr-pal-group" data-layout={section.layout}>
              {section.layout !== "lead" ? <p className="hdr-pal-h" aria-hidden="true">{section.title}</p> : null}
              <div className="hdr-pal-items">
                {section.rows.map((row) => {
                  const at = ++index;
                  const id = `${listId}-${at}`;
                  const Icon = row.icon;
                  return (
                    <div
                      key={row.key}
                      id={id}
                      role="option"
                      aria-selected={at === selected}
                      aria-labelledby={`${id}-name`}
                      aria-describedby={row.meta ? `${id}-meta` : undefined}
                      className={section.layout === "chips" ? "hdr-pal-chip" : "hdr-pal-opt"}
                      // Keep focus in the input while a mouse picks a row.
                      onMouseDown={(event) => event.preventDefault()}
                      onMouseMove={() => setActive(at)}
                      onClick={() => activate(row)}
                    >
                      {row.photo ? (
                        <Image className="pic" src={row.photo.src} alt="" width={44} height={44} style={{ objectPosition: row.photo.position }} />
                      ) : Icon ? (
                        <Icon className="ic" width={15} height={15} strokeWidth={1.7} aria-hidden="true" />
                      ) : null}
                      <span className="t">
                        <span id={`${id}-name`}>{row.label}</span>
                        {row.meta ? <small id={`${id}-meta`}>{row.meta}</small> : null}
                      </span>
                      {row.note ? <span className="note">{row.note}</span> : null}
                      {section.layout === "lead" ? (
                        <span className="arrow" aria-hidden="true"><ArrowRightIcon width={18} height={18} /></span>
                      ) : section.layout === "rows" && at === selected ? (
                        <CornerDownLeftIcon className="go" width={15} height={15} strokeWidth={1.6} aria-hidden="true" />
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <p className="sr-only" role="status">{typed ? people(copy, found.total) : ""}</p>
        <p className="hdr-pal-keys" aria-hidden="true">
          <span>
            <kbd>↑</kbd>
            <kbd>↓</kbd> {copy.kbdNavigate}
          </span>
          <span>
            <kbd>↵</kbd> {copy.kbdSelect}
          </span>
          <span>
            <kbd>esc</kbd> {copy.kbdClose}
          </span>
        </p>
      </div>
    </dialog>
  );
}
