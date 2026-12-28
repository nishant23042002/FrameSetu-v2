"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { routes } from "../header/content";
import { showcase } from "../../showcase";
import { ArrowUpRightIcon, CloseIcon, PinIcon } from "../header/icons";
import { creators, describe, isSample, priceRange, type Creator, type Service } from "./creators";
import { previewCollections } from "./portfolio";
import { PortfolioViewer } from "./PortfolioViewer";
import { enquiryHref } from "./enquiryHref";
import { useShortlist } from "./useShortlist";
import "./creators.css";
import "./compare.css";
import { BackLink } from "../back-link/BackLink";

function groupOffers(chosen: Creator[]) {
  const groups = new Map<string, Map<string, Service>>();
  for (const creator of chosen) {
    for (const service of creator.services) {
      const key = `${service.name} · ${service.unit}`;
      const offers = groups.get(key) ?? new Map<string, Service>();
      offers.set(creator.slug, service);
      groups.set(key, offers);
    }
  }
  return [...groups].sort((a, b) => b[1].size - a[1].size);
}

function ComparisonColumn({ creator, service, remove }: {
  creator: Creator;
  service?: Service;
  remove: () => void;
}) {
  const viewer = useRef<HTMLDialogElement>(null);
  const collection = previewCollections(creator).find((item) => item.service === service?.name);
  const photo = service?.photo ?? creator.services[0].photo;
  return (
    <article className="compare-column">
      <div className="compare-photo">
        <button type="button" aria-label={`View work by ${creator.name}`} aria-haspopup="dialog"
          onClick={() => viewer.current?.showModal()}>
          <Image src={photo.src} alt={describe(creator, photo)} fill unoptimized style={{ objectPosition: photo.position }} />
          <span>{isSample(creator) ? "Sample" : service ? "View work" : "Portfolio"} <ArrowUpRightIcon width={16} height={16} /></span>
        </button>
        <button className="compare-remove" type="button" aria-label={`Remove ${creator.name} from comparison`} onClick={remove}>
          <CloseIcon width={17} height={17} />
        </button>
      </div>
      <h2><Link href={`/creators/${creator.slug}`}>{creator.name}</Link></h2>
      <p>{creator.craft}</p>
      <div className="compare-estimate">
        {service ? (
          <>
            <strong>{priceRange(service)}</strong>
            <p>{service.unit} · Estimate</p>
            {showcase ? <Link href={`/creators/${creator.slug}#services`}>View services</Link>
              : <Link href={enquiryHref([creator.slug], service.name)}>Ask for quote</Link>}
          </>
        ) : <p>{creator.services.map(({ name }) => name).join(" · ")}</p>}
      </div>
      <div className="compare-coverage">
        <h3><PinIcon width={16} height={16} />{creator.base}</h3>
        <p>Also serves {creator.covers.join(", ")}</p>
      </div>
      <PortfolioViewer ref={viewer} creator={creator} first={0} items={collection?.items} />
    </article>
  );
}

export function CompareCreators() {
  const { selected, select, ready, error } = useShortlist();
  const [active, setActive] = useState("");
  const [offset, setOffset] = useState<number>();
  const chosen = selected.flatMap((slug) => creators.filter((creator) => creator.slug === slug));
  const groups = groupOffers(chosen);
  const shared = groups.filter(([, offers]) => offers.size > 1);
  const current = shared.find(([key]) => key === active) ?? shared[0];
  const hidden = offset ?? chosen.findIndex(({ slug }) => current && !current[1].has(slug));
  const pair = hidden < 0 ? 2 : hidden;
  return (
    <main className="compare-page">
      <BackLink href={routes.shortlist}>Saved creators</BackLink>
      <h1>Compare <em>creators</em></h1>
      {error && <p role="alert">Check your browser storage settings to access your selections.</p>}
      {ready && !error && chosen.length < 2 && (
        <section className="compare-empty">
          <h2>Choose at least two creators</h2>
          <p>Select two or three from your saved list to compare their work.</p>
          <Link href={routes.shortlist}>Go to saved creators</Link>
        </section>
      )}
      {chosen.length >= 2 && (
        <>
          {current ? (
            <div className="compare-services" role="group" aria-label="Shared services">
              {shared.map(([key]) => (
                <button type="button" key={key} aria-pressed={key === current[0]} onClick={() => {
                  setActive(key);
                  setOffset(undefined);
                }}>
                  {key.split(" · ")[0]}
                </button>
              ))}
            </div>
          ) : (
            <div className="compare-mixed">
              <h2>No service in common</h2>
              <p>These creators offer different services. Browse their work and coverage, or change your selection to compare prices.</p>
            </div>
          )}
          {current && <p className="compare-note" role="status">{current[0]} · {current[1].size} of {chosen.length} creators</p>}
          {chosen.length === 3 && (
            <select className="compare-pairs" aria-label="Choose two creators" value={pair}
              onChange={(event) => setOffset(Number(event.target.value))}>
              {chosen.map((creator, index) => (
                <option key={creator.slug} value={index}>
                  {chosen.filter((_, position) => position !== index).map(({ name }) => name).join(" & ")}
                </option>
              ))}
            </select>
          )}
          <div className="compare-grid" data-count={chosen.length} data-hidden={pair}>
            {chosen.map((creator) => (
              <ComparisonColumn key={creator.slug} creator={creator} service={current?.[1].get(creator.slug)}
                remove={() => { select(creator.slug); setOffset(undefined); }} />
            ))}
          </div>
          <p className="compare-note">{showcase ? "These sample prices and service areas illustrate how comparison works." : "Prices and coverage are preview estimates. Confirm availability, travel and package inclusions with the creator."}</p>
          {groups.some(([, offers]) => offers.size === 1) && (
            <details className="compare-other">
              <summary>Services offered by just one creator</summary>
              {chosen.map((creator) => {
                const unique = creator.services.filter((service) => groups.some(([, offers]) =>
                  offers.size === 1 && offers.get(creator.slug) === service));
                return unique.length > 0 && (
                  <section key={creator.slug}>
                    <h3>{creator.name}</h3>
                    {unique.map((service) => (
                      <Link key={service.name} href={`/creators/${creator.slug}?service=${encodeURIComponent(service.name)}`}>
                        <span>{service.name}</span><span>{priceRange(service)} {service.unit}</span>
                      </Link>
                    ))}
                  </section>
                );
              })}
            </details>
          )}
          <Link className="compare-edit" href={routes.shortlist}>Edit selection <ArrowUpRightIcon width={16} height={16} /></Link>
        </>
      )}
    </main>
  );
}
