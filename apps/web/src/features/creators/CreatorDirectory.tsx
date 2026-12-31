"use client";

import Link from "next/link";
import { artistGroups } from "@framesetu/contracts/catalogue";
import { useSearchParams } from "next/navigation";
import { showcase } from "../../showcase";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowRightIcon, BookmarkIcon, BrushIcon, CameraIcon, ChevronDownIcon, CloseIcon, FilmIcon, GridIcon, PaletteIcon, SearchIcon } from "../header/icons";
import { useSearch } from "../header/SearchProvider";
import { routes } from "../header/content";
import { QuickEnquiry } from "../enquiry/QuickEnquiry";
import { CreatorCard } from "./CreatorCard";
import { CreatorsWanted } from "./CreatorsWanted";
import { crafts, creators, isSample, type Craft, type Creator } from "./creators";
import { countFor, craftNames, findCreators, matchingService, readChoices, servicesOf, styles, towns, type Filters, type Sort } from "./directory";
import { useShortlist } from "./useShortlist";
import { useCreatorSession } from "./CreatorSession";
import { calm } from "./LensPrice";
import "./creators.css";
import "./directory.css";

const plural = { Photographer: "photographers", Filmmaker: "filmmakers", "Makeup artist": "makeup artists", Artist: "artists" } as const;
const craftIcons = { Photographer: CameraIcon, Filmmaker: FilmIcon, "Makeup artist": BrushIcon, Artist: PaletteIcon } as const;

type MenuName = "town" | "service" | "style" | "sort";

type Option = { value: string | undefined; label: string; count?: number; off?: boolean; icon?: ReactNode };

/** A set of choices, one of them pressed. */
function Choices({ options, value, onPick, className }: {
  options: readonly Option[];
  value: string | undefined;
  onPick: (value: string | undefined) => void;
  className: string;
}) {
  return (
    <div className={`directory-choices ${className}`}>
      {options.map((option) => (
        <button
          key={option.label}
          type="button"
          aria-pressed={option.value === value}
          disabled={option.off || (option.value !== undefined && option.count === 0)}
          onClick={() => onPick(option.value)}
        >
          {option.icon && <i aria-hidden="true">{option.icon}</i>}
          {option.label}
          {option.count !== undefined && <small>{option.count}</small>}
        </button>
      ))}
    </div>
  );
}

/** One choice on a wide screen: what is picked now, and a panel to change it. */
function Menu({ name, label, value, set, open, onToggle, children }: {
  name: MenuName;
  label: string;
  value: string;
  /** Something other than the usual is picked, so it stands out. */
  set?: boolean;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  const panel = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const element = panel.current;
    if (!open || !element) return;
    // The sticky bar can sit below the heading or directly below the header.
    const fit = () => {
      const available = window.innerHeight - element.getBoundingClientRect().top - 16;
      element.style.maxHeight = `${Math.max(160, available)}px`;
    };
    fit();
    window.addEventListener("resize", fit);
    window.addEventListener("scroll", fit, { passive: true });
    return () => {
      window.removeEventListener("resize", fit);
      window.removeEventListener("scroll", fit);
    };
  }, [open]);

  return (
    <div className="directory-menu" data-menu={name} data-open={open} data-set={set}>
      <button type="button" aria-expanded={open} onClick={onToggle}>
        <small>{label}</small>
        <span>{value}<ChevronDownIcon width={14} height={14} strokeWidth={2.2} /></span>
      </button>
      {open && <div ref={panel} className="directory-panel">{children}</div>}
    </div>
  );
}

/**
 * Everyone on FrameSetu, shown by their work. Wide screens filter from one bar, smaller ones from a sheet.
 * Every choice lives in the address, so coming back or sharing a link shows the same creators.
 */
export function CreatorDirectory({ joinHref }: { joinHref: string }) {
  const creator = useCreatorSession();
  const params = useSearchParams();
  const { filters, sort } = readChoices(params);
  const { craft, town, service, style, max, text } = filters;
  const search = useSearch();
  const { saved, toggle: toggleSave, error } = useShortlist();
  const savedOnly = params.get("saved") === "1";
  const source = savedOnly ? creators.filter(({ slug }) => saved.includes(slug)) : creators;
  const unlistedService = service && !servicesOf(craft).includes(service);
  const found = findCreators(filters, sort, source);
  const total = (choices: Filters) => countFor(choices, source);
  const samples = found.filter(isSample).length;
  const order = found.map(({ slug }) => slug).join();
  const [quick, setQuick] = useState<{ creator: Creator; service: string }>();
  const [menu, setMenu] = useState<MenuName | null>(null);

  const list = useRef<HTMLUListElement>(null);
  const sheet = useRef<HTMLDialogElement>(null);
  const places = useRef<Map<string, DOMRect> | null>(null);

  function change(next: Record<string, string | undefined>) {
    places.current = new Map([...list.current?.children ?? []].flatMap((card) =>
      card instanceof HTMLElement && card.dataset.slug ? [[card.dataset.slug, card.getBoundingClientRect()]] : []));
    const address = new URLSearchParams();
    const values = { ...filters, sort: sort === "mixed" ? undefined : sort, saved: savedOnly ? "1" : undefined, ...next };
    if (!values.service) {
      values.max = undefined;
      if (values.sort === "price") values.sort = undefined;
    }
    if (values.town && !towns.includes(values.town)) address.set("unlisted", "1");
    for (const [name, value] of Object.entries(values)) {
      if (value) address.set(name, value);
      else address.delete(name);
    }
    window.history.replaceState(null, "", address.size ? `?${address}` : window.location.pathname);
  }

  // Creators who stay glide to their new places, so it is clear who moved and who left.
  useLayoutEffect(() => {
    const before = places.current;
    places.current = null;
    if (!before || calm()) return;
    for (const card of list.current?.children ?? []) {
      if (!(card instanceof HTMLElement) || !card.dataset.slug) continue;
      const from = before.get(card.dataset.slug);
      const to = card.getBoundingClientRect();
      if (from && from.x === to.x && from.y === to.y) continue;
      card.animate(
        [from ? { transform: `translate(${from.x - to.x}px, ${from.y - to.y}px)` } : { opacity: 0 }, {}],
        { duration: from ? 560 : 300, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      );
    }
  }, [order]);

  // An open panel closes on Escape, or once the pointer or the keyboard goes elsewhere.
  useEffect(() => {
    if (!menu) return;
    const open = () => document.querySelector(`.directory-menu[data-menu="${menu}"]`);
    const leave = (event: Event) => {
      if (event.target instanceof Node && !open()?.contains(event.target)) setMenu(null);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      open()?.querySelector("button")?.focus();
      setMenu(null);
    };
    document.addEventListener("pointerdown", leave);
    document.addEventListener("focusin", leave);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", leave);
      document.removeEventListener("focusin", leave);
      document.removeEventListener("keydown", escape);
    };
  }, [menu]);

  const pickCraft = (value: string | undefined) => {
    const next = value as Craft | undefined;
    // A service that this craft does not offer goes, instead of leaving an empty page.
    change({ craft: next, service: service && servicesOf(next).includes(service) ? service : undefined });
  };
  const clear = () => change({ craft: undefined, town: undefined, service: undefined, style: undefined, text: undefined, sort: undefined });

  const craftOptions: Option[] = [
    { value: undefined, label: "Everyone" },
    ...craftNames.map((name) => ({ value: name, label: crafts[name] })),
  ];
  // The phone's tabs picture each craft; the same choices elsewhere are words alone.
  const craftTabs: Option[] = craftOptions.map((option) => {
    const Icon = option.value ? craftIcons[option.value as Craft] : GridIcon;
    return { ...option, icon: <Icon width={21} height={21} /> };
  });
  const townOptions: Option[] = [
    { value: undefined, label: "Any town", count: total({ ...filters, town: undefined }) },
    ...towns.map((name) => ({ value: name, label: name, count: total({ ...filters, town: name }) })),
  ];
  const styleOptions: Option[] = [
    { value: undefined, label: "Any style" },
    ...styles.map((name) => ({ value: name, label: name, count: total({ ...filters, style: name }) })),
  ];
  const budgetOptions: Option[] = [
    { value: undefined, label: "Any budget" },
    ...[5000, 10000, 20000, 30000, 50000].map((amount) => ({
      value: String(amount), label: `Up to ₹${amount.toLocaleString("en-IN")}`,
    })),
  ];
  const serviceGroups = craftNames.filter((name) => !craft || name === craft).flatMap(name => {
    const groups = name === "Artist"
      ? artistGroups.map(group => ({ title: group.label, names: group.services.map(item => item.name) }))
      : [{ title: crafts[name], names: servicesOf(name) }];
    return groups.map(group => ({
      title: group.title,
      options: group.names.map(item => ({ value: item, label: item, count: total({ ...filters, text: undefined, max: undefined, service: item }) })),
    }));
  });
  const usual = town ? "Locals first" : "Mixed crafts";
  const sortOptions: Option[] = [
    { value: undefined, label: usual },
    { value: "name", label: "Name" },
    // Prices only compare like for like, within one service.
    { value: "price", label: "Lowest price", off: !service },
  ];
  const sortValue: Record<Sort, string> = { mixed: usual, name: "Name", price: "Lowest price" };

  const chosen = Object.entries(filters).filter(([, value]) => value);
  const number = found.length;
  const count = `${number} ${number === 1 ? "creator" : "creators"}`;
  const status = number === 0 ? count : town
    ? `${count} can come to ${town}${sort === "mixed" && found.some(({ base }) => base === town) ? ", those based there first" : ""}`
    : count;

  const toggle = (name: MenuName) => () => setMenu(menu === name ? null : name);
  const pick = (name: MenuName) => (value: string | undefined) => {
    change(name === "service" ? { service: value, max: undefined, text: undefined } : { [name]: value });
    setMenu(null);
    document.querySelector<HTMLElement>(`.directory-menu[data-menu="${name}"] > button`)?.focus();
  };
  const services = (onPick: (value: string | undefined) => void) => (
    <>
      <Choices className="directory-any" options={[{ value: undefined, label: "Any service" }]} value={service} onPick={onPick} />
      <div className="directory-groups">
        {serviceGroups.map((group) => (
          <div key={group.title} role="group" aria-label={group.title}>
            <p aria-hidden="true">{group.title}</p>
            <Choices className="directory-list" options={group.options} value={service} onPick={onPick} />
          </div>
        ))}
      </div>
    </>
  );

  const budget = service && !unlistedService && (
    <div className="directory-budget">
      <p>Starting price</p>
      <Choices className="directory-wrap" options={budgetOptions} value={max} onPick={(value) => change({ max: value })} />
    </div>
  );
  const query = params.get("q")?.trim().slice(0, 100) || [style, text, service ?? (craft && crafts[craft]), town].filter(Boolean).join(" ");
  const alternatives = town && !number ? townOptions.filter((option) => option.value && option.count).slice(0, 4) : [];

  return (
    <main className="directory">
      <header className="directory-head">
        <h1>Discover <em>creators</em></h1>
        <div className="directory-actions">
          <button type="button" className="directory-search" aria-haspopup="dialog"
            onClick={(event) => search(false, event.currentTarget, query)}>
            <SearchIcon /><span>{query || "Search styles, services or towns"}</span>
            <ArrowRightIcon width={18} height={18} />
          </button>
          <Link href={routes.shortlist} className="directory-saved" title="Saved on this device">
            <BookmarkIcon width={18} height={18} />
            <span>Saved{saved.length > 0 && ` (${saved.length})`}</span>
            {saved.length > 0 && <b aria-hidden="true">{saved.length}</b>}
          </Link>
        </div>
      </header>
      {error && <p role="alert">Saved creators are unavailable. Allow browser storage to save profiles on this device.</p>}

      <div className="directory-bar" role="group" aria-label="Choose who to show">
        <Choices className="directory-crafts" options={craftOptions} value={craft} onPick={pickCraft} />
        <Menu name="town" label="Where" value={town ?? "Any town"} set={Boolean(town)} open={menu === "town"} onToggle={toggle("town")}>
          <Choices className="directory-grid-choices" options={townOptions} value={town} onPick={pick("town")} />
        </Menu>
        <Menu name="service" label="Service" value={service ?? "Any service"} set={Boolean(service)} open={menu === "service"} onToggle={toggle("service")}>
          {services(pick("service"))}
        </Menu>
        <Menu name="style" label="Style" value={style ?? "Any style"} set={Boolean(style)} open={menu === "style"} onToggle={toggle("style")}>
          <Choices className="directory-list" options={styleOptions} value={style} onPick={pick("style")} />
        </Menu>
      </div>

      <div className="directory-tools">
        <Choices className="directory-chips" options={craftTabs} value={craft} onPick={pickCraft} />
        <div>
          <p className="directory-count" role="status">{number > 0 && town ? `${count} serving ${town}` : status}</p>
          <button type="button" className="directory-filter" aria-haspopup="dialog" onClick={() => sheet.current?.showModal()}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M4 7h16M7 12h10M10 17h4" />
            </svg>
            Filter{chosen.length > 0 && <b>{chosen.length}</b>}
          </button>
        </div>
      </div>
      <div className="directory-summary">
        <p className="directory-count directory-count-wide" role="status">{status}</p>
        <Menu name="sort" label="Sort by" value={sortValue[sort]} open={menu === "sort"} onToggle={toggle("sort")}>
          <Choices className="directory-list" options={sortOptions} value={sort === "mixed" ? undefined : sort} onPick={pick("sort")} />
        </Menu>
        {budget}
      </div>
      {chosen.length > 0 && (
        <div className="directory-active" aria-label="Active filters" role="group">
          {chosen.map(([name, value]) => (
            <button key={name} type="button" onClick={() => change({ [name]: undefined })}>
              {name === "max" ? `Up to ₹${Number(value).toLocaleString("en-IN")}` : name === "craft" ? crafts[craft!] : value}
              <CloseIcon width={14} height={14} />
            </button>
          ))}
          <button type="button" onClick={clear}>Clear all</button>
        </div>
      )}

      {number > 0 ? (
        <ul className="directory-grid" ref={list}>
          {found.map((creator, index) => (
            <CreatorCard key={creator.slug} creator={creator} town={town} query={params.toString()}
              service={matchingService(creator, filters)?.name} early={index < 4}
              onEnquire={(service) => setQuick({ creator, service })}
              saved={saved.includes(creator.slug)} onSave={() => toggleSave(creator.slug)} />
          ))}
          {/* Takes whatever is left of the last row, at each number of columns. */}
          {!savedOnly && !chosen.length && <CreatorsWanted
            href={creator.signedIn ? creator.href : joinHref}
            label={creator.label}
            signedIn={creator.signedIn}
            full={number % 4 === 0}
            style={{ "--span2": 2 - (number % 2), "--span3": 3 - (number % 3), "--span4": 4 - (number % 4) } as CSSProperties}
          />}
        </ul>
      ) : (
        <div className="directory-empty">
          <h2>{savedOnly && !saved.length ? "No saved creators yet" : text === "salon" ? "Salon services coming soon" : unlistedService ? `No listings for ${service} yet` : town ? `No matches in ${town}` : "No matching creators"}</h2>
          <p>{savedOnly && !saved.length ? "Use the bookmark on a creator’s photo to save them on this device." : unlistedService ? "Explore other services in this category or clear the filters to see all creators." : "Try another town or remove a filter."}</p>
          {alternatives.length > 0 && <>
            <p>Other towns with matches. Ask about travel before booking.</p>
            <div>{alternatives.map(({ value, count }) => (
              <button key={value} type="button" onClick={() => change({ town: value })}>{value} ({count})</button>
            ))}</div>
          </>}
          <div>
            {chosen.map(([name, value]) => {
              const without = total({ ...filters, [name]: undefined } as Filters);
              return without > 0 && (
                <button key={name} type="button" onClick={() => change({ [name]: undefined })}>
                  Without {name === "craft" ? plural[craft!] : value} ({without})
                </button>
              );
            })}
            <button type="button" onClick={savedOnly ? () => change({ saved: undefined }) : clear}>
              {savedOnly ? "Browse all creators" : "Show everyone"}
            </button>
          </div>
        </div>
      )}
      <p className="directory-note">
        {showcase ? "Preview listings use illustrative prices and service areas. Some portfolios use stock photos." : <>
          {samples > 0 && `${samples} of these ${samples === 1 ? "is a sample profile" : "are sample profiles"} with stock photos. `}Prices are estimates.
        </>}
      </p>

      {!showcase && quick && <QuickEnquiry {...quick} town={town} onDismiss={() => setQuick(undefined)} />}
      <dialog
        className="directory-sheet"
        ref={sheet}
        aria-labelledby="directory-sheet-title"
        onClick={(event) => {
          if (event.currentTarget === event.target) event.currentTarget.close();
        }}
      >
        <div className="directory-sheet-head">
          <h2 id="directory-sheet-title">Filter creators</h2>
          <button type="button" aria-label="Close filters" onClick={() => sheet.current?.close()}><CloseIcon /></button>
        </div>
        <div className="directory-sheet-body">
          <h3>Who do you need?</h3>
          <Choices className="directory-pair" options={craftOptions} value={craft} onPick={pickCraft} />
          <h3>Where is it?</h3>
          <Choices className="directory-wrap" options={townOptions} value={town} onPick={(value) => change({ town: value })} />
          <h3>Which service?</h3>
          {services((value) => change({ service: value, max: undefined, text: undefined }))}
          <h3>Style</h3>
          <Choices className="directory-wrap" options={styleOptions} value={style} onPick={(value) => change({ style: value })} />
          {budget}
          <h3>Order</h3>
          <Choices className="directory-wrap" options={sortOptions} value={sort === "mixed" ? undefined : sort} onPick={(value) => change({ sort: value })} />
          {!service && <p>Choose a service to sort by price.</p>}
        </div>
        <div className="directory-sheet-foot">
          <button type="button" onClick={clear}>Clear</button>
          <button type="button" onClick={() => sheet.current?.close()}>Show {count}</button>
        </div>
      </dialog>
    </main>
  );
}
