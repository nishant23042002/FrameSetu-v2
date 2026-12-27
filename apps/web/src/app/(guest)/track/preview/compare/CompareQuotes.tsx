"use client";

import Link from "next/link";
import { useState, type CSSProperties, type ReactNode } from "react";
import { routes } from "../../../../../features/header/content";
import { ArrowLeftIcon, ArrowRightIcon } from "../../../../../features/header/icons";
import { eventDate, money, quoteHref, recipients, sampleReference } from "../../sample";
import { useTrackingPreview } from "../../TrackingPreview";
import { Preference } from "../Preference";

type Recipient = (typeof recipients)[number];
type Offer = { studio: Recipient; quote: Recipient["quotes"][number] };

function groupOffers(studios: Recipient[]) {
  const groups = new Map<string, Offer[]>();
  for (const studio of studios) {
    const quote = studio.quotes.at(-1);
    if (!quote) continue;
    const key = `${studio.service.name} · ${studio.service.unit}`;
    const offers = groups.get(key) ?? [];
    offers.push({ studio, quote });
    groups.set(key, offers);
  }
  return [...groups];
}

const rows: { label: string; value: (offer: Offer) => ReactNode }[] = [
  { label: "Total", value: ({ quote }) => money(quote.total) },
  { label: "Advance", value: ({ quote }) => money(quote.advance) },
  { label: "Balance on delivery", value: ({ quote }) => money(quote.total - quote.advance) },
  { label: "Included", value: ({ quote }) => quote.included.join(" · ") },
  { label: "Excluded", value: ({ quote }) => quote.excluded.join(" · ") },
  { label: "Delivery", value: ({ quote }) => quote.delivery },
  { label: "Travel", value: ({ quote }) => quote.travel },
  { label: "Extra hours", value: ({ quote }) => quote.extras },
  { label: "Rescheduling", value: ({ quote }) => quote.rescheduling },
  { label: "Valid until", value: ({ quote }) => quote.expiry },
];

function Comparison({ title, offers }: { title: string; offers: Offer[] }) {
  const { preferred } = useTrackingPreview();
  const [differences, setDifferences] = useState(false);
  const comparable = offers.length > 1;
  const visibleRows = differences && comparable
    ? rows.filter(({ value }) => new Set(offers.map((offer) => value(offer))).size > 1)
    : rows;

  return (
    <section className="offer-group">
      <div className="offer-heading">
        <h2>{title}</h2>
        {comparable && (
          <button type="button" aria-pressed={differences} onClick={() => setDifferences(!differences)}>
            Differences only
          </button>
        )}
      </div>
      {!comparable && <p>Only one current quote for this service.</p>}
      <div className="offer-grid" role="table" aria-label={title} style={{ "--offers": offers.length } as CSSProperties}>
        <div role="row" className="offer-head">
          <span role="columnheader" className="offer-label">Studio</span>
          {offers.map(({ studio, quote }) => (
            <div role="columnheader" key={quote.id}>
              <h3>{studio.creator.name}</h3>
              <Link href={quoteHref(quote.id)}>View quote <ArrowRightIcon width={15} height={15} /></Link>
              {preferred === quote.id && <span className="offer-preferred">Preferred</span>}
            </div>
          ))}
        </div>
        {visibleRows.map(({ label, value }) => (
          <div role="row" key={label} className={label === "Total" ? "offer-total" : undefined}>
            <span role="rowheader" className="offer-label">{label}</span>
            {offers.map((offer) => <div role="cell" key={offer.quote.id}>{value(offer)}</div>)}
          </div>
        ))}
        <div role="row" className="offer-actions">
          <span role="rowheader" className="offer-label">Your choice</span>
          {offers.map(({ studio, quote }) => (
            <div role="cell" key={quote.id}>
              <Preference name={studio.creator.name} id={quote.id} total={quote.total} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CompareQuotes() {
  const { active, withdrawn, preferred } = useTrackingPreview();
  if (!active) return (
    <main className="request-page">
      <h1>Open your <em>enquiry.</em></h1>
      <p>Start with the tracking demo to see the sample quotes.</p>
      <Link className="request-link" href={routes.track}>Track enquiry <ArrowRightIcon width={16} height={16} /></Link>
    </main>
  );

  const studios = recipients.filter(({ slug }) => !withdrawn.includes(slug));
  const groups = groupOffers(studios);
  const pending = studios.filter(({ quotes }) => !quotes.length);
  const choice = studios.find(({ quotes }) => quotes.at(-1)?.id === preferred);

  return (
    <main className="request-page offers-page">
      <Link className="request-link" href={routes.privatePreview}><ArrowLeftIcon width={16} height={16} /> Back to enquiry</Link>
      <h1>Compare <em>quotes.</em></h1>
      <p>Sample enquiry · {sampleReference} · Alibag · {eventDate}</p>
      <p role="status">{choice ? `${choice.creator.name} is your preferred studio. ` : ""}Your choice stays in this preview. It won’t reserve a date or take payment.</p>
      {!groups.length && <h2>No current quotes</h2>}
      {groups.map(([title, offers]) => <Comparison key={title} title={title} offers={offers} />)}
      {pending.length > 0 && (
        <section className="offer-pending">
          <h2>No quote yet</h2>
          {pending.map(({ creator, message, slug }) => (
            <Link key={slug} href={`${routes.privatePreview}#${slug}`}>
              {creator.name} · {message ? "Asked a question" : "Awaiting reply"} <ArrowRightIcon width={16} height={16} />
            </Link>
          ))}
        </section>
      )}
    </main>
  );
}
