"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { routes } from "../../../../../features/header/content";
import { ArrowRightIcon } from "../../../../../features/header/icons";
import { booking, canReview, completionStatus, studio, type Booking } from "../../booking";
import { sampleReference } from "../../sample";
import { useTrackingPreview } from "../../TrackingPreview";
import { BackLink } from "../../../../../features/back-link/BackLink";

type Review = Exclude<Booking["review"], "withdrawn" | undefined>;
const anonymous = "A customer in Alibag";
const ratings = [1, 2, 3, 4, 5];

function ReviewForm({ initial, save }: { initial?: Review; save: (review: Review) => void }) {
  const [rating, setRating] = useState(initial?.rating ?? 0);
  const [text, setText] = useState(initial?.text ?? "");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    save({ rating, text: text.trim(), name: String(fields.get("display")).trim() || anonymous });
  }

  return (
    <form onSubmit={submit} method="post" autoComplete="off">
      <h2>{initial ? "Edit your review" : "Your review"}</h2>
      <p>Share your experience of the work. Leave out contact details, addresses and prices.</p>
      <fieldset className="review-rating">
        <legend>Rating</legend>
        <div>
          {ratings.map((value) => (
            <label key={value} data-filled={value <= rating}>
              <input type="radio" name="rating" required value={value} checked={rating === value}
                aria-label={`${value} out of 5`} onChange={() => setRating(value)} />
              <span aria-hidden="true">★</span>
            </label>
          ))}
        </div>
        <p>{rating ? `${rating} out of 5` : "1 = Poor · 5 = Excellent"}</p>
      </fieldset>
      <label className="review-field">Your experience <small>Optional · {text.length}/1,000</small>
        <textarea rows={4} maxLength={1000} value={text} onChange={(event) => setText(event.target.value)}
          placeholder="How did the shoot and delivery go?" />
      </label>
      <label className="review-field">Public name <small>Optional</small>
        <input name="display" maxLength={60} defaultValue={initial?.name === anonymous ? "" : initial?.name} placeholder={anonymous} />
      </label>
      <label className="review-consent">
        <input type="checkbox" required />
        <span>I agree to publish my rating, review and display name on {studio.creator.name}’s profile after moderation.</span>
      </label>
      <button className="quote-action" data-press type="submit">{initial ? "Submit revision" : "Submit review"} <ArrowRightIcon width={18} height={18} /></button>
    </form>
  );
}

export function Completion() {
  const { active, withdrawn, booking: record, setBooking } = useTrackingPreview();
  const [editing, setEditing] = useState(false);
  const [choice, setChoice] = useState<Booking["completion"]>();
  const heading = useRef<HTMLHeadingElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const { completion, review } = record;
  const eligible = active && !withdrawn.includes(studio.slug) && canReview(record);

  function update(change: Partial<Booking>) {
    setBooking({ ...record, ...change });
    setEditing(false);
    heading.current?.focus();
  }

  if (!eligible) return (
    <main className="request-page">
      <BackLink href={active ? routes.privatePreview : routes.track}>{active ? "Back to enquiry" : "Track enquiry"}</BackLink>
      <h1>Review <em>unavailable.</em></h1>
      <p>{active ? "Reviews require a confirmed booking and completed work." : "Open your enquiry through tracking first."}</p>
    </main>
  );

  return (
    <main className="request-page completion-page">
      <BackLink href={routes.privatePreview}>Back to enquiry</BackLink>
      <header>
        <p>Sample enquiry · {sampleReference}</p>
        <h1 tabIndex={-1} ref={heading}>Completion & <em>review.</em></h1>
        <p>{studio.creator.name} · {studio.service.name} · Alibag · {booking.date}</p>
      </header>
      <div className="completion-layout">
        <aside>
          <h2>{completionStatus(record)}</h2>
          <p>Preview only. Your answers stay here until you leave or refresh. Nothing is published.</p>
          <p>One review per completed booking. A moderator checks authenticity, relevance and privacy, regardless of the rating.</p>
          <Link className="request-link" href={routes.contact}>Contact support <ArrowRightIcon width={16} height={16} /></Link>
        </aside>
        <section className="completion-panel">
          {completion !== "completed" ? (
            <form onSubmit={(event) => { event.preventDefault(); if (choice) update({ completion: choice }); }}>
              <fieldset>
                <legend>Was the work completed?</legend>
                <p>Check that you received the work you agreed on with the studio.</p>
                {(["completed", "disputed", "pending"] as const).map((value) => (
                  <label key={value} className="completion-option">
                    <input type="radio" required name="completion" value={value} checked={choice === value}
                      onChange={() => setChoice(value)} />
                    {value === "completed" ? "Yes, completed" : value === "disputed" ? "No, there’s a problem" : "Not yet"}
                  </label>
                ))}
              </fieldset>
              {choice === "disputed" && <p>Support can help resolve the issue. Reviews stay closed while completion is disputed.</p>}
              {choice === "pending" && <p>You can return to this enquiry once the work is ready.</p>}
              <button className="quote-action" data-press type="submit">
                {choice === "completed" ? "Confirm completion" : choice === "disputed" ? "Record problem" : "Save response"}
              </button>
            </form>
          ) : review === "withdrawn" ? (
            <><h2>Review withdrawn</h2><p>The review is hidden and won’t count towards the studio’s rating.</p></>
          ) : editing ? (
            <>
              <ReviewForm initial={review} save={(next) => update({ review: next })} />
              <button type="button" onClick={() => setEditing(false)}>Cancel</button>
            </>
          ) : review ? (
            <>
              <h2>Awaiting moderation</h2>
              <p>Your review would appear after approval. Edits require another check.</p>
              <div className="review-preview">
                <strong>{review.name}</strong>
                <p className="review-stars" aria-label={`${review.rating} out of 5`}>{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</p>
                {review.text && <p>{review.text}</p>}
              </div>
              <div className="review-actions">
                <button type="button" onClick={() => setEditing(true)}>Edit review</button>
                <button type="button" onClick={() => dialog.current?.showModal()}>Withdraw review</button>
              </div>
            </>
          ) : (
            <>
              <h2>Work confirmed</h2>
              <p>Leaving a review is optional. You can come back to this enquiry later.</p>
              <button className="quote-action" type="button" onClick={() => setEditing(true)}>Write a review</button>
            </>
          )}
          <Link className="request-link" href={routes.privatePreview}>Return to enquiry <ArrowRightIcon width={16} height={16} /></Link>
        </section>
      </div>
      <dialog className="request-dialog" ref={dialog} aria-labelledby="withdraw-review">
        <h2 id="withdraw-review">Withdraw your review?</h2>
        <p>This removes the review from the preview. Your completion confirmation stays on the enquiry.</p>
        <button type="button" onClick={() => dialog.current?.close()}>Keep review</button>
        <button type="button" onClick={() => { dialog.current?.close(); update({ review: "withdrawn" }); }}>Withdraw review</button>
      </dialog>
    </main>
  );
}
