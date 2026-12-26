"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useRef, useState } from "react";
import { describe, isSample, priceRange, type Creator } from "./creators";
import { QuotePreview } from "./QuotePreview";
import { ready } from "./ready";

const list = new Intl.ListFormat("en-IN");

type Props = {
  creator: Creator;
  open: boolean;
  /** The service being looked for. The slat leads with it. */
  service?: string;
  /** In the first row, so its photograph loads straight away. */
  early: boolean;
  onToggle: (slat: Element) => void;
};

/** One creator: a print that opens to show what they offer and what it costs. */
export function CreatorSlat({ creator, open, service: wanted, early, onToggle }: Props) {
  const id = useId();
  const slat = useRef<HTMLLIElement>(null);
  const quote = useRef<HTMLDialogElement>(null);
  const latest = useRef(0);
  const lead = Math.max(0, creator.services.findIndex(({ name }) => name === wanted));
  // A pick only counts for the search it was made in.
  const [picked, setPicked] = useState({ lead, at: lead, shown: lead });
  const { at, shown } = picked.lead === lead ? picked : { at: lead, shown: lead };
  const service = creator.services[at]!;

  async function pick(index: number) {
    setPicked({ lead, at: index, shown });
    const change = ++latest.current;
    // The new photograph fades in over the old one, once it is there to be seen.
    await ready(creator.services[index]!.photo.src);
    if (change === latest.current) setPicked({ lead, at: index, shown: index });
  }

  return (
    <li className="slat" ref={slat} data-slug={creator.slug} data-open={open}>
      <div className="slat-photo">
        <div className="slat-view">
          {creator.services.map(({ photo }, index) => (index === shown || open) && (
            <Image
              key={index}
              src={photo.src}
              alt={index === shown ? describe(creator, photo) : ""}
              fill
              unoptimized
              loading={early && index === shown ? "eager" : "lazy"}
              data-shown={index === shown}
              style={{ objectPosition: photo.position }}
            />
          ))}
        </div>
        {isSample(creator) && <span className="creator-sample">Sample</span>}
        <div className="slat-caption">
          <h2>
            <button type="button" aria-expanded={open} aria-controls={id} onClick={() => onToggle(slat.current!)}>{creator.name}</button>
          </h2>
          <p>{creator.craft} in {creator.base}</p>
          <div className="slat-price">
            <p>{service.short}, {service.unit} <span>{priceRange(service)}</span></p>
          </div>
        </div>
        <span className="slat-mark" aria-hidden="true" />
      </div>
      <div className="slat-drawer" id={id} inert={!open}>
        <div>
          <div className="slat-card">
            <p>Also covers {list.format(creator.covers)}</p>
            <h3 id={`${id}-rates`}>Estimated prices</h3>
            <div className="slat-rates" role="group" aria-labelledby={`${id}-rates`}>
              {creator.services.map((item, index) => (
                <button key={item.name} type="button" aria-pressed={index === at} onClick={() => pick(index)}>
                  <span>{item.name}</span>
                  <strong>{priceRange(item)}</strong>
                  <small>{item.unit}</small>
                </button>
              ))}
            </div>
            <div className="slat-actions">
              <Link href={`/creators/${creator.slug}`}>View portfolio</Link>
              <button type="button" aria-haspopup="dialog" onClick={() => quote.current?.showModal()}>Get a quote</button>
            </div>
          </div>
        </div>
      </div>
      <QuotePreview ref={quote} creator={creator} service={service} />
    </li>
  );
}
