"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { routes } from "../header/content";
import { ArrowRightIcon, CloseIcon } from "../header/icons";
import { isSample, priceRange, type Creator, type Service } from "../creators/creators";
import { towns, servicePlaces } from "../creators/directory";
import { distinctPlaces, eventPinPattern, placeKey } from "@framesetu/contracts/locations";
import { pilot } from "../../showcase";
import type { Preview } from "./Confirmation";
import { EnquirySlip } from "./EnquirySlip";
import { EnquiryTrack } from "./EnquiryTrack";
import "./enquiry.css";
import { BackLink } from "../back-link/BackLink";

export type EnquiryProps = { recipients: Creator[]; unavailable?: boolean; initialService?: string; initialTown?: string; initialPackage?: boolean };

/** One answer on the review page, under the creator or part of the enquiry it belongs to. */
type Row = { group: string; label: string; value: string };

const occasions = ["Wedding", "Engagement", "Birthday", "Naming ceremony", "Portrait shoot"];
const mobilePattern = "[6-9][0-9]{9}";

const longDate = (date: string) =>
  new Intl.DateTimeFormat("en-IN", { dateStyle: "long" }).format(new Date(`${date}T12:00:00`));

function today() {
  const now = new Date();
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
}

/** What is asked of one creator: which of their services, and the few details that service needs. */
function Recipient({ creator, service, onService, remove, initialPackage }: {
  creator: Creator;
  service: Service;
  onService: (name: string) => void;
  remove?: () => void;
  initialPackage?: boolean;
}) {
  const makeup = creator.craft === "Makeup artist";
  const film = creator.craft === "Filmmaker";
  const artist = creator.craft === "Artist";
  const mehendi = artist && service.name.includes("Mehendi");
  const eventArt = artist && ["Rangoli Artists", "Live Wedding Painters"].includes(service.name);
  const wedding = service.name.startsWith("Wedding");
  const label = mehendi ? "Design and coverage" : eventArt ? "Venue and setup" : artist ? "Custom order details" :
    makeup ? "Looks" : film ? "Film deliverables" : "Coverage";
  const placeholder = mehendi ? "Style, hands, feet…" : eventArt ? "Space, theme, dimensions…" :
    artist ? "Size, materials, names, colours…" : makeup ? "Bridal, reception…" : film ? "Teaser, full film…" : "Hours, moments to capture…";

  return (
    <fieldset className="enquiry-block enquiry-recipient" aria-label={creator.name} data-group={creator.name}>
      {remove && (
        <div className="recipient-head">
          <Image src={service.photo.src} alt="" width={44} height={52} unoptimized style={{ objectPosition: service.photo.position }} />
          <p><strong>{creator.name}</strong><span>{creator.base} · {creator.craft}{isSample(creator) && " · Sample"}</span></p>
          <button type="button" aria-label={`Remove ${creator.name}`} onClick={remove}><CloseIcon width={17} height={17} /></button>
        </div>
      )}
      <h2>What do you need?</h2>
      <div className="service-options" role="radiogroup" aria-label="Service">
        {creator.services.map((item) => (
          <label key={item.name}>
            <input type="radio" name={`service-${creator.slug}`} data-label="Service" value={item.name}
              checked={item === service} onChange={() => onService(item.name)} />
            <strong>{item.name}</strong>
            <span>{priceRange(item)} {item.unit}</span>
          </label>
        ))}
      </div>
      <div className="enquiry-grid" key={service.name}>
        {creator.samplePackage && service === creator.services[0] && <label className="enquiry-check wide">
          <input type="checkbox" name="Package" value={creator.samplePackage.title} defaultChecked={initialPackage} />
          {creator.samplePackage.title} · ₹{creator.samplePackage.price.toLocaleString("en-IN")}
        </label>}
        <label className={wedding || makeup || mehendi ? undefined : "wide"}>{label} <small>Optional</small>
          <input name={label} placeholder={placeholder} maxLength={160} />
        </label>
        {wedding && <label>Other wedding dates <small>Optional</small><input name="Other wedding dates" maxLength={120} /></label>}
        {(makeup || mehendi) && <>
          <label>People <small>Optional</small><input name="People" type="number" min="1" max="999" /></label>
          <label className="enquiry-check"><input type="checkbox" name="Home service" value="Requested" /> Home service</label>
        </>}
        {mehendi && <label className="enquiry-check"><input type="checkbox" name="Travel" value="Requested" /> Travel to venue</label>}
        {artist && !mehendi && !eventArt && <>
          <label>Quantity <small>Optional</small><input name="Quantity" type="number" min="1" max="999" /></label>
          <label>Delivery or collection <small>Optional</small><input name="Delivery" maxLength={100} placeholder="e.g. Courier to Roha" /></label>
        </>}
      </div>
    </fieldset>
  );
}

export function Enquiry({ recipients, unavailable, initialService, initialTown, initialPackage, onConfirm, quick }: EnquiryProps & {
  onConfirm: (preview: Preview) => void;
  quick?: boolean;
}) {
  const Container = quick ? "div" : "main";
  const [chosen, setChosen] = useState(recipients);
  const [services, setServices] = useState<Record<string, string>>({});
  const [occasion, setOccasion] = useState("");
  const [town, setTown] = useState(initialTown ?? "");
  const [pin, setPin] = useState("");
  const [date, setDate] = useState("");
  const [preferred, setPreferred] = useState("");
  const [flexible, setFlexible] = useState(false);
  const [minimum, setMinimum] = useState("");
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [review, setReview] = useState<Row[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);

  if (!chosen.length) return (
    <Container className="enquiry-page">
      {!quick && <BackLink href={routes.creators}>All creators</BackLink>}
      <div className="enquiry-empty">
        <h1>{unavailable ? "Selection unavailable" : "Choose a creator"}</h1>
        <p>Start from a profile or select up to three saved creators.</p>
        <div className="enquiry-actions"><Link href={routes.creators}>Browse creators</Link><Link href={routes.shortlist}>Saved creators</Link></div>
      </div>
    </Container>
  );

  const list = new Intl.ListFormat("en-IN");
  const names = list.format(chosen.map((creator) => creator.name));
  const picked = chosen.map((creator) => {
    const wanted = services[creator.slug] ?? initialService;
    return { creator, service: creator.services.find((item) => item.name === wanted) ?? creator.services[0] };
  });
  const only = picked.length === 1 ? picked[0] : undefined;

  const timing = flexible ? preferred.trim() || "Flexible dates" : date ? longDate(date) : "";
  const checks = [
    { label: "Occasion", value: occasion.trim() },
    { label: "Date", value: timing },
    { label: "Town", value: town.trim() },
    ...(pilot ? [] : [{ label: "Your details", value: name.trim() && new RegExp(`^${mobilePattern}$`).test(mobile) ? name.trim() : "" }]),
  ];
  const filled = checks.filter((check) => check.value).length;
  const pinValid = !pin || new RegExp("^" + eventPinPattern + "$").test(pin);
  const ready = filled === checks.length && pinValid;

  // Towns everyone chosen has listed, and whether the one typed is among them.
  const areas = picked.map(({ creator, service }) => servicePlaces(creator, service));
  const serves = (list: readonly string[], place: string) => list.some(item => placeKey(item) === placeKey(place));
  const places = areas.reduce((all, next) => all.filter(item => serves(next, item)));
  const suggestions = distinctPlaces([...towns, ...areas.flat()]);
  const known = suggestions.find(item => placeKey(item) === placeKey(town));
  const elsewhere = chosen.filter((_, index) => !serves(areas[index]!, town));

  function toTop() {
    heading.current?.focus();
    heading.current?.closest("dialog")?.scrollTo(0, 0);
  }

  function showReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const rows: Row[] = [];
    for (const field of event.currentTarget.querySelectorAll("input, textarea")) {
      if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement)) continue;
      const label = field.dataset.label ?? field.name;
      const group = field.closest<HTMLElement>("[data-group]")?.dataset.group;
      if (!label || !group || !field.value.trim()) continue;
      if ((field.type === "checkbox" || field.type === "radio") && !field.matches(":checked")) continue;
      let value = field.value.trim();
      if (field.type === "date") value = longDate(value);
      if (field.type === "tel") value = `+91 ${value}`;
      rows.push({ group, label, value });
    }
    setReview(rows);
    toTop();
  }

  return (
    <Container className="enquiry-page">
      <div className="enquiry-top">
        {!quick && (
          <BackLink href={recipients.length > 1 ? routes.shortlist : `/creators/${chosen[0]?.slug}`}>
            {recipients.length > 1 ? "Saved creators" : "Creator profile"}
          </BackLink>
        )}
        <EnquiryTrack at={review.length ? 1 : 0} />
      </div>
      <h1 tabIndex={-1} ref={heading}>
        {review.length ? <>Review your <em>enquiry.</em></>
          : only ? <>Ask {only.creator.name} about <em>your date.</em></>
          : <>One brief for <em>{chosen.length} creators.</em></>}
      </h1>
      <p className="enquiry-note">{pilot ? "Test enquiry. Use fictional details only. Nothing will be sent to a creator." :
        "Preview only. Nothing will be sent. Use sample contact details."}</p>

      <form className="enquiry-form" hidden={review.length > 0} onSubmit={showReview} autoComplete="off" method="post">
        <div className="enquiry-steps">
          <section aria-label="Selected creators">
            {picked.map(({ creator, service }) => (
              <Recipient key={creator.slug} creator={creator} service={service} initialPackage={initialPackage}
                onService={(next) => setServices((current) => ({ ...current, [creator.slug]: next }))}
                remove={chosen.length > 1 ? () => setChosen(chosen.filter((item) => item !== creator)) : undefined} />
            ))}
          </section>

          <section className="enquiry-block" aria-label="Project details" data-group="Your event">
            <h2>When and where</h2>
            <div className="enquiry-chips" role="group" aria-label="Common occasions">
              {occasions.map((item) => (
                <button key={item} type="button" aria-pressed={occasion === item} onClick={() => setOccasion(item)}>{item}</button>
              ))}
            </div>
            <label>{only?.creator.craft === "Artist" ? "Occasion or order type" : "Event type"}
              <input name="Event type" value={occasion} onChange={(event) => setOccasion(event.target.value)}
                placeholder="Tap one above or write your own" required pattern=".*\S.*" maxLength={80} />
            </label>
            <div className="enquiry-grid">
              <div className="wide">
                <label>{flexible ? "Preferred dates" : "Event date"}
                  {flexible ? <input name="Preferred dates" value={preferred} onChange={(event) => setPreferred(event.target.value)} placeholder="e.g. Any weekend in May" maxLength={100} /> :
                    <input name="Event date" type="date" value={date} onChange={(event) => setDate(event.target.value)} min={today()} required />}
                </label>
                <label className="enquiry-check"><input type="checkbox" name="Flexible dates" value="Yes" checked={flexible}
                  onChange={(event) => setFlexible(event.target.checked)} /> Dates are flexible</label>
              </div>
              <div>
                <label>Town or locality
                  <input name="Town" value={town} onChange={(event) => setTown(event.target.value)} list="enquiry-towns"
                    required pattern=".*\S.*" maxLength={80} placeholder="e.g. Alibag" />
                </label>
                <datalist id="enquiry-towns">{suggestions.map((item) => <option key={item} value={item} />)}</datalist>
                <p className="town-note" aria-live="polite">
                  {town.trim() && !known ? "You can still ask about travel to this location." : known && (elsewhere.length
                    ? `${list.format(elsewhere.map((creator) => creator.name))} ${elsewhere.length > 1 ? "haven’t" : "hasn’t"} listed ${known}. You can still ask.`
                    : `${names} ${chosen.length > 1 ? "have" : "has"} listed ${known}.`)}
                </p>
              </div>
              <div>
                <label>Event PIN code <small>Optional</small>
                  <input name="PIN code" inputMode="numeric" autoComplete="postal-code" pattern={eventPinPattern}
                    maxLength={6} placeholder="6 digits" value={pin} aria-invalid={!pinValid}
                    aria-describedby="event-pin-hint" onChange={event => setPin(event.target.value.trim())} />
                </label>
                <p className="town-note" id="event-pin-hint" aria-live="polite">
                  {pinValid ? "Helps creators estimate travel." : "Enter 6 digits starting with 1–9, or leave it blank."}
                </p>
              </div>
            </div>
            {places.length > 0 && (
              <div className="enquiry-chips" role="group" aria-label={chosen.length > 1 ? "Places they all serve" : "Places they serve"}>
                {places.map((item) => (
                  <button key={item} type="button" aria-pressed={known === item} onClick={() => setTown(item)}>{item}</button>
                ))}
              </div>
            )}
            <details>
              <summary>Budget, style & notes <small>Optional</small></summary>
              <div className="enquiry-grid">
                <label>Budget from (₹)<input name="Budget from (₹)" type="number" min="0" max="99999999" onChange={(event) => setMinimum(event.target.value)} /></label>
                <label>Budget to (₹)<input name="Budget to (₹)" type="number" min={minimum || "0"} max="99999999" /></label>
                <label className="wide">Preferred style<input name="Preferred style" maxLength={100} placeholder="Candid, cinematic…" /></label>
                <label className="wide">Notes<textarea name="Notes" maxLength={600} rows={3} placeholder="What matters most to you?" /></label>
              </div>
            </details>
          </section>

          {!pilot && <section className="enquiry-block" aria-label="Your details" data-group="Your details">
            <h2>How can they reach you?</h2>
            <div className="enquiry-grid">
              <label>Full name
                <input name="Full name" value={name} onChange={(event) => setName(event.target.value)} required pattern=".*\S.*" maxLength={100} />
              </label>
              <label>Mobile number
                <span className="enquiry-phone">
                  <span aria-hidden="true">+91</span>
                  <input name="Mobile number" type="tel" inputMode="numeric" value={mobile} onChange={(event) => setMobile(event.target.value)}
                    required pattern={mobilePattern} title="Enter a 10-digit Indian mobile number" placeholder="10 digits" maxLength={10} />
                </span>
              </label>
            </div>
            <label className="enquiry-check consent" key={names}>
              <input type="checkbox" required /> I agree to share this enquiry with {names} when enquiries open.
            </label>
          </section>}
        </div>

        <div className="enquiry-side">
          <EnquirySlip recipients={picked} checks={checks} />
          <div className="enquiry-dock">
            <p className="dock-price">
              <strong>{only ? priceRange(only.service) : `${chosen.length} creators`}</strong>
              <span>{only ? `${only.service.unit} · Estimate` : "Each with their own estimate"}</span>
            </p>
            <button className={ready ? "enquiry-primary enquiry-glow" : "enquiry-primary"} data-press type="submit">
              Review enquiry <ArrowRightIcon width={18} height={18} />
            </button>
            <p className="dock-progress" aria-live="polite">{ready ? "Ready to review" : !pinValid ? "Check PIN code" : `${filled} of ${checks.length} added`}</p>
          </div>
        </div>
      </form>

      {review.length > 0 && (
        <section className="enquiry-review" aria-label="Review">
          <p>
            {pilot ? "Review your sample. Only creator and service selections can be saved." : only ? `This is what ${only.creator.name} will see when enquiries open.`
              : "Each creator will see your event and contact details, and only the answers about their own service."}
          </p>
          <div className="review-cards">
            {[...new Set(review.map((row) => row.group))].map((group) => {
              const recipient = picked.find(({ creator }) => creator.name === group);
              return (
                <article key={group}>
                  <h2>
                    {recipient && <Image src={recipient.service.photo.src} alt="" width={40} height={48} unoptimized style={{ objectPosition: recipient.service.photo.position }} />}
                    {group}
                  </h2>
                  <dl>
                    {recipient && <div><dt>Listed estimate</dt><dd>{priceRange(recipient.service)} {recipient.service.unit}</dd></div>}
                    {review.filter((row) => row.group === group).map((row) => <div key={row.label}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}
                  </dl>
                </article>
              );
            })}
          </div>
          <p>{pilot ? "No message will be sent. You can save your selection after signing in." :
            "Mobile verification and sending are unavailable in this preview."}</p>
          <div className="review-actions">
            <button className="enquiry-primary" data-press type="button" onClick={() => onConfirm({ recipients: picked, town: town.trim(), pin, timing: timing || "Flexible dates" })}>
              Preview confirmation <ArrowRightIcon width={18} height={18} />
            </button>
            <button type="button" onClick={() => { setReview([]); toTop(); }}>Edit enquiry</button>
          </div>
        </section>
      )}
    </Container>
  );
}
