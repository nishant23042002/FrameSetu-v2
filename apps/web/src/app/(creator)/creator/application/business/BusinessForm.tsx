"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type DragEvent, type FormEvent } from "react";
import { businessComplete, businessImageLimit, creatorBusinessFields, type CreatorBusiness, type CreatorBusinessFields } from "@framesetu/operations-contracts";
import { ApplicationShell } from "../../../../../features/creator-application/ApplicationShell";
import { Chips } from "../../../../../features/creator-application/Chips";
import { describedBy, Field } from "../../../../../features/creator-application/Field";
import { SaveStatus, StepActions } from "../../../../../features/creator-application/StepActions";
import { creatorRequest } from "../../../../../features/creators/creatorRequest";
import { routes } from "../../../../../features/header/content";
import { ArrowRightIcon, CameraIcon, CheckIcon, ChevronDownIcon, PinIcon, ShieldCheckIcon } from "../../../../../features/header/icons";
import { applicationTowns as towns } from "../../../../../features/locations/coverage";
import { distinctPlaces, placeKey } from "@framesetu/contracts/locations";
import { AddPlace } from "../../../../../features/creator-application/AddPlace";

type Photo = "portrait" | "cover";
const photos = {
  portrait: { label: "Portrait or logo", tip: "Shown in a circle, so keep your face or logo in the middle." },
  cover: { label: "Cover photo", tip: "Your best wide shot. It runs across the top of your profile." },
};

const nameHint = "Customers see this name on your profile.";
const contactHint = "The person we should ask for. Customers never see it.";
const baseHint = "Where you usually set out from.";
const introHint = "Say what you make, who it’s for and how you like to work. Customers read this first.";

function fieldsOf({ name, contact, kind, base, coverage, introduction, portrait, cover, secondaryBases }: CreatorBusiness): CreatorBusinessFields {
  return { name, contact, kind, base, coverage, introduction, portrait, cover, secondaryBases: secondaryBases ?? [] };
}

/** Field by field, so two large photos are never turned into one long string on every keystroke. */
function same(a: CreatorBusinessFields, b: CreatorBusinessFields) {
  return (Object.keys(a) as (keyof CreatorBusinessFields)[]).every(key => {
    const left = a[key], right = b[key];
    return Array.isArray(left) ? Array.isArray(right) && left.length === right.length && left.every((item, i) => item === right[i]) : left === right;
  });
}

function contactProblem(value: string) {
  return /^[\p{L}\p{M} .’'-]*$/u.test(value.trim()) ? "" : "Use letters, spaces, hyphens or apostrophes for the name.";
}

/** What still stands between this step and done, each pointing at the field that fixes it. */
function missingFrom(fields: CreatorBusinessFields) {
  return [
    { id: "business-name", label: "Business name", missing: !fields.name.trim() },
    { id: "business-contact", label: "Contact", missing: !/\p{L}/u.test(fields.contact) || !!contactProblem(fields.contact) },
    { id: "business-base", label: "Town", missing: !fields.base },
    { id: "business-coverage", label: "Service area", missing: !fields.coverage.length },
    { id: "business-introduction", label: "Introduction", missing: !fields.introduction.trim() },
    { id: "business-portrait", label: "Portrait", missing: !fields.portrait },
    { id: "business-cover", label: "Cover photo", missing: !fields.cover },
  ].filter(item => item.missing);
}

function goTo(id: string) {
  const field = document.getElementById(id);
  if (!field) return;
  field.focus({ preventScroll: true });
  field.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}

function ProfilePreview({ fields }: { fields: CreatorBusinessFields }) {
  const name = fields.name.trim();
  const introduction = fields.introduction.trim();
  return (
    <aside className="biz-preview" aria-label="Profile preview">
      <div className="biz-preview-cover">
        {fields.cover && <Image src={fields.cover} fill unoptimized alt="Cover preview" />}
        <span>Profile preview</span>
      </div>
      <div className="biz-preview-copy">
        <div className="biz-preview-portrait">
          {fields.portrait ? <Image src={fields.portrait} fill unoptimized alt="Portrait or logo preview" /> : <CameraIcon />}
        </div>
        <h2 data-empty={!name || undefined}>{name || "Your business name"}</h2>
        <p className="biz-preview-town"><PinIcon />{fields.base || "Primary town"} · {fields.kind === "studio" ? "Studio" : "Individual"}</p>
        <p data-empty={!introduction || undefined}>{introduction || "Tell customers about your work and what makes your approach personal."}</p>
        {!!fields.secondaryBases?.length && <p>Also based in {fields.secondaryBases.join(", ")}</p>}
        {fields.coverage.length > 0 && <p>Serving {fields.coverage.join(", ")}</p>}
        <p className="biz-preview-private"><ShieldCheckIcon />Private draft. Only your public details appear here.</p>
      </div>
    </aside>
  );
}

export function BusinessForm({ initial, scope, prepared, locked }: {
  initial?: CreatorBusiness;
  scope: string;
  prepared?: string[];
  /** The application is with the reviewers, and the server refuses every save until it is withdrawn. */
  locked: boolean;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState(initial);
  const [fields, setFields] = useState(initial && fieldsOf(initial));
  const [pending, setPending] = useState(false);
  // Stays true until the next page is on screen, so a second click has nothing to land on.
  const [leaving, startLeaving] = useTransition();
  const [reading, setReading] = useState<Photo>();
  const [over, setOver] = useState<Photo>();
  const [photoError, setPhotoError] = useState<Partial<Record<Photo, string>>>({});
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [conflict, setConflict] = useState(false);
  // Set when the message below the list only repeats what the fields already say.
  const [echo, setEcho] = useState(false);
  const [touched, setTouched] = useState({ contact: false });
  const [attempted, setAttempted] = useState(false);
  const saving = pending || leaving;
  const busy = saving || !!reading;
  const closed = busy || conflict || locked;
  const dirty = !!draft && !!fields && !same(fieldsOf(draft), fields);
  const missing = fields ? missingFrom(fields) : [];
  const done = (7 - missing.length) / 7;

  /** A field speaks up once finishing the step has been tried. */
  const wanted = (id: string, message: string) => attempted && missing.some(item => item.id === id) ? message : "";
  const nameError = wanted("business-name", "Enter your public business name.");
  const contactError = !fields || !(touched.contact || attempted) ? "" :
    contactProblem(fields.contact) || wanted("business-contact", "Enter the contact person’s name.");
  const baseError = wanted("business-base", "Choose your primary town.");
  const coverageError = wanted("business-coverage", "Select at least one service area.");
  const options = distinctPlaces([...towns, fields?.base ?? "", ...(fields?.coverage ?? []), ...(fields?.secondaryBases ?? [])]);

  function setBase(base: string) {
    change({ base, secondaryBases: fields?.secondaryBases?.filter(town => placeKey(town) !== placeKey(base)) });
  }
  const introError = wanted("business-introduction", "Write a short introduction.");

  function change(update: Partial<CreatorBusinessFields>) {
    setFields(current => current && { ...current, ...update });
    setNotice("");
    if (!conflict) setError("");
  }

  function photoProblem(key: Photo, message: string) {
    setPhotoError(current => ({ ...current, [key]: message }));
  }

  async function upload(key: Photo, file?: File) {
    if (!file || closed) return;
    photoProblem(key, "");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > businessImageLimit) {
      photoProblem(key, "Choose a JPG, PNG or WebP image up to 3 MB.");
      return;
    }
    setReading(key);
    try {
      const reader = new FileReader();
      const data = await new Promise<string>((resolve, reject) => {
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      change({ [key]: data });
    } catch {
      photoProblem(key, "This photo couldn’t be read. Choose a different file.");
    } finally {
      setReading(undefined);
    }
  }

  function drag(key: Photo) {
    return {
      onDragOver: (event: DragEvent) => {
        if (!event.dataTransfer.types.includes("Files")) return;
        // Without this the browser would leave the page to open the file.
        event.preventDefault();
        if (!closed) setOver(key);
      },
      onDragLeave: (event: DragEvent) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(undefined);
      },
      onDrop: (event: DragEvent) => {
        event.preventDefault();
        setOver(undefined);
        void upload(key, event.dataTransfer.files[0]);
      },
    };
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft || !fields || closed) return;
    // Save draft, Save & continue, or the leave dialog's own save, which says where to go afterwards.
    const button = (event.nativeEvent as SubmitEvent).submitter;
    const finish = button?.getAttribute("value") === "continue";
    const to = finish ? routes.creatorServices : button?.dataset.to;
    const parsed = creatorBusinessFields.safeParse(fields);
    if (!parsed.success || (finish && !businessComplete(parsed.data))) {
      if (finish) setAttempted(true);
      setTouched({ contact: true });
      setNotice("");
      setEcho(true);
      setError(!parsed.success
        ? "Check the contact name and image formats. Use letters, spaces, hyphens or apostrophes for the name."
        : "Fill in the business name, contact, town and introduction. Select a service area and add both images.");
      goTo(!parsed.success ? "business-contact" : missing[0]?.id ?? "business-name");
      return;
    }
    setPending(true);
    setEcho(false);
    setError("");
    setNotice("");
    const result = await creatorRequest({ action: "saveBusiness", scope, revision: draft.revision, fields: parsed.data });
    setPending(false);
    if (result.status === "expired" || result.status === "guest" || result.status === "conflict") {
      setConflict(true);
      setError(result.status === "conflict" ? "A newer draft was saved elsewhere. Reload to see it." : "Your session changed. Sign in again to continue.");
      return;
    }
    if (result.status !== "signedIn" || !result.business) {
      setError(result.status === "invalid" ? "Choose readable, still images in JPG, PNG or WebP format." : "Your changes couldn’t be saved. Try again.");
      return;
    }
    setFields(fieldsOf(result.business));
    setDraft(result.business);
    setAttempted(false);
    router.refresh();
    if (to && (!finish || result.business.complete)) startLeaving(() => router.push(to));
    else setNotice(result.business.complete ? "Business identity complete." : "Draft saved. You can continue later.");
  }

  function photo(key: Photo) {
    const value = fields![key];
    const { label, tip } = photos[key];
    const message = photoError[key] || wanted("business-" + key, key === "portrait" ? "Add a portrait or logo." : "Add a cover photo.");
    return (
      <div className="biz-photo" data-kind={key} data-filled={value ? "" : undefined}
        data-over={over === key || undefined} data-invalid={message ? "" : undefined} {...drag(key)}>
        <label className="biz-drop">
          {value && <span className="biz-shot"><Image src={value} fill unoptimized alt="" /></span>}
          <span className="biz-drop-copy">
            {reading === key ? <span className="press-loader" aria-hidden="true" /> : <CameraIcon />}
            <strong>{value ? "Replace " + label.toLowerCase() : label}</strong>
            <small>Drop a photo here or browse</small>
          </span>
          <input id={"business-" + key} type="file" accept="image/jpeg,image/png,image/webp"
            aria-describedby={message ? `business-${key}-tip business-${key}-error` : `business-${key}-tip`}
            onChange={event => {
              void upload(key, event.target.files?.[0]);
              event.target.value = "";
            }} />
        </label>
        <div className="biz-photo-meta">
          <p id={`business-${key}-tip`}>{tip}</p>
          {value && <button type="button" aria-label={"Remove " + label} onClick={() => { photoProblem(key, ""); change({ [key]: "" }); }}>Remove</button>}
        </div>
        {message && <p className="apply-error" id={`business-${key}-error`} role="alert">{message}</p>}
      </div>
    );
  }

  return (
    <ApplicationShell step="business" title="Business" accent="identity"
      intro="The name, places and photos customers will meet first."
      prepared={prepared && (draft?.complete ? [...prepared, "business"] : prepared.filter(id => id !== "business"))}
      dirty={dirty} busy={busy} saveForm={conflict || locked ? undefined : "apply-form"}
      preview={fields && <ProfilePreview fields={fields} />}
      note={<>
        <ShieldCheckIcon />
        <h2>What stays private</h2>
        <p>Your contact name is for FrameSetu only. Your business name, towns, introduction and photos appear on your profile once it is approved.</p>
      </>}>
      {!draft || !fields ? (
        <p role="alert">Your draft is unavailable. <button type="button" onClick={() => window.location.reload()}>Try again</button></p>
      ) : <>
        {locked && <div className="apply-locked">
          <span>Your application is locked for review. Withdraw it first to make changes.</span>
          <Link href={routes.creatorReview}>View submission <ArrowRightIcon /></Link>
        </div>}
        <form id="apply-form" method="post" noValidate onSubmit={save}>
          <fieldset className="apply-card biz" disabled={closed}>
            <fieldset className="apply-section">
              <legend>Your business</legend>
              <div className="apply-segment">
                {(["individual", "studio"] as const).map(kind => (
                  <label key={kind}>
                    <input type="radio" name="kind" checked={fields.kind === kind} onChange={() => change({ kind })} />
                    {kind === "individual" ? "Individual" : "Studio"}
                  </label>
                ))}
              </div>
              <div className="apply-fields">
                <Field id="business-name" label="Public business name" tag="Required" hint={nameHint} error={nameError}
                  valid={!!fields.name.trim()}>
                  <input id="business-name" type="text" autoComplete="organization" maxLength={90} placeholder="Name of your studio or practice"
                    aria-required="true" aria-invalid={!!nameError} aria-describedby={describedBy("business-name", nameHint, nameError)}
                    value={fields.name} onChange={event => change({ name: event.target.value })} />
                </Field>
                <Field id="business-contact" label="Owner or authorised contact" tag="Required, private" hint={contactHint} error={contactError}
                  valid={/\p{L}/u.test(fields.contact) && !contactProblem(fields.contact)}>
                  <input id="business-contact" type="text" autoComplete="name" maxLength={80} placeholder="Their full name"
                    aria-required="true" aria-invalid={!!contactError} aria-describedby={describedBy("business-contact", contactHint, contactError)}
                    value={fields.contact} onChange={event => change({ contact: event.target.value })}
                    onBlur={() => setTouched({ contact: true })} />
                </Field>
              </div>
            </fieldset>

            <fieldset className="apply-section">
              <legend>Where you work</legend>
              <Field id="business-base" label="Primary town" tag="Required" hint={baseHint} error={baseError}>
                <select id="business-base" aria-required="true" aria-invalid={!!baseError}
                  aria-describedby={describedBy("business-base", baseHint, baseError)} value={fields.base}
                  onChange={event => setBase(event.target.value)}>
                  <option value="">Choose a town</option>
                  {options.map(town => <option key={town}>{town}</option>)}
                </select>
                <ChevronDownIcon />
              </Field>

              <AddPlace label="Primary town missing?" options={options} selected={[fields.base]} onAdd={setBase} />
              <div className="apply-group biz-areas" role="group" aria-labelledby="areas-title" aria-describedby="areas-hint" data-invalid={coverageError ? "" : undefined}>
                <div className="apply-label">
                  <h3 id="areas-title">Service areas</h3>
                  <small>{fields.coverage.length ? fields.coverage.length + " selected" : "Required"}</small>
                </div>
                <p className="apply-hint" id="areas-hint">Choose the towns, villages and localities you serve.</p>
                <div className="apply-quick">
                  {fields.base && !fields.coverage.includes(fields.base) &&
                    <button type="button" className="apply-suggest" onClick={() => change({ coverage: [fields.base, ...fields.coverage] })}>
                      <PinIcon /> Add {fields.base}, your primary town
                    </button>}
                  <button type="button" disabled={options.every(town => fields.coverage.includes(town)) || options.length > 30}
                    onClick={() => change({ coverage: options })}>Select all</button>
                  <button type="button" disabled={!fields.coverage.length} onClick={() => change({ coverage: [] })}>Clear</button>
                </div>
                <Chips options={options} selected={fields.coverage} first="business-coverage"
                  onToggle={(town, on) => change({ coverage: on ? [...fields.coverage, town] : fields.coverage.filter(value => value !== town) })} />
                <AddPlace label="Add another service area" options={options} selected={fields.coverage}
                  onAdd={town => change({ coverage: [...fields.coverage, town] })} />
                {coverageError && <p className="apply-error" role="alert">{coverageError}</p>}
              </div>

              <details className="biz-more">
                <summary>
                  <span>Additional bases<small>Do you also set out from another town?</small></span>
                  <em>Optional · {fields.secondaryBases?.length ?? 0} selected</em>
                  <ChevronDownIcon />
                </summary>
                <Chips options={options.filter(town => town !== fields.base)} selected={fields.secondaryBases ?? []}
                  onToggle={(town, on) => change({
                    secondaryBases: on ? [...(fields.secondaryBases ?? []), town] : fields.secondaryBases?.filter(value => value !== town),
                  })} />
                <AddPlace label="Add another base" options={options} selected={[...(fields.secondaryBases ?? []), fields.base]}
                  onAdd={town => change({ secondaryBases: [...(fields.secondaryBases ?? []), town] })} />
              </details>
            </fieldset>

            <fieldset className="apply-section">
              <legend>Introduce your work</legend>
              <Field id="business-introduction" label="Introduction" tag={`${fields.introduction.length}/500`} hint={introHint} error={introError}>
                <textarea id="business-introduction" rows={5} maxLength={500} aria-required="true" aria-invalid={!!introError}
                  aria-describedby={describedBy("business-introduction", introHint, introError)} value={fields.introduction}
                  onChange={event => change({ introduction: event.target.value })} placeholder="Describe your work and the clients you serve." />
              </Field>
            </fieldset>

            <fieldset className="apply-section">
              <legend>Profile images</legend>
              <p className="apply-hint biz-formats">JPG, PNG or WebP, up to 3 MB each.</p>
              <div className="biz-photos">
                {photo("portrait")}
                {photo("cover")}
              </div>
            </fieldset>
          </fieldset>
          {!locked && <div className="apply-dock">
            <span className="apply-meter" aria-hidden="true"><i style={{ transform: `scaleX(${done})` }} /></span>
            <div className="apply-dock-inner">
              <div className="apply-info">
                <div className="apply-left" data-many>
                  {missing.length ? <>
                    <strong>{missing.length}<span className="apply-long">{missing.length === 1 ? " thing" : " things"}</span> left</strong>
                    {/* Seven would crowd the bar, so it names the next few and counts the rest. */}
                    {missing.slice(0, 3).map(item => <button type="button" key={item.id} disabled={busy || conflict} onClick={() => goTo(item.id)}>{item.label}</button>)}
                    {missing.length > 3 && <span className="apply-long apply-rest">+{missing.length - 3} more</span>}
                  </> : <strong>
                    <span className="apply-orb"><CheckIcon /></span>
                    {draft.complete && !dirty ? "Step complete" : "Ready to save and finish"}
                  </strong>}
                  {dirty && !saving && <span className="apply-unsaved">Unsaved<span className="apply-long"> changes</span></span>}
                </div>
                {error && <p role="alert" data-echo={echo || undefined}>{error}</p>}
                {conflict && <button type="button" className="apply-reload" onClick={() => window.location.reload()}>Reload saved draft</button>}
                <SaveStatus busy={reading ? "Reading photo…" : saving ? "Saving…" : ""} notice={notice} />
              </div>
              <StepActions step="business" busy={saving} disabled={busy || conflict} />
            </div>
          </div>}
        </form>
      </>}
    </ApplicationShell>
  );
}
