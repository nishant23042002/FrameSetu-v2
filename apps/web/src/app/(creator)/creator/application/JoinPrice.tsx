"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";

const stages = [
  {
    name: "Register", price: "₹0", unit: "to register", title: "Set up your profile",
    detail: "Add your business, services and portfolio. Registration is free and doesn’t start your free month.",
  },
  {
    name: "Review", price: "₹0", unit: "while we check it", title: "Our team looks it over",
    detail: "Your profile needs approval before it goes live. Submission and approval leave your full free month available.",
  },
  {
    name: "Go live", price: "₹0", unit: "for your first month", title: "Your free month starts",
    detail: "First publication starts one free calendar month. Each business gets one trial, even if you add services or pause your listing.",
  },
  {
    name: "Renew", price: "₹999", unit: "a month, plus applicable taxes", title: "Renew when you choose",
    detail: "You see the full total before you pay, and nothing is debited automatically. Skip a month and new enquiries stop until you renew.",
  },
] as const;

/** What a creator pays at each stage, one tap at a time. */
export function JoinPrice() {
  const [at, setAt] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const stage = stages[at]!;

  function move(event: KeyboardEvent) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    const next = step ? (at + step + stages.length) % stages.length
      : event.key === "Home" ? 0 : event.key === "End" ? stages.length - 1 : undefined;
    if (next === undefined) return;
    event.preventDefault();
    setAt(next);
    tabs.current[next]?.focus();
  }

  return (
    <section className="join-price" aria-labelledby="price-title">
      <div className="join-price-heading">
        <h2 id="price-title">One free month, then <strong>₹999/month</strong></h2>
        <p>Per business, plus applicable taxes and any permitted fees. Manual renewal only.</p>
      </div>
      <div className="join-price-card">
        <div className="join-stages" role="tablist" aria-label="What you pay at each stage" style={{ "--at": at } as CSSProperties}>
          {stages.map(({ name }, index) => (
            <button key={name} ref={(el) => { tabs.current[index] = el; }} type="button" role="tab" id={`stage-${index}`}
              aria-selected={index === at} aria-controls="stage-panel" tabIndex={index === at ? 0 : -1}
              data-passed={index <= at} onClick={() => setAt(index)} onKeyDown={move}>
              <span aria-hidden="true" />{name}
            </button>
          ))}
        </div>
        <div className="join-stage" role="tabpanel" id="stage-panel" aria-labelledby={`stage-${at}`}>
          <p key={"price-" + at} className="join-amount"><strong>{stage.price}</strong><span>{stage.unit}</span></p>
          <div key={at}>
            <h3>{stage.title}</h3>
            <p>{stage.detail}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
