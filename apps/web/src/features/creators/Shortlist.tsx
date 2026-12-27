"use client";

import Image from "next/image";
import Link from "next/link";
import { routes } from "../header/content";
import { ArrowRightIcon, ArrowUpRightIcon, BookmarkIcon, CheckIcon, CloseIcon } from "../header/icons";
import { creators, describe, isSample, priceRange } from "./creators";
import { enquiryHref } from "./enquiryHref";
import { selectionLimit, useShortlist } from "./useShortlist";
import "./shortlist.css";

const bySlug = new Map(creators.map((creator) => [creator.slug, creator]));

export function Shortlist() {
  const { saved, selected, select, toggle, clearSelection, ready, error } = useShortlist();
  const full = selected.length === selectionLimit;
  return (
    <main className="shortlist-page">
      <header>
        <div>
          <h1>Saved <em>creators</em></h1>
          <p>Your bookmarks and selections stay on this device.</p>
        </div>
        <Link href={routes.creators}>Browse all creators <ArrowRightIcon width={18} height={18} /></Link>
      </header>
      {error && <p role="alert">Check your browser storage settings. Your saved list could not be updated.</p>}
      {ready && !saved.length && !error && (
        <section className="shortlist-empty">
          <BookmarkIcon width={36} height={36} />
          <h2>No saved creators yet</h2>
          <p>Tap the bookmark on a creator’s photo or choose Save on their profile.</p>
        </section>
      )}
      {saved.length > 0 && (
        <div className="shortlist-layout">
          <aside>
            <div>
              <h2>Your shortlist</h2>
              <p role="status">{selected.length} of {selectionLimit} selected</p>
            </div>
            <p>{full ? "Deselect someone to choose another creator." : "Select two or three creators to compare."}</p>
            {selected.length >= 2 && (
              <Link className="shortlist-compare" href={routes.compare}>
                Compare selected <ArrowRightIcon width={18} height={18} />
              </Link>
            )}
            {selected.length > 0 && (
              <Link className="shortlist-compare enquiry-glow" href={enquiryHref(selected)}>Enquire selected <ArrowRightIcon width={18} height={18} /></Link>
            )}
            <ol>
              {selected.map((slug) => (
                <li key={slug}>
                  <button type="button" onClick={() => select(slug)} aria-label={`Deselect ${bySlug.get(slug)?.name}`}>
                    {bySlug.get(slug)?.name}<CloseIcon width={16} height={16} />
                  </button>
                </li>
              ))}
            </ol>
            {selected.length > 0 && <button type="button" onClick={clearSelection}>Clear selection</button>}
          </aside>
          <ul className="shortlist-items">
            {saved.map((slug) => {
              const creator = bySlug.get(slug);
              const checked = selected.includes(slug);
              const service = creator?.services[0];
              return (
                <li key={slug} data-selected={checked}>
                  {creator && service ? (
                    <>
                      <Link className="shortlist-photo" href={`/creators/${slug}`} tabIndex={-1} aria-hidden="true">
                        <Image src={service.photo.src} alt={describe(creator, service.photo)} fill unoptimized
                          style={{ objectPosition: service.photo.position }} />
                      </Link>
                      <div>
                        <h2><Link href={`/creators/${slug}`}>{creator.name}<ArrowUpRightIcon width={17} height={17} /></Link></h2>
                        <p>{creator.craft} in {creator.base}{isSample(creator) && " · Sample"}</p>
                        <p className="shortlist-rate">{service.name}<br />
                          <strong>{priceRange(service)}</strong> {service.unit} · Estimate
                        </p>
                      </div>
                      <button type="button" className="shortlist-pick" aria-pressed={checked}
                        aria-label={`Select ${creator.name}`} disabled={full && !checked} onClick={() => select(slug)}>
                        {checked && <CheckIcon width={16} height={16} />}{checked ? "Selected" : "Select"}
                      </button>
                    </>
                  ) : <p>This saved profile is no longer available.</p>}
                  <button type="button" className="shortlist-remove" onClick={() => toggle(slug)}
                    aria-label={creator ? `Remove ${creator.name}` : "Remove unavailable profile"}>Remove</button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </main>
  );
}
