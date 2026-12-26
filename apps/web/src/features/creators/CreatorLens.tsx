"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { ArrowLeftIcon, ArrowRightIcon } from "../header/icons";
import { creators, describe, featured, isSample, priceRange } from "./creators";
import { LensBarrel, LensHint, LensIris } from "./LensParts";
import { calm, LensPrice } from "./LensPrice";
import { PortfolioViewer } from "./PortfolioViewer";
import { QuotePreview } from "./QuotePreview";
import { ready } from "./ready";
import "./creators.css";

const count = featured.length;
const list = new Intl.ListFormat("en-IN");

/** The blades are fully shut this long after a change, so the photograph swaps unseen. Matches lens-blade in the CSS. */
const shut = 440;

/** How a photograph slides across to the next creator, or back when it is let go too early. */
const slide = { duration: 520, easing: "cubic-bezier(0.22, 1, 0.36, 1)" };

/** Degrees between two stops: a creator's three services are engraved on the ring twice. */
const stopAngle = 60;

const wrap = (value: number, size: number) => ((value % size) + size) % size;
const serviceAt = (stop: number) => wrap(stop, 3) as 0 | 1 | 2;

type Turn = {
  /** Where the pointer went down, and the angle that was at. */
  x: number;
  y: number;
  from: number;
  angle: number;
  moved: number;
  turning: boolean;
  /** A finger's gesture belongs to the ring, so the page must not scroll with it. */
  held: boolean;
};

export function CreatorLens() {
  const [who, setWho] = useState(0);
  // Counts on past six, so the ring always takes the short way round.
  const [stop, setStop] = useState(0);
  const [dragged, setDragged] = useState<number | null>(null);
  // What is behind the glass. It trails the choice until the blades have shut.
  const [shown, setShown] = useState<0 | 1 | 2>(0);
  const [changes, setChanges] = useState(0);
  // How far a finger has pulled the photograph sideways, and the creator who has just slid away.
  const [pulled, setPulled] = useState<number | null>(null);
  const [left, setLeft] = useState<{ who: number; service: 0 | 1 | 2; direction: number } | null>(null);
  const [seen, setSeen] = useState(false);
  const [tried, setTried] = useState({ photo: false, creator: false });

  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const latest = useRef(0);
  const lens = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const turn = useRef<Turn | null>(null);
  const press = useRef<{ x: number; y: number; pulling: boolean } | null>(null);
  const portfolio = useRef<HTMLDialogElement>(null);
  const quote = useRef<HTMLDialogElement>(null);

  useEffect(() => () => {
    latest.current += 1;
    clearTimeout(timer.current);
  }, []);

  useEffect(() => {
    const element = lens.current!;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      setSeen(true);
      observer.disconnect();
    }, { threshold: 0.6 });
    observer.observe(element);

    // Along the ring turns it, across the ring scrolls the page. The first movement decides, and it has to be
    // decided here: once the browser starts to scroll, it cannot be stopped.
    function keepPageStill(event: TouchEvent) {
      const ring = turn.current;
      const finger = event.touches[0];
      if (!ring || !finger || event.touches.length > 1) return;
      if (!ring.held) {
        const x = finger.clientX - ring.x;
        const y = finger.clientY - ring.y;
        const from = (ring.from * Math.PI) / 180;
        const across = Math.abs(x * Math.cos(from) + y * Math.sin(from));
        const along = Math.abs(y * Math.cos(from) - x * Math.sin(from));
        if (across > along * 1.5) {
          turn.current = null;
          return;
        }
        ring.held = true;
      }
      if (event.cancelable) event.preventDefault();
    }
    element.addEventListener("touchmove", keepPageStill, { passive: false });
    return () => {
      observer.disconnect();
      element.removeEventListener("touchmove", keepPageStill);
    };
  }, []);

  const creator = featured[who]!;
  const at = serviceAt(stop);
  const service = creator.services[at];
  const hint = !tried.photo ? "photo" : !tried.creator && count > 1 ? "creator" : null;

  // The creators either side wait next to the glass, so there is always a photograph to pull into view.
  // With only two creators, the other one waits on whichever side is needed.
  const places = new Map<number, number>();
  if (count > 1) {
    const before = left?.direction === 1 ? left.who : wrap(who - 1, count);
    const after = left?.direction === -1 ? left.who : wrap(who + 1, count);
    places.set(before, -1);
    if (before !== after) places.set(after, 1);
    else places.set(after, pulled ? -Math.sign(pulled) : left ? -left.direction : 1);
  }
  places.set(who, 0);
  const panels = [...places].sort(([a], [b]) => a - b).map(([index, place]) => {
    const [first, ...others] = featured[index]!.services.map(({ photo }) => photo);
    const service = index === who ? shown : index === left?.who ? left.service : 0;
    // The current creator's other photographs load quietly, ready for the ring.
    return { index, place, service, photos: index === who || index === left?.who ? [first!, ...others] : [first!] };
  });

  /** Turns the ring to one of this creator's services. The blades close, the photograph changes, they open. */
  async function settle(nextStop: number) {
    setStop(nextStop);
    const next = serviceAt(nextStop);
    if (next === at) return;
    setTried(({ creator: met }) => ({ photo: true, creator: met }));
    clearTimeout(timer.current);
    const change = ++latest.current;
    // The blades only close once there is something to open on, so a slow connection never shows a blank.
    await ready(creator.services[next].photo.src);
    if (change !== latest.current) return;
    if (calm()) return setShown(next);
    setChanges(change);
    timer.current = setTimeout(() => setShown(next), shut);
  }

  /** Slides to another creator's first photograph, from wherever a finger left it, and spins the ring half a turn. */
  function meet(next: number, direction: number, from = 0) {
    const cap = strip.current?.children[next];
    if (strip.current && cap instanceof HTMLElement) {
      strip.current.scrollTo({
        left: cap.offsetLeft - (strip.current.clientWidth - cap.offsetWidth) / 2,
        behavior: calm() ? "instant" : "smooth",
      });
    }
    clearTimeout(timer.current);
    latest.current += 1;
    const half = stop + 3 * direction;
    setStop(half - serviceAt(half));
    setLeft({ who, service: shown, direction });
    setWho(next);
    setShown(0);
    // Meeting a new creator shows that you know your way around.
    setTried({ photo: true, creator: true });
    glide(from + direction * (track.current?.clientWidth ?? 0));
  }

  function glide(from: number) {
    track.current?.getAnimations().forEach((animation) => animation.cancel());
    if (!calm()) track.current?.animate([{ transform: `translateX(${from}px)` }, { transform: "none" }], slide);
  }

  function step(direction: number, from?: number) {
    meet(wrap(who + direction, count), direction, from);
  }

  /** Where the pointer is from the middle of the lens: the angle in degrees, the distance in lens widths. */
  function polar(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - box.left - box.width / 2;
    const y = event.clientY - box.top - box.height / 2;
    return { angle: (Math.atan2(y, x) * 180) / Math.PI, distance: Math.hypot(x, y) / box.width };
  }

  function down(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    const { angle, distance } = polar(event);
    // The photograph swipes between creators; the ring around it turns between services.
    if (distance < 0.375) press.current = { x: event.clientX, y: event.clientY, pulling: false };
    else if (distance <= 0.5) {
      turn.current = { x: event.clientX, y: event.clientY, from: angle, angle, moved: 0, turning: false, held: false };
    }
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const ring = turn.current;
    const start = press.current;
    if (!(ring || start) || !event.isPrimary) return;
    // The button may have been let go outside the lens.
    if (event.buttons === 0) return release();
    if (start) {
      const x = event.clientX - start.x;
      if (!start.pulling) {
        if (count < 2 || Math.abs(x) < 6 || Math.abs(x) < Math.abs(event.clientY - start.y)) return;
        start.pulling = true;
        setLeft(null);
        track.current?.getAnimations().forEach((animation) => animation.cancel());
        event.currentTarget.setPointerCapture(event.pointerId);
      }
      const width = track.current!.clientWidth;
      return setPulled(Math.max(-width, Math.min(width, x)));
    }
    if (!ring) return;
    const { angle } = polar(event);
    ring.moved += wrap(angle - ring.angle + 180, 360) - 180;
    ring.angle = angle;
    if (!ring.turning) {
      if (Math.abs(ring.moved) < 3) return;
      ring.turning = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    setDragged(ring.moved);
  }

  function up(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary) return;
    const start = press.current;
    const ring = turn.current;
    release();
    if (start?.pulling) {
      const x = pulled ?? 0;
      if (Math.abs(x) > 36) step(x < 0 ? 1 : -1, x);
      else glide(x);
    } else if (ring?.turning) {
      // Even a short turn moves on one stop, unless the ring was brought back to where it started.
      if (Math.abs(ring.moved) < 3) return;
      settle(stop - Math.sign(ring.moved) * Math.max(1, Math.round(Math.abs(ring.moved) / stopAngle)));
    } else if (ring) {
      // A tap brings that engraving up to the mark. On the one already there, it moves to the next.
      const fromMark = wrap(ring.angle + 90 + 180, 360) - 180;
      const onCurrent = Math.abs(fromMark) < 22;
      settle(stop + (onCurrent ? 1 : Math.sign(fromMark) * Math.max(1, Math.round(Math.abs(fromMark) / stopAngle))));
    }
  }

  function release() {
    press.current = null;
    turn.current = null;
    setDragged(null);
    setPulled(null);
  }

  // The same for everyone: when it followed the photograph or the creator, the whole section seemed to flash.
  const stage = <Image src="/media/creators/lens-stage.webp" alt="" fill unoptimized />;

  return (
    <section className="creator-lens" id="creators" aria-labelledby="creators-title">
      <div className="lens-heading">
        <h2 id="creators-title">Meet your <em>creators</em></h2>
      </div>
      <div className="lens-stage">
        <div className="lens-backdrop" aria-hidden="true">{stage}</div>
        <div className="lens-layout">
          <div
            className="lens"
            ref={lens}
            data-dragging={dragged !== null}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={() => {
              if (pulled) glide(pulled);
              release();
            }}
          >
            <div className="lens-glass">
              <div className="lens-track" ref={track} style={{ transform: pulled ? `translateX(${pulled}px)` : undefined }}>
                {panels.map(({ index, place, service: showing, photos }) => (
                  <div key={index} aria-hidden={index !== who} style={{ left: `${place * 100}%` }}>
                    {photos.map((photo, number) => (
                      <Image
                        key={photo.src}
                        src={photo.src}
                        alt={index === who && number === showing ? describe(featured[index]!, photo) : ""}
                        fill
                        unoptimized
                        loading="lazy"
                        decoding="sync"
                        draggable={false}
                        data-shown={number === showing}
                        style={{ objectPosition: photo.position }}
                      />
                    ))}
                  </div>
                ))}
              </div>
              {/* A new key replays the blades closing and opening. */}
              {changes > 0 && <LensIris key={changes} />}
            </div>
            <LensBarrel
              angle={-stopAngle * stop + (dragged ?? 0)}
              stop={wrap(stop, 6)}
              labels={creator.services.map((item) => `${item.short}  ${priceRange(item)}`)}
              nudge={seen && hint === "photo" && dragged === null}
            />
            {seen && hint && <LensHint key={hint} hint={hint} />}
          </div>
          {/* On phones the stage rises over the foot of the lens, so the lens melts into it. */}
          <div className="lens-backdrop lens-veil" aria-hidden="true">{stage}</div>
          <div className="lens-creator">
            <h3 style={{ "--letters": creator.name.length } as CSSProperties}>{creator.name}</h3>
            <p>{creator.craft} in {creator.base}{isSample(creator) && <>{" "}<span className="creator-sample">Sample</span></>}</p>
            <p className="lens-covers">Also covers {list.format(creator.covers)}</p>
          </div>
          <div className="lens-offer">
            <div
              className="lens-services"
              role="group"
              aria-label={`${creator.name}’s services`}
              data-dragging={dragged !== null}
              // The marker follows the ring while it is being turned.
              style={{ "--at": Math.max(0, Math.min(2, at - (dragged ?? 0) / stopAngle)) } as CSSProperties}
            >
              {creator.services.map((item, index) => (
                <button
                  // By place, so the marker stays put when the creator changes instead of blinking.
                  key={index}
                  type="button"
                  aria-pressed={index === at}
                  aria-label={item.name}
                  onClick={() => settle(stop + [0, 1, -1][wrap(index - at, 3)]!)}
                >
                  {item.short}
                </button>
              ))}
            </div>
            <p className="sr-only" role="status">
              {creator.name}, {service.name}, {priceRange(service)} {service.unit}, estimated
            </p>
            <div className="lens-price" aria-hidden="true">
              <p>Estimated price, {service.unit}</p>
              <LensPrice price={service.price} />
            </div>
            <div className="lens-actions">
              <button type="button" aria-haspopup="dialog" onClick={() => portfolio.current?.showModal()}>View portfolio</button>
              <button type="button" aria-haspopup="dialog" onClick={() => quote.current?.showModal()}>Get a quote</button>
            </div>
          </div>
          <div className="lens-picker">
            <div className="lens-choose">
              <h4 id="lens-choose">Choose your creator</h4>
              <p>
                <span>{who + 1} of {count}</span>
                {count > 1 && <> Next, {featured[wrap(who + 1, count)]!.name}</>}
              </p>
            </div>
            <button type="button" className="lens-step" aria-label="Previous creator" onClick={() => step(-1)}><ArrowLeftIcon /></button>
            <div className="lens-strip" ref={strip} role="group" aria-labelledby="lens-choose">
              {featured.map(({ name, services: [{ photo }] }, index) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={index === who}
                  aria-label={name}
                  title={name}
                  onClick={() => { if (index !== who) meet(index, index > who ? 1 : -1); }}
                >
                  <Image src={photo.src} alt="" width={photo.width} height={photo.height} unoptimized style={{ objectPosition: photo.position }} />
                </button>
              ))}
            </div>
            <button type="button" className="lens-step" aria-label="Next creator" onClick={() => step(1)}><ArrowRightIcon /></button>
            <Link className="lens-all" href="/creators">See all {creators.length}<ArrowRightIcon width={16} height={16} /></Link>
          </div>
        </div>
      </div>
      <p className="lens-note">Sample details. Prices are estimates, enquiries are free.</p>
      <PortfolioViewer key={creator.name} ref={portfolio} creator={creator} first={at} />
      <QuotePreview ref={quote} creator={creator} service={service} />
    </section>
  );
}
