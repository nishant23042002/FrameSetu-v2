"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowRightIcon, ChevronDownIcon, CloseIcon } from "../header/icons";
import { CreatorCard } from "./CreatorCard";
import { crafts, isSample, type Craft } from "./creators";
import { countFor, craftNames, findCreators, readChoices, servicesOf, towns, type Filters, type Sort } from "./directory";
import { calm } from "./LensPrice";
import "./creators.css";
import "./directory.css";

const plural = { Photographer: "photographers", Filmmaker: "filmmakers", "Makeup artist": "makeup artists" } as const;

type MenuName = "town" | "service" | "sort";

type Option = { value: string | undefined; label: string; count?: number; off?: boolean };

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
          disabled={option.off || option.count === 0}
          onClick={() => onPick(option.value)}
        >
          {option.label}
          {option.count !== undefined && <small>{option.count}</small>}
        </button>
      ))}
    </div>
  );
}

/** One part of the wide filter bar: what is chosen now, and a panel to change it. */
function Menu({ name, label, value, open, onToggle, children }: {
  name: MenuName;
  label: string;
  value: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <div className="directory-menu" data-menu={name} data-open={open}>
      <button type="button" aria-expanded={open} onClick={onToggle}>
        <small>{label}</small>
        <span>{value}<ChevronDownIcon width={14} height={14} strokeWidth={2.2} /></span>
      </button>
      {open && <div className="directory-panel">{children}</div>}
    </div>
  );
}

/**
 * Everyone on FrameSetu, shown by their work. Wide screens filter from one bar, smaller ones from a sheet.
 * Every choice lives in the address, so coming back or sharing a link shows the same creators.
 */
export function CreatorDirectory({ joinHref }: { joinHref: string }) {
  const params = useSearchParams();
  const { filters, sort } = readChoices(params);
  const { craft, town, service } = filters;
  const found = findCreators(filters, sort);
  const samples = found.filter(isSample).length;
  const order = found.map(({ slug }) => slug).join();
  const [menu, setMenu] = useState<MenuName | null>(null);

  const list = useRef<HTMLUListElement>(null);
  const sheet = useRef<HTMLDialogElement>(null);
  const places = useRef<Map<string, DOMRect> | null>(null);

  function change(next: Record<string, string | undefined>) {
    places.current = new Map([...list.current?.children ?? []].flatMap((card) =>
      card instanceof HTMLElement && card.dataset.slug ? [[card.dataset.slug, card.getBoundingClientRect()]] : []));
    const address = new URLSearchParams(params);
    address.delete("open");
    for (const [name, value] of Object.entries(next)) {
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
    change({ craft: next, service: service && countFor({ craft: next, town, service }) ? service : undefined });
  };
  const clear = () => change({ craft: undefined, town: undefined, service: undefined, sort: undefined });

  const craftOptions: Option[] = [
    { value: undefined, label: "Everyone" },
    ...craftNames.map((name) => ({ value: name, label: crafts[name] })),
  ];
  const townOptions: Option[] = [
    { value: undefined, label: "Any town", count: countFor({ ...filters, town: undefined }) },
    ...towns.map((name) => ({ value: name, label: name, count: countFor({ ...filters, town: name }) })),
  ];
  const serviceGroups = craftNames.filter((name) => !craft || name === craft).map((name) => ({
    title: crafts[name],
    options: servicesOf(name).map((item) => ({ value: item, label: item, count: countFor({ ...filters, service: item }) })),
  }));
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
    : `${count} in Raigad and nearby`;

  const toggle = (name: MenuName) => () => setMenu(menu === name ? null : name);
  const pick = (name: "town" | "service" | "sort") => (value: string | undefined) => {
    change({ [name]: value });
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

  return (
    <main className="directory">
      <header className="directory-head">
        <h1>Find your <em>creator</em></h1>
        <p>Choose the work you like, then open that creator’s portfolio.</p>
      </header>

      <div className="directory-bar" role="group" aria-label="Choose who to show">
        <Choices className="directory-crafts" options={craftOptions} value={craft} onPick={pickCraft} />
        <Menu name="town" label="Where" value={town ?? "Any town"} open={menu === "town"} onToggle={toggle("town")}>
          <Choices className="directory-grid-choices" options={townOptions} value={town} onPick={pick("town")} />
        </Menu>
        <Menu name="service" label="Service" value={service ?? "Any service"} open={menu === "service"} onToggle={toggle("service")}>
          {services(pick("service"))}
        </Menu>
        <span className="directory-space" />
        {chosen.length > 0 && <button type="button" className="directory-clear" onClick={clear}>Clear</button>}
        <Menu name="sort" label="Sort by" value={sortValue[sort]} open={menu === "sort"} onToggle={toggle("sort")}>
          <Choices className="directory-list" options={sortOptions} value={sort === "mixed" ? undefined : sort} onPick={pick("sort")} />
        </Menu>
      </div>

      <div className="directory-tools">
        <Choices className="directory-chips" options={craftOptions} value={craft} onPick={pickCraft} />
        <div>
          <p className="directory-count" role="status">{status}</p>
          <button type="button" className="directory-filter" aria-haspopup="dialog" onClick={() => sheet.current?.showModal()}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M4 7h16M7 12h10M10 17h4" />
            </svg>
            Filter{chosen.length > 0 && <b>{chosen.length}</b>}
          </button>
        </div>
      </div>
      <p className="directory-count directory-count-wide" role="status">{status}</p>

      {number > 0 ? (
        <ul className="directory-grid" ref={list}>
          {found.map((creator, index) => (
            <CreatorCard key={creator.slug} creator={creator} town={town} service={service} early={index < 4} />
          ))}
          {/* Takes whatever is left of the last row, at each number of columns. */}
          <li
            className="directory-join"
            data-full={number % 4 === 0}
            style={{ "--span2": 2 - (number % 2), "--span3": 3 - (number % 3), "--span4": 4 - (number % 4) } as CSSProperties}
          >
            <p>Do you photograph, film or do makeup in Raigad?</p>
            <span>Show your work to people looking for a creator nearby.</span>
            <Link href={joinHref} prefetch={false}>Join as a Creator<ArrowRightIcon width={16} height={16} /></Link>
          </li>
        </ul>
      ) : (
        <div className="directory-empty">
          <h2>No one matches all of that yet</h2>
          <p>Loosen one choice to see who comes closest.</p>
          <div>
            {chosen.map(([name, value]) => {
              const without = countFor({ ...filters, [name]: undefined } as Filters);
              return without > 0 && (
                <button key={name} type="button" onClick={() => change({ [name]: undefined })}>
                  Without {name === "craft" ? plural[craft!] : value} ({without})
                </button>
              );
            })}
            <button type="button" onClick={clear}>Show everyone</button>
          </div>
        </div>
      )}
      <p className="directory-note">
        {samples > 0 && `${samples} of these ${samples === 1 ? "is a sample profile" : "are sample profiles"} with stock photos. `}Prices are estimates.
      </p>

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
          {services((value) => change({ service: value }))}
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
