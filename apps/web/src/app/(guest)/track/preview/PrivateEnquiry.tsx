"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { useCustomer } from "../../../../features/customer/CustomerAccess";
import { routes } from "../../../../features/header/content";
import { ArrowRightIcon, ChevronDownIcon, CloseIcon, PinIcon } from "../../../../features/header/icons";
import { eventDate, money, quoteHref, recipients, sampleReference } from "../sample";
import { useTrackingPreview } from "../TrackingPreview";
import { bookingStatus, canReview, completionStatus, studio } from "../booking";
import { BackLink } from "../../../../features/back-link/BackLink";

type Recipient = (typeof recipients)[number];


function Reply({ recipient, withdrawn, onWithdraw }: {
  recipient: Recipient;
  withdrawn: boolean;
  onWithdraw: () => void;
}) {
  const { preferred, booking } = useTrackingPreview();
  const { creator, service, message, quotes } = recipient;
  const latest = quotes.at(-1);
  const status = withdrawn ? "Sharing stopped" : latest ? "Quote received" : message ? "Replied" : "Awaiting reply";

  return (
    <article className="request-reply" id={creator.slug}>
      <header>
        <Image src={service.photo.src} alt="" width={66} height={78} unoptimized style={{ objectPosition: service.photo.position }} />
        <div>
          <h3>{creator.name}</h3>
          <p>{service.name}</p>
        </div>
        <span className="request-status" data-quoted={!!latest && !withdrawn}>{status}</span>
      </header>
      {withdrawn ? <p>Sharing has stopped for this studio. Its replies and quotes are hidden.</p> : (
        <>
          {message ? <blockquote>{message}</blockquote> : <p>There’s no reply yet. Check back here for updates.</p>}
          {latest && (
            <div className="request-quote">
              <p>Latest quote · {latest.date}</p>
              <strong>{money(latest.total)}</strong>
              {preferred === latest.id && <p>Preferred quote</p>}
              <Link className="request-link" href={quoteHref(latest.id)}>View quote <ArrowRightIcon width={16} height={16} /></Link>
              {quotes.length > 1 && <details>
                <summary>Previous quotes <ChevronDownIcon width={16} height={16} /></summary>
                {quotes.slice(0, -1).reverse().map(({ date, total, id }) => (
                  <Link className="request-link" key={date} href={quoteHref(id)}>{date} · {money(total)} <ArrowRightIcon width={16} height={16} /></Link>
                ))}
              </details>}
            </div>
          )}
          {recipient === studio && (
            <div className="request-quote">
              <p>{bookingStatus(booking)}</p>
              <Link className="request-link" href={routes.bookingResponse}>
                {booking.answer ? "View booking response" : "Review booking"} <ArrowRightIcon width={16} height={16} />
              </Link>
              {canReview(booking) && (
                <>
                  <p>{completionStatus(booking)}</p>
                  <Link className="request-link" href={routes.completion}>
                    Completion and review <ArrowRightIcon width={16} height={16} />
                  </Link>
                </>
              )}
            </div>
          )}
          <button className="request-stop" type="button" onClick={onWithdraw}
            aria-label={`Stop sharing with ${creator.name}`}>Stop sharing</button>
        </>
      )}
    </article>
  );
}

export function PrivateEnquiry() {
  const { signedIn, open, linked, setLinked } = useCustomer();
  const save = useRef<HTMLDialogElement>(null);
  const { active, close, withdrawn, withdraw, booking } = useTrackingPreview();
  const [target, setTarget] = useState<Recipient | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const status = useRef<HTMLParagraphElement>(null);
  const remaining = recipients.filter(({ slug }) => !withdrawn.includes(slug));
  const allStopped = remaining.length === 0;

  function ask(recipient: Recipient | null) {
    setTarget(recipient);
    dialog.current?.showModal();
  }

  function confirm() {
    withdraw(target ? [...withdrawn, target.slug] : recipients.map(({ slug }) => slug));
    dialog.current?.close();
    status.current?.focus();
  }

  if (!active) return (
    <main className="request-page">
      <h1>Open your <em>enquiry.</em></h1>
      <p>Start with your reference and mobile number to preview the tracking flow.</p>
      <Link className="request-link" href={routes.track}>Track enquiry <ArrowRightIcon width={18} height={18} /></Link>
    </main>
  );

  return (
    <main className="request-page">
      <BackLink href={routes.track}>Track enquiry</BackLink>
      <div className="request-top">
        <span>Sample enquiry · {sampleReference}</span>
        <button type="button" onClick={close}><CloseIcon width={16} height={16} /> Close enquiry</button>
      </div>
      <h1>Wedding <em>photography.</em></h1>
      <p className="request-location"><PinIcon width={17} height={17} /> Alibag · {eventDate}</p>
      <div className="request-layout">
        <section aria-labelledby="request-replies">
          <h2 id="request-replies">Creator updates</h2>
          <p role="status" ref={status} tabIndex={-1}>
            {allStopped ? "Request withdrawn." : `Sharing with ${remaining.length} of ${recipients.length} studios · ${remaining.filter(({ message }) => message).length} replies`}
          </p>
          {remaining.some(({ quotes }) => quotes.length > 0) && (
            <Link className="request-link" href={routes.compareQuotes}>Compare quotes <ArrowRightIcon width={16} height={16} /></Link>
          )}
          {recipients.map((recipient) => (
            <Reply key={recipient.slug} recipient={recipient} withdrawn={withdrawn.includes(recipient.slug)}
              onWithdraw={() => ask(recipient)} />
          ))}
        </section>
        <aside>
          <h2>Your brief</h2>
          <p>Full-day coverage of the ceremony and evening reception. We’d like candid photos and a family portrait session.</p>
          <dl>
            <div><dt>Budget</dt><dd>₹35,000–₹45,000</dd></div>
            <div><dt>Mobile</dt><dd>•••••• 0000</dd></div>
          </dl>
          <p>Demo only. Replies and prices are fictional. Changes reset when you leave.</p>
          {!allStopped && (
            <button type="button" className="quote-action" onClick={() => {
              if (!signedIn) open();
              else save.current?.showModal();
            }}>
              {signedIn ? linked ? "Update sample in My Enquiries" : "Save sample to My Enquiries" : "Sign in to save this sample"}
            </button>
          )}
          {linked && <Link className="request-link" href={routes.enquiries}>View My Enquiries <ArrowRightIcon width={16} height={16} /></Link>}
          <div className="request-help">
            <Link href={routes.contact}>Contact support <ArrowRightIcon width={16} height={16} /></Link>
            <Link href={routes.report}>Report a problem <ArrowRightIcon width={16} height={16} /></Link>
          </div>
          {!allStopped && <button className="request-stop" type="button" onClick={() => ask(null)}>Withdraw request</button>}
        </aside>
      </div>
      <dialog className="request-dialog" ref={save} aria-labelledby="save-title">
        <h2 id="save-title">Save this sample enquiry?</h2>
        <p>{sampleReference} · Wedding photography in Alibag</p>
        <p>This preview adds only this request to My Enquiries until you refresh or sign out. Sharing stays the same.</p>
        <button type="button" onClick={() => save.current?.close()}>Cancel</button>
        <button type="button" onClick={() => {
          setLinked({ booking, withdrawn });
          save.current?.close();
        }}>Save sample</button>
      </dialog>
      <dialog className="request-dialog" ref={dialog} aria-labelledby="withdraw-title">
        <h2 id="withdraw-title">{target ? `Stop sharing with ${target.creator.name}?` : "Withdraw this request?"}</h2>
        <p>{target ? "Only this studio" : "All studios"} would lose access to your contact details and be asked to stop contacting you. Previously copied details can’t be recalled.</p>
        <p>Any booking you agreed to stays in place. This change affects the preview only.</p>
        <button type="button" onClick={() => dialog.current?.close()}>Keep sharing</button>
        <button type="button" onClick={confirm}>{target ? "Stop sharing" : "Withdraw request"}</button>
      </dialog>
    </main>
  );
}
