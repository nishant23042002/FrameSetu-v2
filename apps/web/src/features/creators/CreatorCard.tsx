"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { placeKey } from "@framesetu/contracts/locations";
import { BookmarkIcon } from "../header/icons";
import { describe, isSample, priceRange, type Creator } from "./creators";
import { ready } from "./ready";
import { showcase } from "../../showcase";

type Props = {
  creator: Creator;
  query: string;
  town?: string;
  /** The service being looked for. The card opens on it. */
  service?: string;
  /** In the first row, so its photograph loads straight away. */
  early: boolean;
  saved: boolean;
  onSave: () => void;
  onEnquire: (service: string) => void;
};

/**
 * One creator: their work, what it costs, and the way into their portfolio. The three services are tabs, and
 * each brings its own photograph and price, so what is shown always matches what is quoted.
 */
export function CreatorCard({ creator, query, town, service: wanted, early, saved, onSave, onEnquire }: Props) {
  const lead = Math.max(0, creator.services.findIndex(({ name }) => name === wanted));
  // A service picked by hand only counts for the search it was picked in.
  const [picked, setPicked] = useState({ lead, at: lead });
  const available = (index: number) => {
    const areas = creator.services[index]?.towns;
    return !town || !areas || areas.some(place => placeKey(place) === placeKey(town));
  };
  const at = picked.lead === lead && available(picked.at) ? picked.at : lead;
  const service = creator.services[at]!;
  // The photographs shown so far, the one on top last.
  const [seen, setSeen] = useState([lead]);
  const shown = seen[seen.length - 1];
  const portfolio = `/creators/${creator.slug}${query ? `?${query}` : ""}`;

  // The next photograph fades in over this one, once it is there to be seen.
  useEffect(() => {
    if (at === shown) return;
    let wanted = true;
    void ready(creator.services[at]!.photo.src).then(() => {
      if (wanted) setSeen((before) => [...before.filter((index) => index !== at), at]);
    });
    return () => { wanted = false; };
  }, [at, shown, creator]);

  return (
    <li className="creator-card" data-slug={creator.slug}>
      <div className="creator-card-photo">
        {creator.services.map(({ photo }, index) => seen.includes(index) && (
          <Image
            key={index}
            src={photo.src}
            alt={index === shown ? describe(creator, photo) : ""}
            fill
            unoptimized
            loading={early && index === lead ? "eager" : "lazy"}
            data-shown={index === shown}
            style={{ objectPosition: photo.position }}
          />
        ))}
        {/* A larger target for a finger or a mouse. The button below is the one that is announced. */}
        <Link className="creator-card-cover" href={portfolio} prefetch={false} tabIndex={-1} aria-hidden="true" />
        {isSample(creator) && <span className="creator-sample">Sample</span>}
        <button
          className="creator-card-save"
          type="button"
          aria-pressed={saved}
          aria-label={`Save ${creator.name}`}
          onClick={onSave}
        >
          <BookmarkIcon />
        </button>
      </div>
      <div className="creator-card-identity">
        <h2>{creator.name}</h2>
        <p>{creator.craft} in {creator.base}{town && town !== creator.base && `, travels to ${town}`}</p>
      </div>
      <div className="creator-card-services" role="group" aria-label={`${creator.name} services`}>
        {creator.services.map(({ short, photo }, index) => (
          <button
            key={short}
            type="button"
            aria-label={`Show the ${short.toLowerCase()} photo and price`}
            aria-pressed={index === at}
            disabled={!available(index)}
            onClick={() => setPicked({ lead, at: index })}
            // Fetched as soon as it looks likely to be wanted, so the change is instant.
            onPointerEnter={() => void ready(photo.src)}
            onFocus={() => void ready(photo.src)}
          >
            {short}
          </button>
        ))}
      </div>
      <p className="creator-card-price">
        <span className="sr-only">{service.name}: </span>
        <strong>{priceRange(service)}</strong>
        <small>{service.unit}, estimated</small>
      </p>
      <div className="creator-card-actions">
        <Link className="creator-card-view" href={portfolio} prefetch={false} aria-label={`View portfolio of ${creator.name}`}>
          View portfolio
        </Link>
        {showcase ? <Link className="creator-card-enquire" href={portfolio + "#services"} prefetch={false}>Services</Link> :
          <button className="creator-card-enquire enquiry-glow" data-press type="button" aria-haspopup="dialog"
          aria-label={`Quick enquiry with ${creator.name}`} onClick={() => onEnquire(service.name)}>
          Quick enquiry
        </button>}
      </div>
    </li>
  );
}
