"use client";

import { useSearchParams } from "next/navigation";
import { Fragment, useLayoutEffect, useRef } from "react";
import { ChevronDownIcon } from "../header/icons";
import { CreatorSlat } from "./CreatorSlat";
import { crafts, isSample } from "./creators";
import { countFor, craftNames, findCreators, readChoices, servicesOf, towns, type Filters } from "./directory";
import { calm } from "./LensPrice";
import "./creators.css";
import "./directory.css";

const plural = { Photographer: "photographers", Filmmaker: "filmmakers", "Makeup artist": "makeup artists" } as const;

/** Slats stand this many to a row on wide screens. Keep in step with the widths in directory.css. */
const perRow = 5;

type Option = { value: string; label: string; count?: number; group?: string };

/** Part of the sentence that can be changed: its own words on top of a native menu. */
function Choice({ label, value, any, options, onPick }: {
  label: string;
  value: string | undefined;
  any: string;
  options: readonly Option[];
  onPick: (value: string | undefined) => void;
}) {
  const groups = [...new Set(options.map(({ group }) => group))];
  return (
    <span className="directory-choice" data-chosen={value !== undefined}>
      <span aria-hidden="true">{options.find((option) => option.value === value)?.label ?? any}<ChevronDownIcon /></span>
      <select aria-label={label} value={value ?? ""} onChange={(event) => onPick(event.target.value || undefined)}>
        <option value="">{any[0]!.toUpperCase() + any.slice(1)}</option>
        {groups.map((group) => {
          const items = options.filter((option) => option.group === group).map((option) => (
            <option key={option.value} value={option.value} disabled={option.count === 0}>
              {option.label}{option.count !== undefined && ` (${option.count})`}
            </option>
          ));
          return group ? <optgroup key={group} label={group}>{items}</optgroup> : <Fragment key="all">{items}</Fragment>;
        })}
      </select>
    </span>
  );
}

/**
 * Everyone on FrameSetu, as prints standing side by side. Opening one slides its rate card out.
 * Every choice lives in the address, so coming back or sharing a link shows the same creators.
 */
export function CreatorDirectory() {
  const params = useSearchParams();
  const { filters, sort } = readChoices(params);
  const found = findCreators(filters, sort);
  const asked = params.get("open");
  const open = asked === "none" ? undefined : (found.find(({ slug }) => slug === asked) ?? found[0])?.slug;
  const samples = found.filter(isSample).length;
  const order = found.map(({ slug }) => slug).join();

  const list = useRef<HTMLUListElement>(null);
  const places = useRef<Map<string, DOMRect> | null>(null);
  const held = useRef<{ slat: Element; top: number } | null>(null);

  function change(next: Record<string, string | undefined>) {
    const address = new URLSearchParams(params);
    for (const [name, value] of Object.entries(next)) {
      if (value) address.set(name, value);
      else address.delete(name);
    }
    window.history.replaceState(null, "", address.size ? `?${address}` : window.location.pathname);
  }

  function filter(next: Record<string, string | undefined>) {
    places.current = new Map([...list.current?.children ?? []].flatMap((slat) =>
      slat instanceof HTMLElement && slat.dataset.slug ? [[slat.dataset.slug, slat.getBoundingClientRect()]] : []));
    change({ open: undefined, ...next });
  }

  // Creators who stay glide to their new places, so it is clear who moved and who left.
  useLayoutEffect(() => {
    const before = places.current;
    places.current = null;
    if (!before || calm()) return;
    for (const slat of list.current?.children ?? []) {
      if (!(slat instanceof HTMLElement) || !slat.dataset.slug) continue;
      const from = before.get(slat.dataset.slug);
      const to = slat.getBoundingClientRect();
      if (from && from.x === to.x && from.y === to.y) continue;
      slat.animate(
        [from ? { transform: `translate(${from.x - to.x}px, ${from.y - to.y}px)` } : { opacity: 0 }, {}],
        { duration: from ? 560 : 300, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      );
    }
  }, [order]);

  // On phones the slat above closes as this one opens, so hold this one where the finger is.
  useLayoutEffect(() => {
    const kept = held.current;
    held.current = null;
    if (!kept) return;
    window.scrollBy({ top: kept.slat.getBoundingClientRect().top - kept.top, behavior: "instant" });
  }, [open]);

  const { craft, town, service } = filters;
  const chosen = Object.entries(filters).filter(([, value]) => value);
  const count = `${found.length} ${found.length === 1 ? "creator" : "creators"}`;

  return (
    <main className="directory">
      <header>
        <h1>All <em>creators</em></h1>
        <div className="directory-sentence" role="group" aria-label="Choose who to show">
          Show me{" "}
          <Choice
            label="Craft"
            value={craft}
            any="all creators"
            options={craftNames.map((name) => ({ value: name, label: plural[name], count: countFor({ craft: name, town }) }))}
            // A service that this craft does not offer goes, instead of leaving an empty page.
            onPick={(value) => filter({ craft: value, service: service && countFor({ craft: craftNames.find((name) => name === value), town, service }) ? service : undefined })}
          />{" "}
          who work in{" "}
          <Choice
            label="Town"
            value={town}
            any="any town"
            options={towns.map((name) => ({ value: name, label: name, count: countFor({ ...filters, town: name }) }))}
            onPick={(value) => filter({ town: value })}
          />{" "}
          and offer{" "}
          <Choice
            label="Service"
            value={service}
            any="any service"
            options={craftNames.filter((name) => !craft || name === craft).flatMap((name) =>
              servicesOf(name).map((item) => ({ value: item, label: item, group: crafts[name], count: countFor({ ...filters, service: item }) })))}
            onPick={(value) => filter({ service: value })}
          />
        </div>
        <div className="directory-bar">
          <p role="status">
            {count}{town && sort === "mixed" && found.some(({ base }) => base === town) && `, with those based in ${town} first`}
          </p>
          {chosen.length > 0 && (
            <button type="button" onClick={() => filter({ craft: undefined, town: undefined, service: undefined, sort: undefined })}>Clear choices</button>
          )}
          <div>
            Sort by{" "}
            <Choice
              label="Sort by"
              value={sort === "mixed" ? undefined : sort}
              any="a mix of crafts"
              options={[
                { value: "name", label: "name" },
                service
                  ? { value: "price", label: "lowest price" }
                  : { value: "price", label: "lowest price, once you pick a service", count: 0 },
              ]}
              onPick={(value) => filter({ sort: value })}
            />
          </div>
        </div>
      </header>

      {found.length > 0 ? (
        <ul className="slats" ref={list}>
          {found.map((creator, index) => (
            <Fragment key={creator.slug}>
              {index > 0 && index % perRow === 0 && <li className="slats-break" role="presentation" />}
              <CreatorSlat
                creator={creator}
                open={creator.slug === open}
                service={service}
                early={index < perRow}
                onToggle={(slat) => {
                  held.current = { slat, top: slat.getBoundingClientRect().top };
                  change({ open: creator.slug === open ? "none" : creator.slug });
                }}
              />
            </Fragment>
          ))}
        </ul>
      ) : (
        <div className="directory-empty">
          <h2>No one matches all of that yet</h2>
          <p>Loosen one choice to see who comes closest.</p>
          <div>
            {chosen.map(([name, value]) => {
              const without = countFor({ ...filters, [name]: undefined } as Filters);
              return without > 0 && (
                <button key={name} type="button" onClick={() => filter({ [name]: undefined })}>
                  Without {name === "craft" ? plural[craft!] : value} ({without})
                </button>
              );
            })}
          </div>
        </div>
      )}
      <p className="directory-note">
        {samples > 0 && `${samples} of these ${samples === 1 ? "is a sample profile" : "are sample profiles"} with stock photos. `}Prices are estimates.
      </p>
    </main>
  );
}
