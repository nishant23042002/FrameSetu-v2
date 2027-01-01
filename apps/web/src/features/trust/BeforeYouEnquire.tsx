"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type SVGProps } from "react";
import { categoryServices } from "../categories/services";
import { priceRange } from "../creators/creators";
import { routes } from "../header/content";
import {
  ArrowUpRightIcon, BrushIcon, CameraIcon, CheckCircleIcon, CheckIcon, CloseIcon, FeatherIcon, FilmIcon, MailIcon,
  PhoneIcon, ShieldCheckIcon, UserIcon,
} from "../header/icons";
import "./trust.css";

const topics = [
  { id: "account", title: "No account needed", Icon: UserIcon },
  { id: "prices", title: "Prices are estimates", Icon: PriceIcon },
  { id: "verified", title: "What Verified means", Icon: ShieldCheckIcon },
  { id: "reviews", title: "Reviews follow real work", Icon: CheckCircleIcon },
] as const;

// The example estimate is a real listed range, so it never drifts from what the directory shows.
const example = categoryServices("Photographer").find(({ name }) => name === "Wedding Photography");

function PriceIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M5 5h14M5 9h14M9 5a4 4 0 0 1 0 8H6l9 7" />
    </svg>
  );
}

// The order a panel's pieces arrive in.
const nth = (n: number) => ({ "--n": n }) as CSSProperties;

function Account() {
  return (
    <>
      <p className="trust-lead">You can contact creators directly if they share a number.</p>
      <div className="trust-body">
        <p className="trust-note">When enquiries open</p>
        <ol className="trust-cards trust-flow">
          <li className="trust-card trust-rise" style={nth(0)}>
            <span className="trust-chip"><PhoneIcon /></span>
            Verify your mobile number
          </li>
          <li className="trust-card trust-rise" style={nth(1)}>
            <span className="trust-chip"><MailIcon /></span>
            Send one tracked request
          </li>
          <li className="trust-card trust-rise" style={nth(2)}>
            <span className="trust-chip trust-crafts"><CameraIcon /><FilmIcon /><BrushIcon /></span>
            It reaches up to three creators
          </li>
        </ol>
      </div>
    </>
  );
}

function Prices() {
  return (
    <>
      <p className="trust-lead">A listed price is a guide, not a quote.</p>
      <div className="trust-body trust-estimate">
        {example && (
          <p className="trust-price trust-rise" style={nth(0)}>
            <span>{example.name}</span>
            <strong>{priceRange(example)}</strong>
            <span>Example range, {example.unit}, estimated</span>
          </p>
        )}
        <div className="trust-tile trust-rise" style={nth(1)}>
          <p className="trust-note">Confirm before you agree</p>
          <ul className="trust-list">
            <li><CheckIcon />One event, a day or a single look?</li>
            <li><CheckIcon />What’s included, and travel costs</li>
            <li><CheckIcon />A private quote for your date</li>
          </ul>
        </div>
      </div>
    </>
  );
}

function Verified({ fresh }: { fresh: string }) {
  return (
    <>
      <p className="trust-lead">The badge is a check, not a promise.</p>
      <div className="trust-body trust-checks">
        <div className="trust-tile trust-rise" style={nth(0)}>
          <p className="trust-note">FrameSetu checked</p>
          <ul className="trust-list">
            {["Business identity", "Contact details", "Evidence of work"].map((item) => (
              <li key={item}><CheckIcon />{item}</li>
            ))}
          </ul>
        </div>
        <div className="trust-tile trust-rise" style={nth(1)}>
          <p className="trust-note">It doesn’t guarantee</p>
          <ul className="trust-list trust-not">
            {["Quality", "Availability", "A booking"].map((item) => (
              <li key={item}><CloseIcon />{item}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="trust-foot">
        <p className="trust-note">Sample profiles are unverified.</p>
        {/* Closed again whenever the topic changes, so the panel returns to its usual height. */}
        <details className="trust-verification" key={fresh}>
          <summary>How verification works</summary>
          <p>Reviewers check who owns the work and whether the creator has permission to show it. A founder’s profile needs two independent approvals, with the founder excluded from both decisions.</p>
          <Link href={routes.trust}>Read the trust guide <ArrowUpRightIcon width={16} height={16} /></Link>
        </details>
      </div>
    </>
  );
}

const reviewSteps = [
  ["You confirm the booking", CheckIcon],
  ["You confirm the work is done", CameraIcon],
  ["You leave your review", FeatherIcon],
  ["FrameSetu moderates it, then publishes", ShieldCheckIcon],
] as const;

function Reviews() {
  return (
    <>
      <p className="trust-lead">Only work that was booked and done can be reviewed, once per booking.</p>
      <ol className="trust-body trust-cards trust-steps">
        {reviewSteps.map(([step, Icon], index) => (
          <li key={step} className="trust-card trust-rise" style={nth(index)}>
            <span className="trust-chip"><Icon /></span>
            {step}
          </li>
        ))}
      </ol>
    </>
  );
}

export function BeforeYouEnquire() {
  const [at, setAt] = useState(0);
  const touch = useRef<{ x: number; y: number } | null>(null);

  // Arrow keys move between the topics, as they do in any set of tabs.
  function step(event: KeyboardEvent<HTMLDivElement>) {
    const last = topics.length - 1;
    const next = { ArrowRight: at + 1, ArrowDown: at + 1, ArrowLeft: at - 1, ArrowUp: at - 1, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const to = (next + topics.length) % topics.length;
    setAt(to);
    event.currentTarget.querySelectorAll("button")[to]?.focus();
  }

  // A sideways swipe over an answer moves to the next one. Up and down still scrolls the page.
  function swiped(event: PointerEvent) {
    const from = touch.current;
    touch.current = null;
    if (!from) return;
    const across = event.clientX - from.x;
    if (Math.abs(across) < 48 || Math.abs(across) < Math.abs(event.clientY - from.y) * 1.5) return;
    setAt((now) => Math.min(Math.max(now + (across < 0 ? 1 : -1), 0), topics.length - 1));
  }

  // The soft light on the board follows a mouse.
  function light(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;
    const board = event.currentTarget;
    const box = board.getBoundingClientRect();
    board.style.setProperty("--mx", `${event.clientX - box.left}px`);
    board.style.setProperty("--my", `${event.clientY - box.top}px`);
  }

  return (
    <section id="trust" className="trust" aria-labelledby="trust-title">
      <div className="trust-board" data-topic={topics[at]?.id} onPointerMove={light}>
        <div className="trust-media">
          <Image src="/media/trust/camera-review.webp" alt="A photographer checking a couple’s portrait on the camera screen" fill unoptimized />
          <span className="trust-frame" aria-hidden="true" />
          <div className="trust-heading">
            <h2 id="trust-title">Before you <em>enquire</em></h2>
            <p>Four things to know before you send a request.</p>
          </div>
          <a className="trust-credit" href="https://www.pexels.com/photo/photographer-reviewing-couple-s-portrait-on-camera-32054998/"
            target="_blank" rel="noopener noreferrer">
            <span>Photo by Caio Mantovani <ArrowUpRightIcon width={13} height={13} /></span>
          </a>
        </div>

        <div className="trust-explore">
          <div className="trust-tabs" role="tablist" aria-label="Good to know" onKeyDown={step}
            style={{ "--i": at, "--x": at % 2, "--y": Math.floor(at / 2) } as CSSProperties}>
            <span className="trust-pill" aria-hidden="true" />
            {topics.map(({ id, title, Icon }, index) => (
              <button key={id} type="button" role="tab" id={`trust-tab-${id}`} aria-controls={`trust-panel-${id}`}
                aria-selected={index === at} tabIndex={index === at ? 0 : -1} onClick={() => setAt(index)}>
                <Icon width={22} height={22} />
                {title}
              </button>
            ))}
          </div>

          {/* Every answer sits in the same space, so changing topic never moves the page. */}
          <div className="trust-stage" onPointerUp={swiped} onPointerCancel={() => { touch.current = null; }}
            onPointerDown={(event) => {
              touch.current = event.pointerType === "touch" ? { x: event.clientX, y: event.clientY } : null;
            }}>
            {topics.map(({ id, Icon }, index) => (
              <div key={id} role="tabpanel" id={`trust-panel-${id}`} aria-labelledby={`trust-tab-${id}`}
                data-on={index === at ? "" : undefined} inert={index !== at}>
                <Icon className="trust-mark" />
                {id === "account" ? <Account /> : id === "prices" ? <Prices />
                  : id === "verified" ? <Verified fresh={String(index === at)} /> : <Reviews />}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
