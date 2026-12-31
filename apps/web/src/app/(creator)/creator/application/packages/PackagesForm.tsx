"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { packageCoverage, packageIssue, priceUnits, type CreatorOffer, type CreatorPackage, type CreatorPackages } from "@framesetu/operations-contracts";
import { serviceName } from "@framesetu/contracts/catalogue";
import { ApplicationShell } from "../../../../../features/creator-application/ApplicationShell";
import { Chips } from "../../../../../features/creator-application/Chips";
import { firstStop, goTo } from "../../../../../features/creator-application/entries";
import { describedBy, Field } from "../../../../../features/creator-application/Field";
import { SaveStatus, StepActions } from "../../../../../features/creator-application/StepActions";
import { creatorRequest } from "../../../../../features/creators/creatorRequest";
import { routes } from "../../../../../features/header/content";
import { ArrowRightIcon, CheckIcon, ChevronDownIcon, PinIcon, ShieldCheckIcon } from "../../../../../features/header/icons";

const rupees = new Intl.NumberFormat("en-IN");

/** What each kind of service is called for: its optional details, words to start "included" with, and an example name. */
const kinds = {
  art: {
    details: ["Materials", "Size", "Personalisation", "Quantity", "Delivery time", "Revisions"],
    ideas: ["One finished piece", "Personalised name", "Frame", "Gift wrapping", "One revision"],
    example: "e.g. Framed family portrait",
  },
  mehendi: {
    details: ["Design", "Hands and feet", "Guests", "Home service", "Travel", "Application time"],
    ideas: ["Both hands", "Feet", "Guest designs", "Home visit", "Aftercare tips"],
    example: "e.g. Bridal hands and feet",
  },
  eventart: {
    details: ["Venue setup", "Dimensions", "Materials", "Duration", "Travel"],
    ideas: ["Design discussion", "Materials", "Venue setup", "Finished artwork", "Travel within town"],
    example: "e.g. Live wedding painting",
  },
  photo: {
    details: ["Coverage", "Team", "Edited photos", "Album", "Delivery time", "Overtime"],
    ideas: ["One photographer", "Edited photos", "Online gallery", "Printed album", "Second photographer"],
    example: "e.g. Wedding story with album",
  },
  film: {
    details: ["Shooting time", "Crew", "Edit length", "Highlights", "Reels", "Audio", "Revisions", "Delivery time", "Drone conditions"],
    ideas: ["Highlight film", "Full-length film", "Short reels", "Drone shots", "One round of changes"],
    example: "e.g. Highlight film and reels",
  },
  makeup: {
    details: ["Occasion", "Looks", "People", "Technique", "Studio or home", "Hair and draping", "Lashes", "Early start fee"],
    ideas: ["One complete look", "Hairstyling", "Saree draping", "Lashes", "Trial session"],
    example: "e.g. Bridal look with trial",
  },
  training: {
    details: ["Level", "Syllabus", "Course length", "Format", "Materials", "Batch size", "Certificate evidence"],
    ideas: ["Live demonstrations", "Guided practice", "Study notes", "Practice materials", "Product list"],
    example: "e.g. Four-week bridal course",
  },
};

function kindOf(service: string) {
  if (service === "makeup.training") return kinds.training;
  const family = service.split(".")[0]!;
  return family in kinds ? kinds[family as keyof typeof kinds] : kinds.makeup;
}

const terms = [
  { key: "duration", label: "Duration", placeholder: "e.g. Eight hours on one day" },
  { key: "excludes", label: "Exclusions", placeholder: "e.g. Venue permits and stay" },
  { key: "travel", label: "Travel charges", placeholder: "e.g. Free within town, charged beyond it" },
  { key: "extras", label: "Extras", placeholder: "e.g. An extra hour can be added" },
  { key: "advance", label: "Advance terms", placeholder: "e.g. Part payment confirms the date" },
  { key: "cancellation", label: "Cancellation terms", placeholder: "e.g. What happens if the date changes" },
] as const;

const money = (value: string) => "₹" + rupees.format(Number(value));
const priced = (item: CreatorPackage) => Number(item.min) > 0 && (item.mode === "fixed" || Number(item.max) > Number(item.min));
const price = (item: CreatorPackage) => item.mode === "fixed" ? money(item.min) : money(item.min) + "–" + money(item.max);
const servicesOf = (item: CreatorPackage) => [item.service, ...item.additional];
const offered = (item: CreatorPackage, offers: CreatorOffer[]) =>
  servicesOf(item).every(id => offers.some(offer => offer.service === id));
const linesOf = (text: string) => text.split("\n").map(line => line.trim()).filter(Boolean);

/** The parts a package needs, in the order the shared rule names what is wrong with it. */
function checksOf(item: CreatorPackage, offers: CreatorOffer[]) {
  return [
    { field: "service", label: "Service", ok: offered(item, offers) },
    { field: "title", label: "Name", ok: !!item.title.trim() },
    { field: "min", label: "Price", ok: priced(item) },
    { field: "includes", label: "What’s included", ok: !!item.includes.trim() },
    ...(item.additional.length ? [{ field: "also", label: "Shared town", ok: packageCoverage(item, offers)?.length !== 0 }] : []),
  ];
}

/** A version 4 id made here, so a new package can be told apart before it is first saved. */
function newId() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6]! & 15) | 64;
  bytes[8] = (bytes[8]! & 63) | 128;
  const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function PackagesPreview({ items, offers }: { items: CreatorPackage[]; offers: CreatorOffer[] }) {
  return (
    <aside className="apply-sheet" aria-label="Package preview">
      <h2>What customers see</h2>
      {!items.length && <>
        <p>For example, a wedding package could include a photographer, 200 edited photos and a printed album.</p>
        <p>Without a package, customers still see the price estimate of each service.</p>
      </>}
      {items.map(item => (
        <section key={item.id}>
          <h3>{item.title.trim() || "Untitled package"}</h3>
          <p>{servicesOf(item).map(id => serviceName(id, offers)).join(" · ")}</p>
          {priced(item) && <strong>{price(item)} <small>{item.unit}</small></strong>}
          {!!linesOf(item.includes).length && <ul className="pkg-sheet-list">
            {linesOf(item.includes).map((line, index) => <li key={index}><CheckIcon />{line}</li>)}
          </ul>}
          {item.duration.trim() && <p>{item.duration}</p>}
          {!packageIssue(item, offers) && <span className="apply-sheet-ready"><CheckIcon /> Ready</span>}
        </section>
      ))}
      <p className="apply-sheet-private"><ShieldCheckIcon />Private draft. Your service estimates stay visible beside each package.</p>
    </aside>
  );
}

function PackageFields({ item, offers, attempted, change }: {
  item: CreatorPackage;
  offers: CreatorOffer[];
  /** Saving has been tried, so empty fields now say what they need. */
  attempted: boolean;
  change: (fields: Partial<CreatorPackage>) => void;
}) {
  const id = "pkg-" + item.id;
  const kind = kindOf(item.service);
  const main = offers.find(offer => offer.service === item.service);
  const others = offers.filter(offer => offer.service !== item.service).map(offer => offer.service);
  const gone = item.additional.filter(service => !offers.some(offer => offer.service === service));
  const together = servicesOf(item).filter(service => offers.some(offer => offer.service === service)).length > 1;
  const common = packageCoverage(item, offers);
  // A range is judged once someone has moved past it, not while the higher figure is half typed.
  const [judged, setJudged] = useState(false);
  const serviceError = main ? "" : "You no longer offer this service. Choose another one.";
  const titleError = attempted && !item.title.trim() ? "Enter a package name." : "";
  const priceError = priced(item) || !(attempted || (judged && item.min && item.max)) ? "" :
    Number(item.min) <= 0 ? "Enter a positive price." : "Enter a higher maximum price.";
  const includesError = attempted && !item.includes.trim() ? "Describe what’s included." : "";
  const includesHint = "One thing on each line. Customers see them as a list.";
  const has = (idea: string) => linesOf(item.includes).some(line => line.toLowerCase() === idea.toLowerCase());
  const written = terms.filter(term => item[term.key].trim()).length;
  const described = kind.details.filter(label => item.details[label]?.trim()).length;

  function detail(label: string, value: string) {
    const next = { ...item.details, [label]: value };
    if (!value) delete next[label];
    change({ details: next });
  }

  return (
    <>
      <Field id={id + "-title"} label="Package name" tag="Required" error={titleError} valid={!!item.title.trim()}>
        <input id={id + "-title"} type="text" maxLength={100} placeholder={kind.example} aria-required="true"
          aria-invalid={!!titleError} aria-describedby={describedBy(id + "-title", undefined, titleError)}
          value={item.title} onChange={event => change({ title: event.target.value })} />
      </Field>

      <Field id={id + "-service"} label="Main service" tag="Required" error={serviceError}>
        <select id={id + "-service"} aria-invalid={!!serviceError}
          aria-describedby={describedBy(id + "-service", undefined, serviceError)} value={item.service}
          onChange={event => {
            const service = event.target.value;
            change({
              service,
              unit: offers.find(offer => offer.service === service)!.unit,
              additional: item.additional.filter(other => other !== service),
              details: Object.fromEntries(Object.entries(item.details).filter(([key]) => kindOf(service).details.includes(key))),
            });
          }}>
          {!main && <option value={item.service} disabled>Choose a replacement service</option>}
          {offers.map(offer => <option key={offer.service} value={offer.service}>{serviceName(offer.service, offers)}</option>)}
        </select>
        <ChevronDownIcon />
      </Field>

      {(!!others.length || !!gone.length) && <div className="apply-group" role="group" aria-labelledby={id + "-also-title"}
        data-invalid={common?.length === 0 ? "" : undefined}>
        <div className="apply-label">
          <h3 id={id + "-also-title"}>Also includes</h3>
          <small>{item.additional.length ? item.additional.length + " selected" : "Optional"}</small>
        </div>
        <p className="apply-hint">Sell several of your services together as one package.</p>
        {!!gone.length && <div className="apply-quick">
          {gone.map(service => (
            <button type="button" key={service}
              onClick={() => change({ additional: item.additional.filter(value => value !== service) })}>
              Remove unavailable {serviceName(service, offers)}
            </button>
          ))}
        </div>}
        <Chips options={others} selected={item.additional} first={id + "-also"} label={service => serviceName(service, offers)}
          onToggle={(service, on) => change({
            additional: on ? [...item.additional, service] : item.additional.filter(value => value !== service),
          })} />
        {together && <p className="pkg-coverage" data-empty={common?.length === 0 || undefined}>
          <PinIcon />
          {!common ? "Remote delivery" : common.length ? "Offered in " + common.join(", ") :
            <span>No shared towns. <Link href={routes.creatorServices}>Review your service areas</Link></span>}
        </p>}
      </div>}

      <div className="apply-group" role="group" aria-labelledby={id + "-price"} data-invalid={priceError ? "" : undefined}>
        <div className="apply-label">
          <h3 id={id + "-price"}>Package price</h3>
          <small>Required</small>
        </div>
        <div className="apply-segment pkg-mode" role="radiogroup" aria-label="Pricing">
          {(["fixed", "range"] as const).map(mode => (
            <label key={mode}>
              <input type="radio" name={id + "-mode"} checked={item.mode === mode} onChange={() => change({ mode, max: "" })} />
              {mode === "fixed" ? "Fixed price" : "Price range"}
            </label>
          ))}
        </div>
        <div className="pkg-prices" data-range={item.mode === "range" || undefined}>
          {(item.mode === "range" ? ["min", "max"] as const : ["min"] as const).map(field => (
            <div key={field}>
              <label htmlFor={`${id}-${field}`}>{field === "max" ? "Maximum" : item.mode === "range" ? "Minimum" : "Price"}</label>
              <div className="apply-control apply-money">
                <span aria-hidden="true">₹</span>
                <input id={`${id}-${field}`} type="text" inputMode="numeric" maxLength={9} placeholder={field === "max" ? "e.g. 40000" : "e.g. 25000"}
                  aria-required="true" aria-invalid={!!priceError} aria-describedby={id + "-price-note"} value={item[field]}
                  onChange={event => change({ [field]: event.target.value.replace(/\D/g, "") })}
                  onBlur={field === "max" ? () => setJudged(true) : undefined} />
              </div>
            </div>
          ))}
          <div className="pkg-unit">
            <label htmlFor={id + "-unit"}>Price unit</label>
            <div className="apply-control">
              <select id={id + "-unit"} value={item.unit}
                onChange={event => change({ unit: event.target.value as CreatorPackage["unit"] })}>
                {priceUnits.map(unit => <option key={unit}>{unit}</option>)}
              </select>
              <ChevronDownIcon />
            </div>
          </div>
        </div>
        <p className={priceError ? "apply-error" : "apply-hint"} id={id + "-price-note"}>
          {priceError || (priced(item) ? <>Customers see <strong>{price(item)}</strong> {item.unit}.</> :
            main && Number(main.min) > 0 ? <>Your estimate for {serviceName(main.service, offers)} {main.max ? "is" : "starts at"}{" "}
              <strong>{money(main.min)}{main.max && "–" + money(main.max)}</strong> {main.unit}.</> :
              "Set one price, or a range you can quote within.")}
        </p>
      </div>

      <div>
        <Field id={id + "-includes"} label="What’s included?" tag="Required" hint={includesHint} error={includesError}>
          <textarea id={id + "-includes"} rows={4} maxLength={500} placeholder="List one deliverable per line"
            aria-required="true" aria-invalid={!!includesError}
            aria-describedby={describedBy(id + "-includes", includesHint, includesError)}
            value={item.includes} onChange={event => change({ includes: event.target.value })} />
        </Field>
        <div className="apply-ideas">
          {kind.ideas.map(idea => (
            <button type="button" key={idea} aria-label={"Add " + idea} disabled={has(idea)}
              onClick={() => change({ includes: [item.includes.trimEnd(), idea].filter(Boolean).join("\n").slice(0, 500) })}>
              {idea}
            </button>
          ))}
        </div>
      </div>

      <div className="pkg-extras">
        <details className="pkg-extra">
          <summary>
            <span>Duration, extras &amp; terms<small>{written ? written + " added" : "Optional"}</small></span>
            <ChevronDownIcon />
          </summary>
          <div>
            {terms.map(({ key, label, placeholder }) => (
              <Field key={key} id={id + "-" + key} label={label} tag="Optional">
                <textarea id={id + "-" + key} rows={2} maxLength={500} placeholder={placeholder} value={item[key]}
                  onChange={event => change({ [key]: event.target.value })} />
              </Field>
            ))}
          </div>
        </details>
        <details className="pkg-extra">
          <summary>
            <span>Service details<small>{described ? described + " added" : "Optional"}</small></span>
            <ChevronDownIcon />
          </summary>
          <div className="pkg-details">
            {kind.details.map((label, index) => (
              <Field key={label} id={`${id}-detail-${index}`} label={label} tag="">
                <input id={`${id}-detail-${index}`} type="text" maxLength={150} value={item.details[label] ?? ""}
                  onChange={event => detail(label, event.target.value)} />
              </Field>
            ))}
          </div>
        </details>
      </div>
    </>
  );
}

export function PackagesForm({ initial, offers, scope, prepared, locked }: {
  initial?: CreatorPackages;
  offers: CreatorOffer[];
  scope: string;
  prepared?: string[];
  /** The application is with the reviewers, and the server refuses every save until it is withdrawn. */
  locked: boolean;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState(initial);
  const [items, setItems] = useState(initial?.items ?? []);
  // Opens on the first package that still needs something, and otherwise shows them all closed.
  const [active, setActive] = useState(() => initial?.items.find(item => packageIssue(item, offers))?.id);
  const [picking, setPicking] = useState(false);
  const [removed, setRemoved] = useState<{ item: CreatorPackage; index: number }>();
  const [pending, setPending] = useState(false);
  // Stays true until the next page is on screen, so a second click has nothing to land on.
  const [leaving, startLeaving] = useTransition();
  const [conflict, setConflict] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  // Set when the message below the list only repeats what the fields already say.
  const [echo, setEcho] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const jumpTo = useRef("");
  const saving = pending || leaving;
  const closed = saving || conflict || locked;
  const dirty = !!draft && JSON.stringify(draft.items) !== JSON.stringify(items);
  const full = items.length >= 30;
  // With nothing added yet the choice of service is the step itself.
  const open = picking || !items.length;

  const unfinished = items.filter(item => packageIssue(item, offers));
  // The bar speaks about the open package while it needs something, and otherwise about the first that does.
  const lead = unfinished.find(item => item.id === active) ?? unfinished[0];
  const needed = lead ? checksOf(lead, offers).filter(check => !check.ok) : [];
  const left = items.reduce((sum, item) => sum + checksOf(item, offers).filter(check => !check.ok).length, 0);
  const total = items.reduce((sum, item) => sum + checksOf(item, offers).length, 0);
  const done = total ? 1 - left / total : 0;

  // A field inside a card that is still closed can only be reached once the card has been drawn.
  useEffect(() => {
    if (!jumpTo.current) return;
    goTo(jumpTo.current);
    jumpTo.current = "";
  });

  function jump(item: string, id: string) {
    if (active === item) goTo(id);
    else {
      jumpTo.current = id;
      setActive(item);
    }
  }

  function update(next: CreatorPackage[]) {
    setItems(next);
    setNotice("");
    if (!conflict) setError("");
  }

  function show(item: CreatorPackage, next: CreatorPackage[]) {
    update(next);
    setPicking(false);
    setRemoved(undefined);
    setAttempted(false);
    setActive(item.id);
    jumpTo.current = firstStop(`pkg-${item.id}-title`, `pkg-${item.id}-card`);
  }

  function add(service: string) {
    const item: CreatorPackage = {
      id: newId(), title: "", service, additional: [], mode: "fixed", min: "", max: "",
      unit: offers.find(offer => offer.service === service)!.unit,
      duration: "", includes: "", excludes: "", travel: "", extras: "", advance: "", cancellation: "", details: {},
    };
    show(item, [...items, item]);
  }

  /** A second package usually differs from the first in a few lines, such as a larger one beside a basic one. */
  function copy(source: CreatorPackage) {
    const title = source.title.trim();
    const item = { ...source, id: newId(), title: title && title.slice(0, 93) + " (copy)" };
    const next = [...items];
    next.splice(items.indexOf(source) + 1, 0, item);
    show(item, next);
  }

  function remove(source: CreatorPackage) {
    setRemoved({ item: source, index: items.indexOf(source) });
    const next = items.filter(item => item.id !== source.id);
    update(next);
    setActive(undefined);
  }

  function undo() {
    if (!removed) return;
    const next = [...items];
    next.splice(removed.index, 0, removed.item);
    update(next);
    setActive(removed.item.id);
    setRemoved(undefined);
  }

  function finishCard(id: string) {
    const next = unfinished.find(item => item.id !== id);
    if (next) jumpTo.current = `pkg-${next.id}-card`;
    setActive(next?.id);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft || closed) return;
    // Save draft, Save & continue, or the leave dialog's own save, which says where to go afterwards.
    const button = (event.nativeEvent as SubmitEvent).submitter;
    const finish = button?.getAttribute("value") === "continue";
    const to = finish ? routes.creatorPortfolio : button?.dataset.to;
    // A half-written package can be kept, but the server refuses the whole list while any of them names a service
    // that is no longer offered.
    const stale = items.find(item => !offered(item, offers));
    const stop = stale ?? (finish ? unfinished[0] : undefined);
    if (stop) {
      setAttempted(true);
      setNotice("");
      setEcho(!stale);
      const name = stop.title.trim() || "Untitled package";
      setError(stale ? name + " uses a service you no longer offer. Choose another or remove it to save." :
        name + " · " + packageIssue(stop, offers));
      const field = checksOf(stop, offers).find(check => !check.ok)!.field;
      // A service that has gone is either the main one or one added to it.
      jump(stop.id, `pkg-${stop.id}-${stale && offers.some(offer => offer.service === stop.service) ? "card" : field}`);
      return;
    }
    setPending(true);
    setEcho(false);
    setError("");
    setNotice("");
    const result = await creatorRequest({ action: "savePackages", scope, revision: draft.revision, items });
    setPending(false);
    if (result.status === "expired" || result.status === "guest" || result.status === "conflict") {
      setConflict(true);
      setError(result.status === "conflict" ? "Your packages or services changed elsewhere. Reload the latest draft." :
        "Your session changed. Sign in again to continue.");
      return;
    }
    if (result.status !== "signedIn" || !result.packages) {
      setError("Your packages couldn’t be saved. Check the details and try again.");
      return;
    }
    setDraft(result.packages);
    setItems(result.packages.items);
    setRemoved(undefined);
    setAttempted(false);
    router.refresh();
    if (to && (!finish || result.packages.complete)) startLeaving(() => router.push(to));
    else setNotice(!result.packages.items.length ? "Saved with no packages." :
      result.packages.complete ? "Packages complete." : "Draft saved. Finish each package before you submit.");
  }

  return (
    <ApplicationShell step="packages" title="Your" accent="packages"
      intro="Optional. Put a price on a set of things you deliver, or a range you can quote within."
      prepared={prepared && (draft && (draft.complete || !draft.items.length)
        ? [...prepared, "packages"] : prepared.filter(id => id !== "packages"))}
      dirty={dirty} busy={saving} saveForm={conflict || locked ? undefined : "apply-form"}
      preview={draft && <PackagesPreview items={items} offers={offers} />} previewName="packages"
      note={<>
        <ShieldCheckIcon />
        <h2>Combining services</h2>
        <p>Choose a main service and add others from your saved services. A combined package is offered only where all of them are.</p>
      </>}>
      {!draft ? (
        <p role="alert">Your draft is unavailable. <button type="button" onClick={() => window.location.reload()}>Try again</button></p>
      ) : <>
        {locked && <div className="apply-locked">
          <span>Your application is locked for review. Withdraw it first to make changes.</span>
          <Link href={routes.creatorReview}>View submission <ArrowRightIcon /></Link>
        </div>}
        <form id="apply-form" method="post" noValidate onSubmit={save}>
          <div className="apply-card pkg">
            <fieldset className="apply-section">
              <legend>Packages</legend>
              <p className="apply-hint pkg-intro">A package shows one price for a fixed set of deliverables. Customers still see your service estimates.</p>

              {removed && <div className="apply-undo" role="status">
                <span>Removed {removed.item.title.trim() || "the package"}.</span>
                <button type="button" disabled={closed} onClick={undo}>Undo</button>
              </div>}

              <div className="apply-entries">
                {items.map((item, index) => {
                  const shown = active === item.id;
                  const issue = packageIssue(item, offers);
                  return (
                    <article className="apply-entry" id={`pkg-${item.id}-card`} key={item.id}
                      data-open={shown || undefined} data-ready={!issue || undefined}>
                      <h3>
                        <button type="button" className="apply-entry-head" aria-expanded={shown} aria-controls={`pkg-${item.id}-body`}
                          onClick={() => setActive(shown ? undefined : item.id)}>
                          <span className="apply-entry-mark" aria-hidden="true">{issue ? index + 1 : <CheckIcon />}</span>
                          <span className="apply-entry-title">
                            <strong>{item.title.trim() || "Untitled package"}</strong>
                            <small>{issue ? "Incomplete · " + issue : `Ready · ${price(item)} ${item.unit}`}</small>
                          </span>
                          <ChevronDownIcon />
                        </button>
                      </h3>
                      {shown && <div className="apply-entry-body" id={`pkg-${item.id}-body`}>
                        <fieldset className="apply-entry-fields" disabled={closed}>
                          <PackageFields item={item} offers={offers} attempted={attempted}
                            change={fields => update(items.map(other => other.id === item.id ? { ...item, ...fields } : other))} />
                        </fieldset>
                        {!offered(item, offers) && <Link className="pkg-review" href={routes.creatorServices}>
                          Review services &amp; coverage <ArrowRightIcon />
                        </Link>}
                        <div className="apply-entry-foot">
                          <button type="button" className="apply-entry-done" onClick={() => finishCard(item.id)}>
                            {unfinished.some(other => other.id !== item.id) ? "Next package" : "Close"}
                          </button>
                          {!locked && <div className="pkg-manage">
                            <button type="button" className="apply-entry-remove" disabled={closed} onClick={() => remove(item)}>Remove<span className="apply-long"> package</span></button>
                            {!full && <button type="button" className="apply-entry-copy" disabled={closed || !offered(item, offers)}
                              onClick={() => copy(item)}>Duplicate</button>}
                          </div>}
                        </div>
                      </div>}
                    </article>
                  );
                })}
              </div>

              {!offers.length && <div className="pkg-empty">
                <p>A package is built from your services, and you haven’t added one yet.</p>
                <Link href={routes.creatorServices}>Add a service first <ArrowRightIcon /></Link>
              </div>}
              {!locked && !!offers.length && (full ? <p className="apply-hint">You’ve added 30 packages, which is the most you can.</p> :
                <fieldset className="pkg-add" disabled={closed}>
                  {open ? <div className="pkg-picker" role="group" aria-labelledby="picker-title">
                    <div className="apply-label">
                      <h3 id="picker-title">{items.length ? "Which service is this package for?" : "Start with one of your services"}</h3>
                      {!!items.length && <button type="button" onClick={() => setPicking(false)}>Close</button>}
                    </div>
                    <div className="pkg-choices">
                      {offers.map((offer, index) => (
                        <button type="button" id={index ? undefined : "pkg-first"} key={offer.service}
                          aria-label={"Add a package for " + serviceName(offer.service, offers)} onClick={() => add(offer.service)}>
                          <i aria-hidden="true">+</i>
                          <span>
                            {serviceName(offer.service, offers)}
                            {Number(offer.min) > 0 && <small>{money(offer.min)}{offer.max ? "–" + money(offer.max) : " onwards"}</small>}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div> : <button type="button" className="apply-more"
                    onClick={() => offers.length === 1 ? add(offers[0]!.service) : setPicking(true)}>
                    <i aria-hidden="true">+</i> Add another package
                  </button>}
                </fieldset>)}
            </fieldset>
          </div>
          {!locked && <div className="apply-dock">
            <span className="apply-meter" aria-hidden="true"><i style={{ transform: `scaleX(${done})` }} /></span>
            <div className="apply-dock-inner">
              <div className="apply-info">
                <div className="apply-left" data-many>
                  {!items.length ? <strong>Packages are optional</strong> : lead ? <>
                    <strong>{left}<span className="apply-long">{left === 1 ? " thing" : " things"}</span> left</strong>
                    {items.length > 1 && <span className="apply-lead">{lead.title.trim() || "Untitled package"}:</span>}
                    {needed.slice(0, 3).map(check => <button type="button" key={check.field} disabled={closed}
                      onClick={() => jump(lead.id, `pkg-${lead.id}-${check.field === "service" && offers.some(offer => offer.service === lead.service) ? "card" : check.field}`)}>
                      {check.label}
                    </button>)}
                    {left > Math.min(3, needed.length) && <span className="apply-long">+{left - Math.min(3, needed.length)} more</span>}
                  </> : <strong>
                    <span className="apply-orb"><CheckIcon /></span>
                    {draft.complete && !dirty ? "Step complete" : "Ready to save and finish"}
                  </strong>}
                  {dirty && !saving && <span className="apply-unsaved">Unsaved<span className="apply-long"> changes</span></span>}
                </div>
                {error && <p role="alert" data-echo={echo || undefined}>{error}</p>}
                {conflict && <button type="button" className="apply-reload" onClick={() => window.location.reload()}>Reload saved draft</button>}
                <SaveStatus busy={saving ? "Saving…" : ""} notice={notice} />
              </div>
              <StepActions step="packages" busy={saving} disabled={closed} continueLabel={items.length ? undefined : "Skip packages"} />
            </div>
          </div>}
        </form>
      </>}
    </ApplicationShell>
  );
}
