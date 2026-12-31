"use client";

import Link from "next/link";
import { useBotCheck } from "../../../../../features/otp/useBotCheck";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type FormEvent, type KeyboardEvent } from "react";
import { contactFields, type CreatorContact, type CreatorContactAction } from "@framesetu/operations-contracts";
import { ApplicationShell } from "../../../../../features/creator-application/ApplicationShell";
import { goTo } from "../../../../../features/creator-application/entries";
import { describedBy, Field } from "../../../../../features/creator-application/Field";
import { SaveStatus, StepActions } from "../../../../../features/creator-application/StepActions";
import { creatorRequest } from "../../../../../features/creators/creatorRequest";
import { routes } from "../../../../../features/header/content";
import { ArrowRightIcon, CheckIcon, MailIcon, PhoneIcon, ShieldCheckIcon } from "../../../../../features/header/icons";
import { OtpBoxes } from "../../../../../features/otp/OtpBoxes";

const stages = ["Enter number", "Verify it", "Choose buttons"];
const readable = (mobile: string) => "+91 " + mobile.slice(0, 5) + " " + mobile.slice(5);

/** A pasted +91 or leading 0 is dropped, so the ten digits that are left are the number itself. */
function tenDigits(value: string) {
  let digits = value.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return digits.slice(0, 10);
}

function Switch({ id, label, description, on, change }: {
  id: string;
  label: string;
  description: string;
  on: boolean;
  change: (on: boolean) => void;
}) {
  return (
    <label className="contact-switch">
      <span>{label}<small id={id + "-about"}>{description}</small></span>
      <input id={id} type="checkbox" role="switch" aria-label={label} aria-describedby={id + "-about"}
        checked={on} onChange={event => change(event.target.checked)} />
    </label>
  );
}

function ContactPreview({ call, whatsapp, mobile }: Pick<CreatorContact, "call" | "whatsapp" | "mobile">) {
  return (
    <aside className="apply-sheet" aria-label="Public profile preview">
      <h2>How customers reach you</h2>
      <p>On your public profile, once you publish it.</p>
      <div className="contact-buttons">
        <span data-main><MailIcon />Send enquiry</span>
        {call && <span><PhoneIcon />Call</span>}
        {whatsapp && <span>WhatsApp <ArrowRightIcon /></span>}
      </div>
      <p>{call || whatsapp ? "Public number · " + readable(mobile) :
        "Your phone number stays private. Customers can send enquiries through FrameSetu."}</p>
      <p className="apply-sheet-private"><ShieldCheckIcon />Your sign-in number and secondary email are never shown.</p>
    </aside>
  );
}

export function ContactForm({ initial, scope, dummy, prepared, locked }: {
  initial?: CreatorContact;
  scope: string;
  dummy: boolean;
  prepared?: string[];
  /** The application is with the reviewers, and the server refuses every change until it is withdrawn. */
  locked: boolean;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState(initial);
  const [fields, setFields] = useState(initial);
  // Whether these choices have been saved as they stand, which is what finishes the step.
  const [confirmed, setConfirmed] = useState(!!prepared?.includes("contact"));
  // A number just verified is stored already, but the step is not finished until the choices are saved too.
  const [fresh, setFresh] = useState(false);
  const [challenge, setChallenge] = useState<{ devCode?: string; number: string }>();
  const bot = useBotCheck("contact");
  const [code, setCode] = useState("");
  const [wait, setWait] = useState(0);
  const [doing, setDoing] = useState<"send" | "verify" | "save">();
  // Stays true until the next page is on screen, so a second click has nothing to land on.
  const [leaving, startLeaving] = useTransition();
  const [conflict, setConflict] = useState(false);
  const [error, setError] = useState("");
  // Set when the message in the bar only repeats what the field already says.
  const [echo, setEcho] = useState(false);
  const [numberError, setNumberError] = useState("");
  const [numberNote, setNumberNote] = useState("");
  const [notice, setNotice] = useState("");
  // Set once the email field has been left, so a half-typed address is not called wrong.
  const [visited, setVisited] = useState(false);
  const [removed, setRemoved] = useState<Pick<CreatorContact, "mobile" | "call" | "whatsapp">>();
  // Focused after the next render, once the field is on screen and no longer disabled.
  const focusNext = useRef("");

  useEffect(() => {
    if (!wait) return;
    const timer = window.setTimeout(() => setWait(wait - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [wait]);

  useEffect(() => {
    if (!focusNext.current || doing) return;
    goTo(focusNext.current);
    focusNext.current = "";
  });

  const mobile = fields?.mobile ?? "";
  const verified = !!mobile && mobile === draft?.mobile;
  const unverified = !!mobile && !verified;
  const complete = /^[6-9]\d{9}$/.test(mobile);
  const email = fields?.secondary.trim() ?? "";
  const emailOk = contactFields.shape.secondary.safeParse(email).success;
  const dirty = JSON.stringify(fields) !== JSON.stringify(draft);
  const unsaved = dirty || fresh;
  const saving = !!doing || leaving;
  const closed = saving || conflict || locked;
  const finished = confirmed && !unsaved;

  function update(next: Partial<CreatorContact>) {
    setFields(current => current && { ...current, ...next });
    setNotice("");
    setNumberNote("");
    if (!conflict) setError("");
  }

  function changeNumber(value: string) {
    const next = tenDigits(value);
    if (!draft || next === mobile) return;
    setChallenge(undefined);
    setCode("");
    setNumberError("");
    setNumberNote("");
    setRemoved(undefined);
    // Typing the saved number back brings its buttons back with it; any other number starts with both off.
    const saved = !!next && next === draft.mobile;
    update({ mobile: next, call: saved && draft.call, whatsapp: saved && draft.whatsapp });
  }

  function remove() {
    if (!fields) return;
    const kept = { mobile, call: fields.call, whatsapp: fields.whatsapp };
    changeNumber("");
    setRemoved(kept);
    goTo("business-mobile");
  }

  async function request(action: CreatorContactAction, kind: "send" | "verify" | "save", to?: string) {
    if (doing || conflict || locked) return;
    setError("");
    setNotice("");
    setNumberError("");
    setNumberNote("");
    setDoing(kind);
    const result = await creatorRequest(action, kind === "send" ? bot.take() : undefined);
    setDoing(undefined);
    // A failed save speaks from the bar; a failed code speaks beside the number.
    const report = kind === "save" ? (message: string) => { setEcho(false); setError(message); } : setNumberError;
    if (result.status === "code") {
      setChallenge({ devCode: result.devCode, number: mobile });
      setCode("");
      setWait(60);
      focusNext.current = "contact-code";
    } else if (result.status === "limited") {
      setWait(result.retryAfter ?? 60);
      report("Wait before requesting another code.");
    } else if (result.status === "wrong") {
      setCode("");
      report("That code didn’t match. " + (result.attemptsLeft ? result.attemptsLeft + " attempts left." : "Request a new code."));
      if (!result.attemptsLeft) setChallenge(undefined);
      else focusNext.current = "contact-code";
    } else if (result.status === "blocked") {
      report(dummy || process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ? "Choose a business number different from your sign-in number." : "Use the configured test number, separate from your sign-in number.");
    } else if (result.status === "expired" && action.action === "verifyContact") {
      setChallenge(undefined);
      report("This code expired. Request a new code.");
    } else if (result.status === "conflict" || result.status === "guest" || result.status === "expired") {
      setConflict(true);
      setEcho(false);
      setError(result.status === "conflict" ? "Your contact settings changed elsewhere. Reload the latest draft." : "Your session changed. Sign in again.");
    } else if (result.status === "signedIn" && result.contact) {
      const contact = result.contact;
      setDraft(contact);
      setChallenge(undefined);
      setCode("");
      setRemoved(undefined);
      router.refresh();
      if (action.action === "verifyContact") {
        // What has been typed elsewhere on the step is not part of the verification, so it stays.
        setFields({ ...contact, notify: fields?.notify ?? false, secondary: fields?.secondary ?? "" });
        setConfirmed(false);
        setFresh(true);
        setNumberNote("Business number verified. Choose which buttons to show.");
        focusNext.current = "contact-call";
      } else {
        setFields(contact);
        setConfirmed(true);
        setFresh(false);
        if (to) startLeaving(() => router.push(to));
        else setNotice("Contact preferences saved.");
      }
    } else {
      report("Couldn’t complete this request. Try again.");
    }
  }

  function send() {
    if (!draft || !complete || !bot.ready || wait || closed) return;
    void request({ action: "startContact", scope, revision: draft.revision, mobile }, "send");
  }

  function verify() {
    if (!draft || code.length !== 6 || closed) return;
    void request({ action: "verifyContact", scope, revision: draft.revision, mobile, code }, "verify");
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft || !fields || closed) return;
    // Save draft, Save & continue, or the leave dialog's own save, which says where to go afterwards.
    const button = (event.nativeEvent as SubmitEvent).submitter;
    const to = button?.getAttribute("value") === "continue" ? routes.creatorReview : button?.dataset.to;
    setNotice("");
    if (unverified) {
      setEcho(false);
      setError("Verify the business number or clear it to continue privately.");
      goTo(challenge ? "contact-code" : "business-mobile");
      return;
    }
    const parsed = contactFields.safeParse({
      notify: fields.notify, secondary: email, mobile, call: fields.call, whatsapp: fields.whatsapp,
    });
    if (!parsed.success) {
      setVisited(true);
      setEcho(true);
      setError("Check your secondary email or leave it blank.");
      goTo("secondary-email");
      return;
    }
    if (finished) {
      setError("");
      if (to) startLeaving(() => router.push(to));
      else setNotice("Everything here is already saved.");
      return;
    }
    void request({ action: "saveContact", scope, revision: draft.revision, fields: parsed.data }, "save", to);
  }

  /** Enter does what the field is for, and never saves the whole step by surprise. */
  function onEnter(act: () => void) {
    return (event: KeyboardEvent) => {
      if (event.key !== "Enter") return;
      event.preventDefault();
      act();
    };
  }

  const gaps = [
    ...(unverified ? [{ key: "number", label: complete ? "Number not verified" : "Number incomplete", target: challenge ? "contact-code" : "business-mobile" }] : []),
    ...(emailOk ? [] : [{ key: "email", label: "Check secondary email", target: "secondary-email" }]),
  ];
  const stage = verified ? 2 : challenge || complete ? 1 : 0;
  const chosen = verified && !!(fields?.call || fields?.whatsapp);
  const numberProblem = mobile && !/^[6-9]/.test(mobile) ? "Indian mobile numbers start with 6, 7, 8 or 9." : "";
  const numberHint = verified || numberProblem ? "" : mobile && !complete ? mobile.length + " of 10 digits" : "Must be different from your sign-in number.";
  const emailError = visited && !emailOk ? "Enter a complete email address, or leave it blank." : "";

  return (
    <ApplicationShell step="contact" title="Contact" accent="permissions"
      intro="Choose how you can be reached. Everything here is optional, and your sign-in number stays private."
      prepared={prepared && (finished ? [...prepared, "contact"] : prepared.filter(id => id !== "contact"))}
      preview={fields && <ContactPreview call={verified && fields.call} whatsapp={verified && fields.whatsapp} mobile={mobile} />}
      previewName="contact buttons"
      dirty={unsaved} busy={saving} saveForm={conflict || locked ? undefined : "apply-form"}
      note={<>
        <ShieldCheckIcon />
        <h2>Before publication</h2>
        <p>The FrameSetu team reviews your contact choices. Your approved profile goes live only when you choose to publish it.</p>
      </>}>
      {!draft || !fields ? (
        <p role="alert">Your draft is unavailable. <button type="button" onClick={() => window.location.reload()}>Try again</button></p>
      ) : <>
        {locked && <div className="apply-locked">
          <span>Your application is locked for review. Withdraw it first to make changes.</span>
          <Link href={routes.creatorReview}>View submission <ArrowRightIcon /></Link>
        </div>}
        <form id="apply-form" method="post" noValidate onSubmit={save}>
          <div className="apply-card">
            <fieldset className="apply-section" disabled={closed}>
              <legend>Private enquiries</legend>
              <div className="apply-mobile">
                <PhoneIcon />
                <span>{draft.mobileSuffix ? "+91 •••••• " + draft.mobileSuffix : "Sign-in mobile"}<small>Your sign-in number</small></span>
                <strong><CheckIcon /> Verified</strong>
              </div>
              <p className="apply-hint">Every enquiry goes to Creator Studio after publication. Your sign-in number stays private.</p>
              <div className="apply-fields">
                <Switch id="contact-notify" label="SMS alerts" description="Send an alert to my sign-in number without customer details."
                  on={fields.notify} change={notify => update({ notify })} />
                <Field id="secondary-email" label="Secondary contact email" tag="Optional · Private" error={emailError} valid={!!email && emailOk}>
                  <input id="secondary-email" type="email" maxLength={254} autoComplete="email" placeholder="studio@example.com"
                    value={fields.secondary} aria-invalid={!!emailError} aria-describedby={describedBy("secondary-email", undefined, emailError)}
                    onChange={event => update({ secondary: event.target.value })} onBlur={() => setVisited(!!email)} />
                </Field>
              </div>
            </fieldset>

            <fieldset className="apply-section" disabled={closed}>
              <legend>Public contact</legend>
              <p className="apply-hint">Optional. Use a separate business number. Anyone can copy a public number. Direct calls and WhatsApp chats stay outside your FrameSetu inbox.</p>
              {!locked && <ol className="contact-stages" aria-label="To show a number">
                {stages.map((name, i) => (
                  <li key={name} data-done={i < stage || (i === 2 && chosen) || undefined}
                    aria-current={i === stage && !(i === 2 && chosen) ? "step" : undefined}>{name}</li>
                ))}
              </ol>}
              <div className="apply-fields">
                <div className="apply-field" data-invalid={numberProblem ? "" : undefined}>
                  <div className="apply-label">
                    <label htmlFor="business-mobile">Business number</label>
                    <small>Optional</small>
                  </div>
                  <div className="contact-number">
                    <span aria-hidden="true">+91</span>
                    <input id="business-mobile" type="tel" inputMode="numeric" autoComplete="off" maxLength={16} placeholder="10 digits"
                      value={mobile} aria-invalid={!!numberProblem} aria-describedby={describedBy("business-mobile", numberHint, numberProblem)}
                      onChange={event => changeNumber(event.target.value)}
                      onKeyDown={onEnter(() => { if (challenge) goTo("contact-code"); else if (unverified) send(); })} />
                    {verified && <strong><CheckIcon /> Verified</strong>}
                  </div>
                  {numberProblem && <p className="apply-error" id="business-mobile-error">{numberProblem}</p>}
                  {numberHint && <p className="apply-hint" id="business-mobile-hint">{numberHint}</p>}
                </div>
              </div>

              {removed && <div className="apply-undo contact-undo">
                <span role="status">Business number removed.</span>
                <button type="button" onClick={() => { update(removed); setRemoved(undefined); }}>Undo</button>
              </div>}

              {unverified && !challenge && !locked && bot.widget}
              {unverified && !challenge && !locked && <div className="contact-actions">
                <button type="button" className="contact-primary" data-press aria-busy={doing === "send"} disabled={!complete || !bot.ready || !!wait} onClick={send}>
                  {wait ? "Try again in " + wait + "s" : "Send verification code"} <ArrowRightIcon />
                </button>
              </div>}

              {challenge && <div className="contact-code">
                <label htmlFor="contact-code">Verification code</label>
                <p className="apply-hint" id="contact-code-hint">Enter the six-digit code for your business number within five minutes. Sent to {readable(challenge.number)}.</p>
                {challenge.devCode && <p className="apply-hint">Development code <strong>{challenge.devCode}</strong></p>}
                <div onKeyDown={onEnter(verify)}>
                  <OtpBoxes id="contact-code" value={code} invalid={!!numberError} describedBy="contact-code-hint"
                    onChange={value => { setCode(value); setNumberError(""); }} />
                </div>
                <div className="contact-actions">
                  <button type="button" className="contact-primary" data-press aria-busy={doing === "verify"} disabled={code.length !== 6} onClick={verify}>
                    Verify business number <CheckIcon />
                  </button>
                  <button type="button" className="contact-quiet" data-press aria-busy={doing === "send"} disabled={!!wait} onClick={send}>
                    {wait ? "Resend in " + wait + "s" : "Resend code"}
                  </button>
                </div>
              </div>}

              {numberError && <p className="apply-error" role="alert">{numberError}</p>}
              {numberNote && <p className="contact-note" role="status"><CheckIcon />{numberNote}</p>}

              {verified && <>
                <div className="contact-choices">
                  <Switch id="contact-call" label="Call" description="Allow customers to call this number." on={fields.call} change={call => update({ call })} />
                  <Switch id="contact-whatsapp" label="WhatsApp" description="Allow customers to message this number." on={fields.whatsapp} change={whatsapp => update({ whatsapp })} />
                </div>
                {!chosen && <p className="apply-hint">With both off, your number isn’t shown to anyone.</p>}
              </>}
              {!!mobile && !locked && <button type="button" className="apply-entry-remove contact-remove" onClick={remove}>Remove business number</button>}
            </fieldset>
          </div>

          {!locked && <div className="apply-dock">
            <span className="apply-meter" aria-hidden="true"><i style={{ transform: `scaleX(${(Number(emailOk) + Number(!unverified) + Number(finished)) / 3})` }} /></span>
            <div className="apply-dock-inner">
              <div className="apply-info">
                <div className="apply-left">
                  {gaps.length ? <>
                    <strong>{gaps.length}<span className="apply-long">{gaps.length === 1 ? " thing" : " things"}</span> left</strong>
                    {gaps.map(gap => <button type="button" key={gap.key} disabled={saving || conflict} onClick={() => goTo(gap.target)}>{gap.label}</button>)}
                  </> : <strong>
                    <span className="apply-orb"><CheckIcon /></span>
                    {finished ? "Step complete" : "Ready to save and finish"}
                  </strong>}
                  {unsaved && !saving && <span className="apply-unsaved">Unsaved<span className="apply-long"> changes</span></span>}
                </div>
                {error && <p role="alert" data-echo={echo || undefined}>{error}</p>}
                {conflict && <button type="button" className="apply-reload" onClick={() => window.location.reload()}>Reload saved preferences</button>}
                <SaveStatus busy={doing === "save" || leaving ? "Saving…" : ""} notice={notice} />
              </div>
              <StepActions step="contact" busy={doing === "save" || leaving} disabled={closed} />
            </div>
          </div>}
        </form>
      </>}
    </ApplicationShell>
  );
}
