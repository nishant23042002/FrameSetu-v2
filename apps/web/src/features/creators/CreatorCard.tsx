"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRightIcon, BookmarkIcon } from "../header/icons";
import { describe, isSample, priceRange, type Creator } from "./creators";
import { ready } from "./ready";

type Props = {
  creator: Creator;
  query: string;
  town?: string;
  /** The service being looked for. The card leads with its photograph and price. */
  service?: string;
  /** In the first row, so its photograph loads straight away. */
  early: boolean;
  saved: boolean;
  onSave: () => void;
};

/** One creator: their work, what it costs, and the way into their portfolio. */
export function CreatorCard({ creator, query, town, service: wanted, early, saved, onSave }: Props) {
  const lead = Math.max(0, creator.services.findIndex(({ name }) => name === wanted));
  const service = creator.services[lead]!;
  // A photograph picked by hand only counts for the search it was picked in.
  const [picked, setPicked] = useState({ lead, at: lead });
  const at = picked.lead === lead ? picked.at : lead;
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
        <div className="creator-card-thumbs" role="group" aria-label={`${creator.name} photos`}>
          {creator.services.map(({ short, photo }, index) => (
            <button
              key={short}
              type="button"
              aria-label={`Show the ${short.toLowerCase()} photo`}
              aria-pressed={index === at}
              onClick={() => setPicked({ lead, at: index })}
            >
              <Image src={photo.src} alt="" width={44} height={44} unoptimized style={{ objectPosition: photo.position }} />
            </button>
          ))}
        </div>
      </div>
      <h2>{creator.name}</h2>
      <p className="creator-card-who">
        {creator.craft} in {creator.base}{town && town !== creator.base && `, travels to ${town}`}
      </p>
      <div className="creator-card-price">
        <p>{service.name}</p>
        <strong>{priceRange(service)}</strong>
        <small>{service.unit}, estimated</small>
      </div>
      <Link className="creator-card-view" href={portfolio} prefetch={false} aria-label={`View portfolio of ${creator.name}`}>
        View portfolio<span aria-hidden="true"><ArrowRightIcon width={18} height={18} strokeWidth={2} /></span>
      </Link>
    </li>
  );
}
