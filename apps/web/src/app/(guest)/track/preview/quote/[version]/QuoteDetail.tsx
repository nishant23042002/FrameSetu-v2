"use client";

import Link from "next/link";
import { Preference } from "../../Preference";
import { routes } from "../../../../../../features/header/content";
import { ArrowLeftIcon, ArrowRightIcon } from "../../../../../../features/header/icons";
import { priceRange } from "../../../../../../features/creators/creators";
import { eventDate, money, quoteHref, recipients, sampleReference } from "../../../sample";
import { useTrackingPreview } from "../../../TrackingPreview";

export function QuoteDetail({ version }: { version: string }) {
  const { active, withdrawn, preferred } = useTrackingPreview();
  const studio = recipients.find(({ quotes }) => quotes.some(({ id }) => id === version));
  const quote = studio?.quotes.find((item) => item.id === version);
  if (!active || !studio || !quote || withdrawn.includes(studio.slug)) {
    return (
      <main className="request-page">
        <h1>Quote <em>unavailable.</em></h1>
        <p>{active ? "This quote is unavailable for your enquiry." : "Open the sample enquiry through tracking to view a quote."}</p>
        <Link className="request-link" href={active ? routes.privatePreview : routes.track}>
          {active ? "Back to enquiry" : "Track enquiry"} <ArrowRightIcon width={18} height={18} />
        </Link>
      </main>
    );
  }

  const latest = studio.quotes.at(-1)!;
  const current = latest.version === quote.version;
  const selected = preferred === quote.id;
  return (
    <main className="request-page quote-page">
      <Link className="request-link" href={routes.privatePreview}><ArrowLeftIcon width={16} height={16} /> Back to enquiry</Link>
      <header>
        <p>Sample quote · {sampleReference}</p>
        <h1>Quote from <em>{studio.creator.name}</em></h1>
        <p>{studio.service.name} · Alibag · {eventDate}</p>
      </header>
      <div className="quote-layout">
        <div className="quote-breakdown">
          <section aria-labelledby="price-title">
            <div className="quote-head">
              <h2 id="price-title">Price breakdown</h2>
              <span className="request-status" data-quoted={current}>{current ? "Current" : "Replaced"} · V{quote.version}</span>
            </div>
            <dl className="quote-lines">
              {quote.items.map(({ label, amount }) => (
                <div key={label}><dt>{label}</dt><dd>{money(amount)}</dd></div>
              ))}
              <div className="quote-total"><dt>Total</dt><dd>{money(quote.total)}</dd></div>
            </dl>
            <p>Taxes included. The {money(quote.advance)} advance is part of the total.</p>
          </section>
          <section className="quote-coverage" aria-label="Coverage">
            <div>
              <h2>Included</h2>
              <ul>
                {quote.included.map((line) => <li key={line}>{line}</li>)}
              </ul>
            </div>
            <div>
              <h2>Excluded</h2>
              <ul>
                {quote.excluded.map((line) => <li key={line}>{line}</li>)}
              </ul>
            </div>
          </section>
          <section>
            <h2>Terms & delivery</h2>
            <dl className="quote-lines">
              <div><dt>Delivery</dt><dd>{quote.delivery}</dd></div>
              <div><dt>Travel</dt><dd>{quote.travel}</dd></div>
              <div><dt>Extra hours</dt><dd>{quote.extras}</dd></div>
              <div><dt>Balance</dt><dd>{money(quote.total - quote.advance)} on delivery</dd></div>
              <div><dt>Rescheduling</dt><dd>{quote.rescheduling}</dd></div>
            </dl>
          </section>
        </div>
        <aside>
          <section className="quote-choice">
            <p>{current ? "Valid until" : "Originally valid until"} {quote.expiry}</p>
            <strong>{money(quote.total)}</strong>
            <p>Profile estimate {priceRange(studio.service)} {studio.service.unit}</p>
            {current ? (
              <>
                <Preference name={studio.creator.name} id={quote.id} total={quote.total} />
                <p role="status">{selected ? "Preferred quote in this preview." : "Your preference stays in this preview."} No booking, reservation or payment is made.</p>
              </>
            ) : (
              <>
                <p>This version was replaced when the studio added a second photographer.</p>
                <Link className="quote-action" href={quoteHref(latest.id)}>See current quote <ArrowRightIcon width={16} height={16} /></Link>
              </>
            )}
            <Link className="request-link" href={routes.compareQuotes}>Compare quotes <ArrowRightIcon width={16} height={16} /></Link>
            <Link className="request-link" href={routes.report}>Report this quote <ArrowRightIcon width={16} height={16} /></Link>
          </section>
          <section className="quote-history">
            <h2>Version history</h2>
            {studio.quotes.slice().reverse().map((item) => (
              <Link key={item.version} href={quoteHref(item.id)} aria-current={item === quote ? "page" : undefined}>
                <span>V{item.version} · {item.date}</span>
                <strong>{money(item.total)}</strong>
              </Link>
            ))}
          </section>
        </aside>
      </div>
    </main>
  );
}
