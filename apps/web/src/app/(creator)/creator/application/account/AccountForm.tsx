"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { creatorAccountFields, creatorPolicyVersion, type CreatorAccount, type CreatorAccountFields } from "@framesetu/operations-contracts";
import { ApplicationShell } from "../../../../../features/creator-application/ApplicationShell";
import { describedBy, Field } from "../../../../../features/creator-application/Field";
import { SaveStatus, StepActions } from "../../../../../features/creator-application/StepActions";
import { creatorRequest } from "../../../../../features/creators/creatorRequest";
import { routes } from "../../../../../features/header/content";
import { ArrowRightIcon, ArrowUpRightIcon, CheckIcon, PhoneIcon, ShieldCheckIcon } from "../../../../../features/header/icons";

const nameHint = "Your own name. You’ll choose a public business name in the next step.";
const recoveryHint = "For a future recovery review. Saving this contact does not verify it or grant access.";

function fieldsOf({ name, email, language, terms, privacy, recovery }: CreatorAccount): CreatorAccountFields {
  return { name, email, language, terms, privacy, recovery: recovery ?? "" };
}

function nameProblem(value: string) {
  const name = value.trim();
  if (!name || (/^[\p{L}\p{M} .’'-]+$/u.test(name) && /\p{L}/u.test(name))) return "";
  return "Use letters, spaces, periods, apostrophes or hyphens in your name.";
}

function emailProblem(value: string) {
  return creatorAccountFields.shape.email.safeParse(value.trim()).success ? "" :
    "Enter a full email address, like you@example.com, or leave it blank.";
}

/** What still stands between this step and done, each pointing at the field that fixes it. */
function missingFrom(fields: CreatorAccountFields) {
  return [
    { id: "creator-name", label: "Full name", missing: !fields.name.trim() || !!nameProblem(fields.name) },
    { id: "creator-email", label: "Email", missing: !!emailProblem(fields.email) },
    { id: "creator-terms", label: "Terms", missing: !fields.terms },
    { id: "creator-privacy", label: "Privacy", missing: !fields.privacy },
  ].filter(item => item.missing);
}

function goTo(id: string) {
  const field = document.getElementById(id);
  if (!field) return;
  field.focus({ preventScroll: true });
  field.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}

export function AccountForm({ initial, scope, prepared, locked }: {
  initial?: CreatorAccount;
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
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [conflict, setConflict] = useState(false);
  // Set when the message below the list only repeats what the fields already say.
  const [echo, setEcho] = useState(false);
  const [touched, setTouched] = useState({ name: false, email: false });
  const [attempted, setAttempted] = useState(false);
  const saving = pending || leaving;
  const dirty = !!draft && JSON.stringify(fieldsOf(draft)) !== JSON.stringify(fields);
  const missing = fields ? missingFrom(fields) : [];
  // The share of the step that is filled in. A blank email is allowed, so it only counts once it is wrong.
  const asked = fields && emailProblem(fields.email) ? 4 : 3;
  const done = fields ? (asked - missing.length) / asked : 0;

  // A field speaks up once it has been left, or once finishing the step has been tried.
  const nameError = !fields || !(touched.name || attempted) ? "" :
    nameProblem(fields.name) || (attempted && !fields.name.trim() ? "Enter your full name." : "");
  const emailError = !fields || !(touched.email || attempted) ? "" : emailProblem(fields.email);
  const termsError = attempted && !fields?.terms;
  const privacyError = attempted && !fields?.privacy;

  function change(update: Partial<CreatorAccountFields>) {
    if (!fields) return;
    setFields({ ...fields, ...update });
    setNotice("");
    if (!conflict) setError("");
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft || !fields || saving || conflict || locked) return;
    // Save draft, Save & continue, or the leave dialog's own save, which says where to go afterwards.
    const button = (event.nativeEvent as SubmitEvent).submitter;
    const complete = button?.getAttribute("value") === "continue";
    const to = complete ? routes.creatorBusiness : button?.dataset.to;
    const name = fields.name.trim();
    const email = fields.email.trim();
    // A draft may be half empty, but never hold a name or an email the server would turn down.
    const invalid = nameProblem(name) || emailProblem(email);
    if (invalid || (complete && missing.length)) {
      setTouched({ name: true, email: true });
      if (complete) setAttempted(true);
      setNotice("");
      setEcho(true);
      setError(invalid || "Enter your full name and confirm both documents to finish this step.");
      goTo(complete ? missing[0]!.id : nameProblem(name) ? "creator-name" : "creator-email");
      return;
    }
    setPending(true);
    setEcho(false);
    setError("");
    setNotice("");
    const result = await creatorRequest({
      action: "saveAccount", scope, revision: draft.revision, version: creatorPolicyVersion,
      fields: { ...fields, name, email },
    });
    setPending(false);
    if (result.status === "expired" || result.status === "guest") {
      setError("Your session changed. Sign in again to continue.");
      setConflict(true);
      return;
    }
    if (result.status === "conflict") {
      setConflict(true);
      setError("Another browser saved a newer draft. Reload to see it before editing again.");
      return;
    }
    if (result.status !== "signedIn" || !result.draft) {
      setError("Your changes couldn’t be saved. Check your details and try again.");
      return;
    }
    setDraft(result.draft);
    setFields(fieldsOf(result.draft));
    setAttempted(false);
    router.refresh();
    if (to && (!complete || result.draft.complete)) startLeaving(() => router.push(to));
    else setNotice(result.draft.complete ? "Saved. Account & terms is complete." : "Draft saved. You can continue later.");
  }

  return (
    <ApplicationShell step="account" title="Account" accent="& terms"
      intro="Confirm who you are, choose a language and agree to the terms."
      prepared={prepared && (draft?.complete ? [...prepared, "account"] : prepared.filter(id => id !== "account"))}
      dirty={dirty} busy={saving} saveForm={conflict || locked ? undefined : "apply-form"}
      note={<>
        <ShieldCheckIcon />
        <h2>Visible only to you and authorised staff</h2>
        <p>Your name and sign-in number stay private. You’ll choose a public business name and contact permissions in later steps.</p>
      </>}>
      {!draft || !fields ? (
        <p role="alert">Your draft is unavailable. <button type="button" onClick={() => window.location.reload()}>Try again</button></p>
      ) : <>
        {locked && <div className="apply-locked">
          <span>Your application is locked for review. Withdraw it first to make changes.</span>
          <Link href={routes.creatorReview}>View submission <ArrowRightIcon /></Link>
        </div>}
        <form id="apply-form" method="post" noValidate onSubmit={save}>
          <fieldset className="apply-card" disabled={saving || conflict || locked}>
            <fieldset className="apply-section">
              <legend>Private details</legend>
              <div className="apply-mobile">
                <PhoneIcon />
                <span>
                  <small>Sign-in mobile</small>
                  {draft.mobileSuffix ? "+91 •••••• " + draft.mobileSuffix : "Your number"}
                </span>
                <strong><CheckIcon /> Verified</strong>
              </div>
              <div className="apply-fields">
                <Field id="creator-name" label="Full name" tag="Required" hint={nameHint} error={nameError}
                  valid={!!fields.name.trim() && !nameProblem(fields.name)}>
                  <input id="creator-name" type="text" autoComplete="name" maxLength={80} placeholder="Your full name"
                    aria-required="true" aria-invalid={!!nameError} aria-describedby={describedBy("creator-name", nameHint, nameError)}
                    value={fields.name} onChange={event => change({ name: event.target.value })}
                    onBlur={() => setTouched(current => ({ ...current, name: true }))} />
                </Field>
                <Field id="creator-email" label="Email" tag="Optional" error={emailError}
                  valid={!!fields.email.trim() && !emailProblem(fields.email)}>
                  <input id="creator-email" type="email" autoComplete="email" maxLength={254} placeholder="you@example.com"
                    aria-invalid={!!emailError} aria-describedby={describedBy("creator-email", undefined, emailError)}
                    value={fields.email} onChange={event => change({ email: event.target.value })}
                    onBlur={() => setTouched(current => ({ ...current, email: true }))} />
                </Field>
                <Field id="creator-recovery" label="Recovery contact" tag="Optional, private" hint={recoveryHint}>
                  <input id="creator-recovery" type="text" maxLength={254} placeholder="Alternate phone or email"
                    aria-describedby={describedBy("creator-recovery", recoveryHint)}
                    value={fields.recovery ?? ""} onChange={event => change({ recovery: event.target.value })} />
                </Field>
              </div>
            </fieldset>
            <fieldset className="apply-section">
              <legend>Preferred language</legend>
              <div className="apply-segment">
                <label><input type="radio" name="language" checked={fields.language === "en"} onChange={() => change({ language: "en" })} />English</label>
                <label lang="mr"><input type="radio" name="language" checked={fields.language === "mr"} onChange={() => change({ language: "mr" })} />मराठी</label>
              </div>
            </fieldset>
            <fieldset className="apply-section">
              <legend>Review and confirm</legend>
              <div className="apply-before">
                <h3>Before you agree</h3>
                <ul>
                  <li>Registration is free. Your free month begins when your approved profile first goes live.</li>
                  <li>Renew manually at ₹999/month per business, plus applicable taxes and permitted fees. Bookings are never guaranteed.</li>
                  <li>These documents are drafts for review. Saving keeps your application private.</li>
                </ul>
              </div>
              <div className="apply-checks">
                <label className="apply-check" data-invalid={termsError || undefined}>
                  <input id="creator-terms" type="checkbox" checked={fields.terms} aria-invalid={termsError}
                    aria-describedby={termsError ? "creator-terms-error" : undefined}
                    onChange={event => change({ terms: event.target.checked })} />
                  <span>I accept the <Link href={routes.terms} target="_blank" rel="noopener">Terms of Use <ArrowUpRightIcon /></Link>.</span>
                </label>
                {termsError && <p className="apply-error" id="creator-terms-error">Accept the Terms of Use to finish this step.</p>}
                <label className="apply-check" data-invalid={privacyError || undefined}>
                  <input id="creator-privacy" type="checkbox" checked={fields.privacy} aria-invalid={privacyError}
                    aria-describedby={privacyError ? "creator-privacy-error" : undefined}
                    onChange={event => change({ privacy: event.target.checked })} />
                  <span>I have read the <Link href={routes.privacy} target="_blank" rel="noopener">Privacy Policy <ArrowUpRightIcon /></Link>.</span>
                </label>
                {privacyError && <p className="apply-error" id="creator-privacy-error">Confirm you have read the Privacy Policy to finish this step.</p>}
              </div>
            </fieldset>
          </fieldset>
          {!locked && <div className="apply-dock">
            <span className="apply-meter" aria-hidden="true"><i style={{ transform: `scaleX(${done})` }} /></span>
            <div className="apply-dock-inner">
              <div className="apply-info">
                <div className="apply-left">
                  {missing.length ? <>
                    <strong>{missing.length}<span className="apply-long">{missing.length === 1 ? " thing" : " things"}</span> left</strong>
                    {missing.map(item => <button type="button" key={item.id} disabled={saving || conflict} onClick={() => goTo(item.id)}>{item.label}</button>)}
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
              <StepActions step="account" busy={saving} disabled={saving || conflict} />
            </div>
          </div>}
        </form>
      </>}
    </ApplicationShell>
  );
}
