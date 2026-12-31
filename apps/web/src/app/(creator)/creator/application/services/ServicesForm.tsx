"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { customServiceName, deliveryMethods, offerIssue, priceUnits, type CreatorOffer, type CreatorServices } from "@framesetu/operations-contracts";
import { artistGroups, serviceGroups, serviceName, serviceKey } from "@framesetu/contracts/catalogue";
import { distinctPlaces } from "@framesetu/contracts/locations";
import { AddPlace } from "../../../../../features/creator-application/AddPlace";
import { ApplicationShell } from "../../../../../features/creator-application/ApplicationShell";
import { Chips } from "../../../../../features/creator-application/Chips";
import { firstStop, goTo } from "../../../../../features/creator-application/entries";
import { describedBy, Field } from "../../../../../features/creator-application/Field";
import { SaveStatus, StepActions } from "../../../../../features/creator-application/StepActions";
import { creatorRequest } from "../../../../../features/creators/creatorRequest";
import { routes } from "../../../../../features/header/content";
import { ArrowRightIcon, CheckIcon, ChevronDownIcon, PinIcon, ShieldCheckIcon } from "../../../../../features/header/icons";
import { applicationTowns as towns } from "../../../../../features/locations/coverage";

/** Artist subcategories share a single top-level tab. */
const groups = [
  { key: "photo", label: "Photography", services: serviceGroups.Photographer, speciality: "e.g. Candid wedding stories",
    factors: ["Hours", "Travel", "Number of photos", "Album or prints", "Second photographer"] },
  { key: "film", label: "Films & Videography", services: serviceGroups.Filmmaker, speciality: "e.g. Short cinematic highlight films",
    factors: ["Hours", "Travel", "Crew size", "Editing time", "Drone shots"] },
  { key: "makeup", label: "Beauty & Makeup", services: serviceGroups["Makeup artist"], speciality: "e.g. Soft, long-lasting bridal looks",
    factors: ["Number of people", "Travel", "Trial session", "Products used", "Early start"] },
  ...artistGroups.map(group => ({
    ...group,
    speciality: group.key === "mehendi" ? "e.g. Fine bridal patterns and personalised motifs" : "e.g. Hand-painted portraits",
    factors: group.key === "mehendi" ? ["Design complexity", "Hands and feet", "Guests", "Travel"] :
      ["Materials", "Size", "Personalisation", "Delivery", "Travel"],
  })),
];
const artistKeys = artistGroups.map(group => group.key);
const tabs = [...groups.slice(0, 3), { key: "art", label: "Artists" }];
const rupees = new Intl.NumberFormat("en-IN");
/** The tab already names the family, so its tiles leave that word out: "Wedding", not "Wedding Photography". */
const shortName = (name: string) => name.replace(/ (Photography|Videography|Films|Videos|Makeup)$/, "").replace(/^Makeup /, "");

const specialityHint = "What makes your version of this service yours.";
const factorsHint = "Customers read this beside your price, so they know why a quote may differ.";
const availabilityHint = "A note only. It never reserves a date.";

const groupOf = (service: string) => groups.find(group => service.startsWith(group.key + ".")) ?? groups[0]!;
const priced = (offer: CreatorOffer) => Number(offer.min) > 0 && (!offer.max || Number(offer.max) > Number(offer.min));
const range = (offer: CreatorOffer) => offer.max
  ? `₹${rupees.format(Number(offer.min))}–₹${rupees.format(Number(offer.max))}`
  : `From ₹${rupees.format(Number(offer.min))}`;
const remoteOnly = (offer: CreatorOffer) => offer.delivery.length === 1 && offer.delivery[0] === "Remote";

/** The parts a service needs, in the order the server names what is wrong with it. */
function checksOf(offer: CreatorOffer) {
  return [
    { field: "speciality", label: "Speciality", ok: !!offer.speciality.trim() },
    { field: "min", label: "Price", ok: priced(offer) },
    { field: "delivery", label: "Delivery", ok: offer.delivery.length > 0 },
    { field: "towns", label: "Towns", ok: offer.towns.length > 0 || remoteOnly(offer) },
    { field: "factors", label: "Price factors", ok: !!offer.factors.trim() },
  ];
}

function CustomService({ family, offers, add }: {
  family: string;
  offers: CreatorOffer[];
  add: (id: string, name: string) => void;
}) {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  function propose() {
    const parsed = customServiceName.safeParse(value);
    if (!parsed.success) return setError("Enter a distinct service name using letters and numbers. Choose an existing service if it’s listed.");
    if (offers.some(item => item.customName && serviceKey(item.customName) === serviceKey(parsed.data))) {
      return setError("You’ve already added this service.");
    }
    if (offers.filter(item => item.customName).length >= 10) return setError("You can propose up to 10 services.");
    const key = Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, "0")).join("");
    add(family + ".custom." + key, parsed.data);
  }
  return (
    <details className="svc-custom">
      <summary>Service missing? Propose one</summary>
      <p className="apply-hint">Add it under {groupOf(family + ".").label}. The FrameSetu team will check the name before publication.</p>
      <div>
        <input type="text" aria-label="New service name" placeholder="Service name" maxLength={80} value={value}
          onChange={event => { setValue(event.target.value); setError(""); }}
          onKeyDown={event => {
            if (event.key === "Enter" && !event.nativeEvent.isComposing) {
              event.preventDefault();
              propose();
            }
          }} />
        <button type="button" onClick={propose}>Add service</button>
      </div>
      {error && <p className="apply-error" role="alert">{error}</p>}
    </details>
  );
}

function ServicesPreview({ offers }: { offers: CreatorOffer[] }) {
  return (
    <aside className="apply-sheet" aria-label="Service preview">
      <h2>Service preview</h2>
      {!offers.length && <p>Choose a service to see how its prices and coverage will appear on your profile.</p>}
      {offers.map(item => (
        <section key={item.service}>
          <h3>{serviceName(item.service, offers)}</h3>
          {item.customName && <p>Proposed service · For review</p>}
          {item.speciality && <p>{item.speciality}</p>}
          {priced(item) && <strong>{range(item)} <small>{item.unit}</small></strong>}
          {!!item.towns.length && <p className="svc-preview-towns"><PinIcon />{item.towns.join(", ")}</p>}
          {!!item.delivery.length && <p>{item.delivery.join(" · ")}</p>}
          {item.factors && <p>{item.factors}</p>}
          {item.availability && <p>{item.availability}</p>}
          {!offerIssue(item) && <span className="apply-sheet-ready"><CheckIcon /> Ready</span>}
        </section>
      ))}
      <p className="apply-sheet-private"><ShieldCheckIcon />Private draft. Availability notes never reserve a date.</p>
    </aside>
  );
}

function OfferFields({ offer, areas, coverage, attempted, change }: {
  offer: CreatorOffer;
  /** Every town that can be ticked. */
  areas: string[];
  /** The service areas saved with the business, offered again in one press. */
  coverage: string[];
  /** Finishing has been tried, so empty fields now say what they need. */
  attempted: boolean;
  change: (fields: Partial<CreatorOffer>) => void;
}) {
  const id = offer.service;
  const family = groupOf(id);
  // A range is judged once someone has moved past it, not while the higher figure is half typed.
  const [judged, setJudged] = useState(false);
  const specialityError = attempted && !offer.speciality.trim() ? "Describe your speciality." : "";
  const priceError = priced(offer) || !(attempted || (judged && offer.min && offer.max)) ? "" :
    "Enter a starting price above zero. The maximum must be higher or blank.";
  const deliveryError = attempted && !offer.delivery.length ? "Choose a delivery method." : "";
  const townsError = attempted && !offer.towns.length && !remoteOnly(offer) ? "Select a town for in-person work." : "";
  const factorsError = attempted && !offer.factors.trim() ? "Explain what changes the price." : "";
  const unused = coverage.filter(town => !offer.towns.includes(town));

  return (
    <>
      <Field id={id + "-speciality"} label="Speciality" tag="Required" hint={specialityHint} error={specialityError}
        valid={!!offer.speciality.trim()}>
        <input id={id + "-speciality"} type="text" maxLength={100} placeholder={family.speciality}
          aria-required="true" aria-invalid={!!specialityError} aria-describedby={describedBy(id + "-speciality", specialityHint, specialityError)}
          value={offer.speciality} onChange={event => change({ speciality: event.target.value })} />
      </Field>

      <div className="apply-group" role="group" aria-labelledby={id + "-price"} data-invalid={priceError ? "" : undefined}>
        <div className="apply-label">
          <h3 id={id + "-price"}>Starting price or range</h3>
          <small>Required</small>
        </div>
        <div className="svc-prices">
          {(["min", "max"] as const).map(field => (
            <div key={field}>
              <label htmlFor={`${id}-${field}`}>{field === "min" ? "Starting price" : "Maximum (optional)"}</label>
              <div className="apply-control apply-money">
                <span aria-hidden="true">₹</span>
                <input id={`${id}-${field}`} type="text" inputMode="numeric" maxLength={9} placeholder={field === "min" ? "e.g. 10000" : "e.g. 25000"}
                  aria-required={field === "min"} aria-invalid={!!priceError} aria-describedby={id + "-price-note"} value={offer[field]}
                  onChange={event => change({ [field]: event.target.value.replace(/\D/g, "") })}
                  onBlur={field === "max" ? () => setJudged(true) : undefined} />
              </div>
            </div>
          ))}
        </div>
        <p className={priceError ? "apply-error" : "apply-hint"} id={id + "-price-note"}>
          {priceError || (priced(offer) ? <>Customers see <strong>{range(offer)}</strong> {offer.unit}.</> :
            "Leave the maximum blank to show a starting price. Confirm the final amount in a private quote.")}
        </p>
      </div>

      <div className="apply-group" role="radiogroup" aria-labelledby={id + "-unit"}>
        <div className="apply-label"><h3 id={id + "-unit"}>Price unit</h3></div>
        <Chips options={priceUnits} selected={[offer.unit]} single={id + "-unit"} onToggle={unit => change({ unit })} />
      </div>

      <div>
        <Field id={id + "-factors"} label="What changes the price?" tag="Required" hint={factorsHint} error={factorsError}
          valid={!!offer.factors.trim()}>
          <input id={id + "-factors"} type="text" maxLength={300} placeholder="e.g. Hours, crew size and travel"
            aria-required="true" aria-invalid={!!factorsError} aria-describedby={describedBy(id + "-factors", factorsHint, factorsError)}
            value={offer.factors} onChange={event => change({ factors: event.target.value })} />
        </Field>
        <div className="apply-ideas">
          {family.factors.map(word => (
            <button type="button" key={word} aria-label={"Add " + word}
              disabled={offer.factors.toLowerCase().includes(word.toLowerCase())}
              onClick={() => change({ factors: (offer.factors.trim() ? `${offer.factors.trim()}, ${word.toLowerCase()}` : word).slice(0, 300) })}>
              {word}
            </button>
          ))}
        </div>
      </div>

      <div className="apply-group" role="group" aria-labelledby={id + "-deliver"} data-invalid={deliveryError ? "" : undefined}>
        <div className="apply-label">
          <h3 id={id + "-deliver"}>How you deliver</h3>
          <small>Required</small>
        </div>
        <p className="apply-hint">Tick every way you take this work.</p>
        <Chips options={deliveryMethods} selected={offer.delivery} first={id + "-delivery"}
          onToggle={(method, on) => change({ delivery: on ? [...offer.delivery, method] : offer.delivery.filter(item => item !== method) })} />
        {deliveryError && <p className="apply-error" role="alert">{deliveryError}</p>}
      </div>

      <div className="apply-group" role="group" aria-labelledby={id + "-served"} data-invalid={townsError ? "" : undefined}>
        <div className="apply-label">
          <h3 id={id + "-served"}>{remoteOnly(offer) ? "Towns served (optional)" : "Towns served"}</h3>
          <small>{offer.towns.length ? offer.towns.length + " selected" : remoteOnly(offer) ? "Optional" : "Required"}</small>
        </div>
        <p className="apply-hint">Where you take bookings for this service.</p>
        <div className="apply-quick">
          {!!unused.length && offer.towns.length + unused.length <= 30 &&
            <button type="button" className="apply-suggest" onClick={() => change({ towns: [...offer.towns, ...unused] })}>
              <PinIcon /> Use my service areas ({coverage.length})
            </button>}
          <button type="button" disabled={!offer.towns.length} onClick={() => change({ towns: [] })}>Clear</button>
        </div>
        <Chips options={areas} selected={offer.towns} first={id + "-towns"}
          onToggle={(town, on) => change({ towns: on ? [...offer.towns, town] : offer.towns.filter(item => item !== town) })} />
        <AddPlace label="Add a town or locality" options={areas} selected={offer.towns}
          onAdd={town => change({ towns: [...offer.towns, town] })} />
        {townsError && <p className="apply-error" role="alert">{townsError}</p>}
      </div>

      <Field id={id + "-availability"} label="Availability note" tag="Optional" hint={availabilityHint}>
        <textarea id={id + "-availability"} rows={2} maxLength={300} value={offer.availability}
          aria-describedby={describedBy(id + "-availability", availabilityHint)}
          placeholder="e.g. Weekend slots fill up two months ahead" onChange={event => change({ availability: event.target.value })} />
      </Field>
    </>
  );
}

export function ServicesForm({ initial, coverage, scope, prepared, locked }: {
  initial?: CreatorServices;
  coverage: string[];
  scope: string;
  prepared?: string[];
  /** The application is with the reviewers, and the server refuses every save until it is withdrawn. */
  locked: boolean;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState(initial);
  const [offers, setOffers] = useState(initial?.offers ?? []);
  // Opens on the first service that still needs something.
  const [active, setActive] = useState(() => (initial?.offers.find(item => offerIssue(item)) ?? initial?.offers[0])?.service);
  const [picking, setPicking] = useState(false);
  const [family, setFamily] = useState(() => groupOf(initial?.offers[0]?.service ?? "photo."));
  const [removed, setRemoved] = useState<{ offer: CreatorOffer; index: number }>();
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
  const dirty = !!draft && JSON.stringify(draft.offers) !== JSON.stringify(offers);
  const areas = distinctPlaces([...towns, ...coverage, ...offers.flatMap(item => item.towns)]);
  const open = picking || !offers.length;

  const unfinished = offers.filter(item => offerIssue(item));
  // The bar speaks about the open service while it needs something, and otherwise about the first that does.
  const lead = unfinished.find(item => item.service === active) ?? unfinished[0];
  const needed = lead ? checksOf(lead).filter(check => !check.ok) : [];
  const left = offers.length ? offers.reduce((sum, item) => sum + checksOf(item).filter(check => !check.ok).length, 0) : 1;
  const done = offers.length ? 1 - left / (offers.length * 5) : 0;

  // A field inside a card that is still closed can only be reached once the card has been drawn.
  useEffect(() => {
    if (!jumpTo.current) return;
    goTo(jumpTo.current);
    jumpTo.current = "";
  });

  function jump(service: string, id: string) {
    if (active === service) goTo(id);
    else {
      jumpTo.current = id;
      setActive(service);
    }
  }

  function update(next: CreatorOffer[]) {
    setOffers(next);
    setNotice("");
    if (!conflict) setError("");
  }

  function add(service: string, customName?: string) {
    const unit = service === "makeup.training" ? "per course" : service.startsWith("makeup.") ? "per look" :
      service.startsWith("mehendi.") ? "per hand" : service.startsWith("art.") ? "per item" : "per event";
    update([...offers, { service, customName, speciality: "", min: "", max: "", unit, delivery: [],
      towns: [...coverage], factors: "", availability: "" }]);
    setPicking(false);
    setRemoved(undefined);
    setAttempted(false);
    setActive(service);
    jumpTo.current = firstStop(service + "-speciality", service + "-card");
  }

  function remove(service: string) {
    const index = offers.findIndex(item => item.service === service);
    const remaining = offers.filter(item => item.service !== service);
    setRemoved({ offer: offers[index]!, index });
    update(remaining);
    setActive(remaining.find(item => offerIssue(item))?.service);
  }

  function undo() {
    if (!removed || offers.some(item => item.service === removed.offer.service)) return;
    const next = [...offers];
    next.splice(removed.index, 0, removed.offer);
    update(next);
    setActive(removed.offer.service);
    setRemoved(undefined);
  }

  function finishCard(service: string) {
    const next = offers.find(item => item.service !== service && offerIssue(item));
    if (next) jumpTo.current = next.service + "-card";
    setActive(next?.service);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft || closed) return;
    // Save draft, Save & continue, or the leave dialog's own save, which says where to go afterwards.
    const button = (event.nativeEvent as SubmitEvent).submitter;
    const finish = button?.getAttribute("value") === "continue";
    const to = finish ? routes.creatorPackages : button?.dataset.to;
    const incomplete = offers.find(item => offerIssue(item));
    if (finish && (!offers.length || incomplete)) {
      setAttempted(true);
      setNotice("");
      setEcho(!!incomplete);
      setError(incomplete ? serviceName(incomplete.service, offers) + " · " + offerIssue(incomplete) : "Add at least one service.");
      if (incomplete) jump(incomplete.service, `${incomplete.service}-${checksOf(incomplete).find(check => !check.ok)!.field}`);
      else goTo("svc-first");
      return;
    }
    setPending(true);
    setEcho(false);
    setError("");
    setNotice("");
    const result = await creatorRequest({ action: "saveServices", scope, revision: draft.revision, offers });
    setPending(false);
    if (result.status === "expired" || result.status === "guest" || result.status === "conflict") {
      setConflict(true);
      setError(result.status === "conflict" ? "A newer draft was saved elsewhere. Reload to see it." : "Your session changed. Sign in again to continue.");
      return;
    }
    if (result.status !== "signedIn" || !result.services) {
      setError("Your services couldn’t be saved. Check the details and try again.");
      return;
    }
    setDraft(result.services);
    setOffers(result.services.offers);
    setRemoved(undefined);
    setAttempted(false);
    router.refresh();
    if (to && (!finish || result.services.complete)) startLeaving(() => router.push(to));
    else setNotice(result.services.complete ? "Services & coverage complete." : "Draft saved. You can continue later.");
  }

  return (
    <ApplicationShell step="services" title="Services" accent="& coverage"
      intro="What you offer, roughly what it costs and where you’ll do it."
      prepared={prepared && (draft?.complete ? [...prepared, "services"] : prepared.filter(id => id !== "services"))}
      dirty={dirty} busy={saving} saveForm={conflict || locked ? undefined : "apply-form"}
      preview={draft && <ServicesPreview offers={offers} />} previewName="services"
      note={<>
        <ShieldCheckIcon />
        <h2>How prices work</h2>
        <p>Customers see your starting price or estimated range. You confirm the final price in a private quote.</p>
      </>}>
      {!draft ? (
        <p role="alert">Your draft is unavailable. <button type="button" onClick={() => window.location.reload()}>Try again</button></p>
      ) : <>
        {locked && <div className="apply-locked">
          <span>Your application is locked for review. Withdraw it first to make changes.</span>
          <Link href={routes.creatorReview}>View submission <ArrowRightIcon /></Link>
        </div>}
        <form id="apply-form" method="post" noValidate onSubmit={save}>
          <div className="apply-card svc">
            <fieldset className="apply-section">
              <legend>Your services</legend>
              <p className="apply-hint svc-intro">Add each service separately. Include a starting price and an optional maximum.</p>

              {removed && <div className="apply-undo" role="status">
                <span>Removed {serviceName(removed.offer.service, [removed.offer])}.</span>
                <button type="button" disabled={closed} onClick={undo}>Undo</button>
              </div>}

              <div className="apply-entries">
                {offers.map((item, index) => {
                  const shown = active === item.service;
                  const issue = offerIssue(item);
                  return (
                    <article className="apply-entry" id={item.service + "-card"} key={item.service}
                      data-open={shown || undefined} data-ready={!issue || undefined}>
                      <h3>
                        <button type="button" className="apply-entry-head" aria-expanded={shown} aria-controls={item.service + "-body"}
                          onClick={() => setActive(shown ? undefined : item.service)}>
                          <span className="apply-entry-mark" aria-hidden="true">{issue ? index + 1 : <CheckIcon />}</span>
                          <span className="apply-entry-title">
                            <strong>{serviceName(item.service, offers)}{item.customName && " · For review"}</strong>
                            <small>{issue ? "Incomplete · " + issue : `Ready · ${range(item)} ${item.unit}`}</small>
                          </span>
                          <ChevronDownIcon />
                        </button>
                      </h3>
                      {shown && <div className="apply-entry-body" id={item.service + "-body"}>
                        <fieldset className="apply-entry-fields" disabled={closed}>
                          <OfferFields offer={item} areas={areas} coverage={coverage} attempted={attempted}
                            change={fields => update(offers.map(other => other.service === item.service ? { ...item, ...fields } : other))} />
                        </fieldset>
                        <div className="apply-entry-foot">
                          <button type="button" className="apply-entry-done" onClick={() => finishCard(item.service)}>
                            {unfinished.some(other => other.service !== item.service) ? "Next service" : "Close"}
                          </button>
                          {!locked && <button type="button" className="apply-entry-remove" disabled={closed} onClick={() => remove(item.service)}>Remove service</button>}
                        </div>
                      </div>}
                    </article>
                  );
                })}
              </div>

              {!locked && <fieldset className="svc-add" disabled={closed}>
                {open ? <div className="svc-picker" role="group" aria-labelledby="picker-title">
                  <div className="apply-label">
                    <h3 id="picker-title">{offers.length ? "Add another service" : "Add your first service"}</h3>
                    {!!offers.length && <button type="button" onClick={() => setPicking(false)}>Close</button>}
                  </div>
                  <div className="svc-tabs">
                    {tabs.map((group, index) => (
                      <button type="button" id={index ? undefined : "svc-first"} key={group.key}
                        aria-pressed={family.key === group.key || (group.key === "art" && artistKeys.includes(family.key))}
                        onClick={() => setFamily(groups.find(item => item.key === group.key)!)}>{group.label}</button>
                    ))}
                  </div>
                  {artistKeys.includes(family.key) && <div className="svc-subcategories">
                    <label htmlFor="artist-group">Artist subcategory</label>
                    <select id="artist-group" value={family.key} onChange={event => setFamily(groups.find(group => group.key === event.target.value)!)}>
                      {artistGroups.map(group => <option key={group.key} value={group.key}>{group.label}</option>)}
                    </select>
                  </div>}
                  <div className="svc-options">
                    {family.services.map(({ id, name }) => {
                      const added = offers.some(item => item.service === id);
                      return (
                        <button type="button" key={id} data-added={added || undefined} aria-label={(added ? "Edit " : "Add ") + name}
                          onClick={() => {
                            if (!added) return add(id);
                            setPicking(false);
                            jump(id, id + "-card");
                          }}>
                          <i aria-hidden="true">{added ? <CheckIcon /> : "+"}</i>
                          {artistKeys.includes(family.key) ? name : shortName(name)}
                        </button>
                      );
                    })}
                  </div>
                  <CustomService key={family.key} family={family.key} offers={offers} add={add} />
                </div> : <button type="button" className="apply-more" onClick={() => setPicking(true)}>
                  <i aria-hidden="true">+</i> Add another service
                </button>}
              </fieldset>}
            </fieldset>
          </div>
          {!locked && <div className="apply-dock">
            <span className="apply-meter" aria-hidden="true"><i style={{ transform: `scaleX(${done})` }} /></span>
            <div className="apply-dock-inner">
              <div className="apply-info">
                <div className="apply-left" data-many>
                  {left ? <>
                    <strong>{left}<span className="apply-long">{left === 1 ? " thing" : " things"}</span> left</strong>
                    {!lead ? <button type="button" disabled={closed} onClick={() => goTo("svc-first")}>Add a service</button> : <>
                      {offers.length > 1 && <span className="apply-lead">{serviceName(lead.service, offers)}:</span>}
                      {needed.slice(0, 3).map(check => <button type="button" key={check.field} disabled={closed}
                        onClick={() => jump(lead.service, `${lead.service}-${check.field}`)}>{check.label}</button>)}
                      {left > Math.min(3, needed.length) && <span className="apply-long">+{left - Math.min(3, needed.length)} more</span>}
                    </>}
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
              <StepActions step="services" busy={saving} disabled={closed} />
            </div>
          </div>}
        </form>
      </>}
    </ApplicationShell>
  );
}
