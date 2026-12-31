"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { routes } from "../../../../../features/header/content";
import { ArrowRightIcon } from "../../../../../features/header/icons";
import { booking, bookingStatus, studio, type Check, type Response } from "../../booking";
import { money, sampleReference } from "../../sample";
import { useTrackingPreview } from "../../TrackingPreview";
import { BackLink } from "../../../../../features/back-link/BackLink";

const checks: Check[] = ["Correct", "Different", "Prefer not to say"];

function Choices({ legend, name, options, onChange }: {
  legend: string;
  name: string;
  options: string[];
  onChange?: (value: string) => void;
}) {
  return (
    <fieldset>
      <legend>{legend}</legend>
      <div className="booking-options">
        {options.map((option) => (
          <label key={option}>
            <input required type="radio" name={name} value={option} onChange={() => onChange?.(option)} />
            {option}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function AnswerForm({ onSave, correcting }: { onSave: (answer: Response) => void; correcting: boolean }) {
  const [choice, setChoice] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    if (choice === "Yes") {
      onSave({ outcome: "confirmed", date: fields.get("date") as Check, total: fields.get("total") as Check });
    } else if (choice === "No") {
      onSave({ outcome: "disputed", note: String(fields.get("note") ?? "").trim() });
    } else {
      onSave({ outcome: "pending" });
    }
  }

  return (
    <form onSubmit={submit} method="post" autoComplete="off">
      <Choices legend="Did you finalise this booking?" name="booked" options={["Yes", "No", "Not yet"]} onChange={setChoice} />
      {choice === "Yes" && (
        <>
          <Choices legend={`Is ${booking.date} correct?`} name="date" options={checks} />
          <Choices legend={`Is the total of ${money(booking.total)} correct?`} name="total" options={checks} />
          <p>You can confirm the booking even if the date or total differs.</p>
        </>
      )}
      {choice === "No" && (
        <label className="booking-note">What happened? <span>Optional · Private to support</span>
          <textarea name="note" rows={3} maxLength={500} placeholder="Use sample details only" />
        </label>
      )}
      {choice === "Not yet" && <p>Your booking will stay pending. You can answer later from the enquiry.</p>}
      <button className="quote-action" data-press type="submit">
        {correcting ? "Save correction" : choice === "No" ? "Record dispute" : choice === "Not yet" ? "Decide later" : "Save response"}
        <ArrowRightIcon width={18} height={18} />
      </button>
    </form>
  );
}

function Summary({ answer }: { answer: Response }) {
  if (answer.outcome === "pending") return <p>Still pending. Return when you’re ready to answer.</p>;
  if (answer.outcome === "disputed") return (
    <>
      <p>You said you didn’t book this studio. Support would review the dispute privately.</p>
      {answer.note && <p>Private note · {answer.note}</p>}
    </>
  );
  return (
    <dl className="booking-facts">
      <div><dt>Event date</dt><dd>{answer.date === "Prefer not to say" ? "Unconfirmed" : answer.date}</dd></div>
      <div><dt>Total amount</dt><dd>{answer.total === "Prefer not to say" ? "Unconfirmed" : answer.total}</dd></div>
    </dl>
  );
}

export function BookingResponse() {
  const { active, withdrawn, booking: response, setBooking } = useTrackingPreview();
  const [editing, setEditing] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const { answer, cancellation } = response;
  const available = active && !withdrawn.includes(studio.slug);

  function save(answer: Response) {
    setBooking({ ...response, answer, previous: response.answer ? [...response.previous, response.answer] : response.previous });
    setEditing(false);
    title.current?.focus();
  }

  function cancel(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBooking({ ...response, cancellation: { by: String(data.get("by")), reason: String(data.get("reason")).trim() } });
    dialog.current?.close();
    title.current?.focus();
  }

  if (!available) return (
    <main className="request-page">
      <BackLink href={active ? routes.privatePreview : routes.track}>{active ? "Back to enquiry" : "Track enquiry"}</BackLink>
      <h1>Booking <em>unavailable.</em></h1>
    </main>
  );

  return (
    <main className="request-page booking-page">
      <BackLink href={routes.privatePreview}>Back to enquiry</BackLink>
      <header>
        <p>Sample enquiry · {sampleReference}</p>
        <h1 ref={title} tabIndex={-1}>Booking <em>response.</em></h1>
        <p>{studio.creator.name} reported a booking for {studio.service.name.toLowerCase()} in Alibag.</p>
      </header>
      <div className="booking-layout">
        <aside>
          <h2>Reported by the studio</h2>
          <dl className="booking-facts">
            <div><dt>Event date</dt><dd>{booking.date}</dd></div>
            <div><dt>Total</dt><dd>{money(booking.total)}</dd></div>
            <div><dt>Advance reported</dt><dd>{money(booking.advance)}</dd></div>
          </dl>
          <p>Preview only. Your response stays in this session. No money changes hands.</p>
        </aside>
        <section className="booking-answer">
          {!answer || editing ? (
            <>
              <AnswerForm onSave={save} correcting={!!answer && answer.outcome !== "pending"} />
              {editing && <button type="button" onClick={() => setEditing(false)}>Keep previous response</button>}
            </>
          ) : (
            <>
              <h2 role="status">{bookingStatus(response)}</h2>
              {cancellation && <p>{cancellation.by}. The original response stays in your history.</p>}
              {cancellation?.reason && <p>Reason · {cancellation.reason}</p>}
              <Summary answer={answer} />
              <Link className="quote-action" href={routes.privatePreview}>Back to enquiry <ArrowRightIcon width={18} height={18} /></Link>
              {!cancellation && (
                <div className="booking-tools">
                  <button type="button" onClick={() => setEditing(true)}>{answer.outcome === "pending" ? "Answer now" : "Correct my response"}</button>
                  {answer.outcome === "confirmed" && <button type="button" onClick={() => dialog.current?.showModal()}>Report a cancellation</button>}
                </div>
              )}
              {response.previous.length > 0 && (
                <details>
                  <summary>Earlier responses</summary>
                  {response.previous.map((item, index) => (
                    <div key={index}><strong>{bookingStatus({ answer: item, previous: [] })}</strong><Summary answer={item} /></div>
                  ))}
                </details>
              )}
            </>
          )}
          <Link className="request-link" href={routes.contact}>Contact support <ArrowRightIcon width={16} height={16} /></Link>
        </section>
      </div>
      <dialog className="request-dialog" ref={dialog} aria-labelledby="cancel-title">
        <h2 id="cancel-title">Report a cancellation</h2>
        <p>This records a cancellation in the preview. Refunds and settlement are handled separately.</p>
        <form onSubmit={cancel} method="post">
          <label>Who cancelled?
            <select name="by">
              <option>I cancelled</option><option>The studio cancelled</option><option>We agreed together</option>
            </select>
          </label>
          <label className="booking-note">Reason <span>Optional</span><textarea name="reason" rows={2} maxLength={500} /></label>
          <button type="button" onClick={() => dialog.current?.close()}>Keep booking</button>
          <button type="submit" data-press>Record cancellation</button>
        </form>
      </dialog>
    </main>
  );
}
