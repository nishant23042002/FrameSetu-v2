"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { useCustomer } from "../customer/CustomerAccess";
import { routes } from "../header/content";
import { ArrowRightIcon, ArrowUpRightIcon, BookmarkIcon, CheckIcon, CloseIcon } from "../header/icons";
import { creators, describe, isSample, priceRange } from "./creators";
import { enquiryHref } from "./enquiryHref";
import { selectionLimit, useShortlist } from "./useShortlist";
import "./shortlist.css";
import { BackLink } from "../back-link/BackLink";
import { showcase } from "../../showcase";

const bySlug = new Map(creators.map((creator) => [creator.slug, creator]));

export function Shortlist({ account = false }: { account?: boolean }) {
  const { saved, selected, select, toggle, clearSelection, ready, error, busy, signedIn, importable, importGuest, retry } = useShortlist();
  const { open, sessionReady } = useCustomer();
  const dialog = useRef<HTMLDialogElement>(null);
  const full = selected.length === selectionLimit;
  return (
    <main className="shortlist-page">
      <BackLink href={routes.home}>Home</BackLink>
      <header>
        <div>
          <h1>Saved <em>creators</em></h1>
          <p>{signedIn ? "Bookmarks sync across devices. Your comparison picks stay in this session." : "Your bookmarks and selections stay on this device."}</p>
        </div>
        <Link href={routes.creators}>Browse all creators <ArrowRightIcon width={18} height={18} /></Link>
      </header>
      {!sessionReady ? <p>Loading saved creators…</p> : account && !signedIn ? (
        <button type="button" onClick={() => open()}>Sign in to view saved creators</button>
      ) : (
        <>
      <div className="saved-sync">
        {signedIn ? (
          <>
            <span><CheckIcon width={17} height={17} /> {busy ? "Updating…" : "Customer account"}</span>
            {importable.length > 0 && (
              <button type="button" disabled={busy} onClick={() => dialog.current?.showModal()}>
                Import {importable.length} from this device <ArrowRightIcon width={16} height={16} />
              </button>
            )}
            {!account && <Link href={routes.saved}>View account saves <ArrowRightIcon width={16} height={16} /></Link>}
          </>
        ) : showcase ? <span>Saved on this device</span> : (
          <button type="button" onClick={() => open()}>Sign in to sync bookmarks <ArrowRightIcon width={16} height={16} /></button>
        )}
      </div>
      {error && <p role="alert">{signedIn ? "Your account bookmarks could not be updated." : "Check your browser storage settings. Your saved list could not be updated."}</p>}
      {error && signedIn && <button type="button" onClick={retry}>Try again</button>}
      {!ready && !error && <p>Loading saved creators…</p>}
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
            {!showcase && selected.length > 0 && (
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
                  <button type="button" className="shortlist-remove" disabled={busy} onClick={() => toggle(slug)}
                    aria-label={creator ? `Remove ${creator.name}` : "Remove unavailable profile"}>Remove</button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      <dialog className="saved-import" ref={dialog} aria-labelledby="import-title">
        <h2 id="import-title">Import device bookmarks?</h2>
        <p>These creators will be added to your account. Your device list and comparison picks stay intact.</p>
        <ul>{importable.map((slug) => <li key={slug}>{bySlug.get(slug)?.name}</li>)}</ul>
        <button type="button" onClick={() => dialog.current?.close()}>Cancel</button>
        <button type="button" disabled={busy || !importable.length} onClick={() => {
          dialog.current?.close();
          void importGuest();
        }}>Import bookmarks</button>
      </dialog>
        </>
      )}
    </main>
  );
}
