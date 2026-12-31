"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type CSSProperties, type UIEvent } from "react";
import { routes } from "../header/content";
import { ArrowRightIcon, ArrowUpRightIcon, ChevronDownIcon, BrushIcon, CameraIcon, FilmIcon, PaletteIcon } from "../header/icons";
import { priceRange, type Craft } from "../creators/creators";
import { catalogue } from "../creators/catalogue";
import { categoryServices } from "./services";
import { LinkBusy } from "../press/LinkBusy";
import { artistGroups, serviceIds } from "@framesetu/contracts/catalogue";
import "./categories.css";

const categories = [
  { craft: "Photographer", title: "Photography", short: "Photography", people: "photographers", Icon: CameraIcon },
  { craft: "Filmmaker", title: "Films & Videography", short: "Films", people: "filmmakers", Icon: FilmIcon },
  { craft: "Makeup artist", title: "Beauty & Makeup", short: "Makeup", people: "makeup artists", Icon: BrushIcon },
  { craft: "Artist", title: "Artists", short: "Artists", people: "artists", Icon: PaletteIcon },
] as const;

// Only the photo deck needs a listed offer. The index also includes services awaiting listings.
const available = categories
  .map((category) => ({ ...category, services: categoryServices(category.craft) }))
  .filter(({ services }) => services.length > 0);

// Under a category's own tab, its name need not be repeated on every service.
const brief = (name: string) => name.replace(/ (Photography|Films|Videography|Videos|Makeup|Mehendi)$/, "");

function directoryHref(craft: Craft, service?: string) {
  const params = new URLSearchParams({ craft });
  if (service) params.set("service", service);
  return `${routes.creators}?${params}`;
}

export function BrowseCategories() {
  const [view, setView] = useState<{ craft: Craft; at: number; was: number }>({ craft: "Photographer", at: 0, was: 0 });
  const wanted = useRef(0);
  const tab = Math.max(0, available.findIndex(({ craft }) => craft === view.craft));
  const category = available[tab];
  if (!category) return null;
  const { services } = category;
  const names = catalogue[category.craft];
  const current = services[view.at] ?? services[0]!;

  // The next photograph is decoded before it is shown, so the frame never goes blank.
  function show(craft: Craft, at: number) {
    const photo = available.find((item) => item.craft === craft)?.services[at]?.photo;
    if (!photo) return;
    const ticket = ++wanted.current;
    const swap = () => {
      if (ticket !== wanted.current) return;
      setView((now) => now.craft === craft && now.at === at ? now : { craft, at, was: now.craft === craft ? now.at : at });
    };
    const image = new window.Image();
    image.src = photo.src;
    image.decode().then(swap, swap);
    window.setTimeout(swap, 400);
  }

  // Swiping the cards moves the progress line and the photo credit with them.
  function follow(event: UIEvent<HTMLUListElement>) {
    const list = event.currentTarget;
    const room = list.scrollWidth - list.clientWidth;
    if (room <= 1) return;
    const ratio = Math.min(1, Math.max(0, list.scrollLeft / room));
    list.parentElement?.style.setProperty("--at", String(ratio));
    const at = Math.round(ratio * (services.length - 1));
    setView((now) => now.at === at ? now : { ...now, at, was: now.at });
  }

  return (
    <section className="browse-categories" id="categories" aria-labelledby="categories-heading">
      <header>
        <h2 id="categories-heading">Browse by <em>category.</em></h2>
        <p>Explore {serviceIds.length} services across photography, films, makeup and art.</p>
        <Link data-press href={routes.creators}>
          All creators
          <span aria-hidden="true"><LinkBusy><ArrowRightIcon width={15} height={15} /></LinkBusy></span>
        </Link>
      </header>

      <div className="category-tabs" role="group" aria-label="Choose a category"
        style={{ "--tab": tab, "--tabs": available.length } as CSSProperties}>
        <span className="category-pill" aria-hidden="true" />
        {available.map(({ craft, title, short, Icon }) => (
          <button key={craft} type="button" aria-pressed={craft === category.craft} aria-controls="category-services"
            aria-label={title} onClick={() => show(craft, 0)}>
            <Icon width={19} height={19} />
            <span className="tab-title">{title}</span>
            <span className="tab-short">{short}</span>
            <small>{catalogue[craft].length}</small>
          </button>
        ))}
      </div>

      <div className="category-deck" id="category-services" key={category.craft}
        style={{ "--count": services.length } as CSSProperties}>
        <ul aria-label={`${category.title} services`} onScroll={follow}>
          {services.map((service, index) => (
            <li key={service.name} style={{ "--i": index } as CSSProperties}
              data-state={index === view.at ? "on" : index === view.was ? "was" : undefined}
              data-fade={index === view.at && view.was !== view.at ? "" : undefined}>
              <Link href={directoryHref(category.craft, service.name)} prefetch={false}
                onPointerEnter={(event) => { if (event.pointerType === "mouse") show(category.craft, index); }}
                onFocus={() => show(category.craft, index)}>
                <span className="service-photo">
                  <Image src={service.photo.src} alt="" fill unoptimized style={{ objectPosition: service.photo.position }} />
                </span>
                <span className="service-name">
                  <strong>{service.name}</strong>
                  <span>{service.creators} {service.creators === 1 ? "creator" : "creators"}</span>
                </span>
                <span className="service-price">
                  <strong>{priceRange(service)}</strong>
                  <span>{service.unit}, estimated</span>
                </span>
                <span className="service-go" aria-hidden="true"><ArrowUpRightIcon width={17} height={17} /></span>
              </Link>
            </li>
          ))}
        </ul>
        {/* A viewfinder over the large photograph, which settles each time the subject changes. */}
        <span className="category-frame" key={view.at} aria-hidden="true"><i /><i /><i /><i /></span>
        <span className="category-track" aria-hidden="true"><i /></span>
      </div>

      <details className="category-index" key={`index-${category.craft}`}>
        <summary>
          <span>All {names.length} services</span>
          <span className="category-listed">{services.length} with listings</span>
          <ChevronDownIcon width={18} height={18} />
        </summary>
        <div role="group" aria-label={`All ${category.title} services`}>
          {(category.craft === "Artist" ? artistGroups : [{ label: "", services: names.map(name => ({ name })) }]).map(group => {
            const entries = group.services.map(({ name }) => ({
              name, short: brief(name), creators: services.find((item) => item.name === name)?.creators ?? 0,
            }));
            // Those with someone to show come first. The rest follow one heading, instead of each saying so.
            const listed = entries.filter(({ creators }) => creators);
            const rest = entries.filter(({ creators }) => !creators);
            return (
              <div key={group.label}>
                {group.label && <h3>{group.label}</h3>}
                <ul aria-label={group.label || `All ${category.title} services`}>
                  {listed.map(({ name, short, creators }) => (
                    <li key={name}>
                      <Link data-press data-listed href={directoryHref(category.craft, name)} prefetch={false}>
                        <span>{short}<span className="category-unsaid">{name.slice(short.length)}</span></span>{" "}
                        <b>{creators}<span className="category-unsaid"> {creators === 1 ? "creator" : "creators"}</span></b>
                      </Link>
                    </li>
                  ))}
                  {rest.length > 0 && <li className="category-none" aria-hidden="true">No listings yet</li>}
                  {rest.map(({ name, short }) => (
                    <li key={name}>
                      <Link data-press href={directoryHref(category.craft, name)} prefetch={false}>
                        <span>{short}<span className="category-unsaid">{name.slice(short.length)}, no listings yet</span></span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </details>

      <div className="category-foot">
        <p className="category-credit">
          {!current.credit ? "Sample · Stock photo" : current.credit.source ? (
            <>Sample · Photo by <a href={current.credit.source} target="_blank" rel="noopener noreferrer">{current.credit.name} on Pexels</a></>
          ) : `Photo by ${current.credit.name}`}
        </p>
        <Link className="category-all" href={directoryHref(category.craft)}>
          Explore {category.people} <ArrowRightIcon width={18} height={18} />
        </Link>
        <p>Salon Services · Coming soon</p>
      </div>
    </section>
  );
}
