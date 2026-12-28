"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { useCustomer, type LinkedPreview } from "../../../../features/customer/CustomerAccess";
import { routes } from "../../../../features/header/content";
import { ArrowRightIcon, ChevronDownIcon, PinIcon } from "../../../../features/header/icons";
import { bookingStatus, completionStatus, studio } from "../../../(guest)/track/booking";
import { eventDate, money, recipients, sampleReference } from "../../../(guest)/track/sample";
import { BackLink } from "../../../../features/back-link/BackLink";

const filters = ["All", "Open", "Booked", "Closed"] as const;
type Filter = (typeof filters)[number];

function categories({ booking, withdrawn }: LinkedPreview): Filter[] {
  const active = recipients.filter(({ slug }) => !withdrawn.includes(slug));
  const booked = booking.answer?.outcome === "confirmed" && !booking.cancellation && booking.completion !== "completed";
  const open = active.some((item) => item !== studio || (!booked && !booking.cancellation && booking.completion !== "completed"));
  if (booked && open) return ["Booked", "Open"];
  if (booked) return ["Booked"];
  return open ? ["Open"] : ["Closed"];
}

function Sample({ linked, remove }: { linked: LinkedPreview; remove: () => void }) {
  const { booking, withdrawn } = linked;
  const studios = recipients.filter(({ slug }) => !withdrawn.includes(slug));
  const { photo } = studio.service;
  const status = categories(linked)[0];

  return (
    <article className="enquiries-card">
      <div className="enquiries-photo">
        <Image src={photo.src} alt="" fill unoptimized style={{ objectPosition: photo.position }} />
      </div>
      <div className="enquiries-body">
        <div className="enquiries-meta">
          <span>Sample · {sampleReference}</span><strong>{status}</strong>
        </div>
        <h2>Wedding photography</h2>
        <p><PinIcon width={16} height={16} /> Alibag · {eventDate}</p>
        <p>{studios.map(({ creator }) => creator.name).join(" · ")}</p>
        {status === "Open" && studios.includes(studio) && !booking.cancellation && booking.completion !== "completed" && <p className="enquiries-action">
          {booking.answer?.outcome === "disputed" ? "Booking disputed" : "Booking response needed"}
        </p>}
        {status === "Booked" && <p className="enquiries-action">{completionStatus(booking)}</p>}
        {studios.some(({ message, quotes }) => message && !quotes.length) && <p className="enquiries-action">Blue Jetty Pictures asked a question</p>}
        {status === "Closed" && <p className="enquiries-action">{booking.cancellation ? bookingStatus(booking) : completionStatus(booking)}</p>}
        <details>
          <summary>Replies and history <ChevronDownIcon width={16} height={16} /></summary>
          {studios.map(({ creator, message, quotes }) => (
            <div key={creator.slug}>
              <h3>{creator.name}</h3>
              <p>{message}</p>
              {quotes.map(({ id, date, total }) => <p key={id}>{date} · {money(total)}</p>)}
            </div>
          ))}
          {booking.answer && <p>{bookingStatus(booking)}</p>}
          {booking.completion && <p>{completionStatus(booking)}</p>}
        </details>
        <div className="enquiries-actions">
          <Link href={routes.track}>Track enquiry <ArrowRightIcon width={16} height={16} /></Link>
          <button type="button" onClick={remove}>Remove from My Enquiries</button>
        </div>
      </div>
    </article>
  );
}

export function MyEnquiries({ unavailable }: { unavailable: boolean }) {
  const { linked, setLinked } = useCustomer();
  const [filter, setFilter] = useState<Filter>("All");
  const dialog = useRef<HTMLDialogElement>(null);
  const visible = linked && (filter === "All" || categories(linked).includes(filter));

  return (
    <main className="enquiries-page">
      <BackLink href={routes.home}>Home</BackLink>
      <header>
        <h1>My <em>enquiries.</em></h1>
        <p>Only requests you choose to link appear here. Sample enquiries reset when you refresh or sign out.</p>
      </header>
      {unavailable ? (
        <section className="enquiries-empty">
          <h2>Couldn’t load your enquiries</h2>
          <button type="button" onClick={() => window.location.reload()}>Try again</button>
        </section>
      ) : (
        <>
          <div className="enquiries-bar">
            <div role="group" aria-label="Filter enquiries">
              {filters.map((name) => (
                <button type="button" key={name} aria-pressed={filter === name} onClick={() => setFilter(name)}>{name}</button>
              ))}
            </div>
            <Link href={routes.track}>Add a guest enquiry <ArrowRightIcon width={16} height={16} /></Link>
          </div>
          {visible ? <Sample linked={linked} remove={() => dialog.current?.showModal()} /> : (
            <section className="enquiries-empty">
              <h2>{linked ? `No ${filter.toLowerCase()} enquiries` : "No linked enquiries yet"}</h2>
              {linked ? <button type="button" onClick={() => setFilter("All")}>Show all</button> : (
                <>
                  <p>Try the tracking demo, open the sample enquiry and choose Save sample to My Enquiries.</p>
                  <Link href={routes.creators}>Browse creators <ArrowRightIcon width={16} height={16} /></Link>
                </>
              )}
            </section>
          )}
          <dialog ref={dialog} aria-labelledby="remove-title">
            <h2 id="remove-title">Remove this enquiry?</h2>
            <p>This removes the sample from your list. It leaves the booking and sharing choices intact.</p>
            <button type="button" onClick={() => dialog.current?.close()}>Keep enquiry</button>
            <button type="button" onClick={() => { dialog.current?.close(); setLinked(undefined); setFilter("All"); }}>Remove enquiry</button>
          </dialog>
        </>
      )}
    </main>
  );
}
