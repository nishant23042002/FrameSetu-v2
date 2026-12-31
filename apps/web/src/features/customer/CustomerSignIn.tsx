"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { customerRequest, useCustomer } from "./CustomerAccess";
import { useCreatorSession } from "../creators/CreatorSession";
import { CameraIcon, ArrowRightIcon, BookmarkIcon, CloseIcon, MailIcon, ShieldCheckIcon, UserIcon } from "../header/icons";
import { useBotCheck } from "../otp/useBotCheck";
import { OtpBoxes } from "../otp/OtpBoxes";
import { pilot } from "../../showcase";
import "./sign-in.css";
import { routes } from "../header/content";
import { works } from "../inspiration/works";
import { markPressed } from "../press/PressEffect";

const photo = works[0];
const headings = {
  mobile: "Sign in",
  code: "Check your code",
  register: "Create your account?",
  signedIn: "My account",
};

type Step = keyof typeof headings;

/** Seconds as a clock, so a long wait reads as "54:30" rather than a count of seconds. */
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

function Arrow() {
  return <span className="customer-arrow" aria-hidden="true"><span className="press-icon"><ArrowRightIcon width={18} height={18} /></span></span>;
}

export default function CustomerSignIn({ enquiries }: { enquiries: boolean }) {
  const creator = useCreatorSession();
  const router = useRouter();
  const { signedIn, pending, setPending, close, setSignedIn } = useCustomer();
  const dialog = useRef<HTMLDialogElement>(null);
  const bot = useBotCheck("customer");
  const [busy, setBusy] = useState(false);
  const [devCode, setDevCode] = useState("");
  const [issued, setIssued] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [step, setStep] = useState<Step>(signedIn || pending ? "signedIn" : "mobile");
  const [mobile, setMobile] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [now, setNow] = useState(0);
  const [retryAt, setRetryAt] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const elapsed = Math.floor((now - issued) / 1000);
  const retry = Math.max(0, Math.ceil((retryAt - now) / 1000));
  const wait = Math.max(retry, 60 - elapsed);
  const locked = attempts >= 5 || elapsed >= 300;

  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
  }, []);

  useEffect(() => {
    // The code step goes straight to its boxes, so the keyboard and the SMS suggestion are ready.
    // `issued` brings focus back after a new code; the countdown must never move it while someone types.
    if (step === "code") field.current?.focus();
    else heading.current?.focus();
  }, [step, issued]);

  useEffect(() => {
    if (step !== "code" && !retryAt) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [step, retryAt]);

  useEffect(() => {
    if (retryAt && !retry) setRetryAt(0);
  }, [retry, retryAt]);

  function reset() {
    setStep("mobile");
    setCode("");
    setDevCode("");
    setError("");
  }

  function visit(path: string) {
    dialog.current?.close();
    close();
    router.push(path);
  }

  async function request(action: Parameters<typeof customerRequest>[0]) {
    if (busy || (action.action === "start" && !bot.ready)) return;
    setBusy(true);
    setError("");
    const result = await customerRequest(action, action.action === "start" ? bot.take() : undefined);
    setBusy(false);
    switch (result.status) {
      case "ok":
        setDevCode(result.devCode ?? "");
        setIssued(Date.now());
        setNow(Date.now());
        setAttempts(0);
        setCode("");
        setStep("code");
        break;
      case "wrong":
        setAttempts((count) => count + 1);
        setError("That code doesn’t match. Check the digits and try again.");
        field.current?.focus();
        field.current?.select();
        break;
      case "expired":
        setError("This verification has expired. Start again with your mobile number.");
        setStep("mobile");
        break;
      case "register":
        setCode("");
        setDevCode("");
        setStep("register");
        break;
      case "pending":
        setPending(true);
        visit(routes.devices);
        return;
      case "signedIn":
        setSignedIn(true);
        if (enquiries) {
          close();
          router.push(routes.enquiries);
          return;
        }
        setStep("signedIn");
        setMobile("");
        setCode("");
        setDevCode("");
        break;
      case "guest":
        setSignedIn(false);
        if (window.location.pathname === routes.devices || window.location.pathname === routes.enquiries || window.location.pathname === routes.saved || window.location.pathname === routes.settings) {
          close();
          router.replace(routes.home);
          return;
        }
        reset();
        break;
      case "limited":
        setNow(Date.now());
        setRetryAt(Date.now() + (result.retryAfter ?? 60) * 1000);
        // The button that was pressed is now disabled, so focus needs somewhere to go.
        (step === "code" ? field : heading).current?.focus();
        break;
      case "blocked":
        setError("This number or site address is outside the permitted test.");
        break;
      default:
        setError("Sign-in is unavailable right now. Please try again later.");
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step === "mobile" && !retry) void request({ action: "start", mobile });
    if (step === "code" && !locked) void request({ action: "verify", code });
    if (step === "register") {
      const name = String(new FormData(event.currentTarget).get("name") ?? "");
      if (event.currentTarget.querySelector<HTMLInputElement>("#accept")?.checked) {
        void request({ action: "register", name, terms: true });
      }
    }
  }

  return (
    <dialog className="customer-entry" aria-labelledby="customer-title" ref={dialog} onClose={close}
      onCancel={(event) => { if (busy) event.preventDefault(); }}>
      <button type="button" className="customer-close" disabled={busy} aria-label="Close sign-in"
        onClick={() => dialog.current?.close()}><CloseIcon width={20} height={20} /></button>
      <figure>
        <Image src={photo.src} alt={photo.alt} fill unoptimized style={{ objectPosition: photo.position }} />
        <span className="customer-corners" aria-hidden="true" />
        <figcaption>Photo by {photo.creator}</figcaption>
      </figure>
      <section aria-labelledby="customer-title">
        <div className="customer-label">
          <span><ShieldCheckIcon width={16} height={16} /> For customers</span>
          {(step === "mobile" || step === "code") && (
            <span className="customer-steps" aria-hidden="true"><i data-on="" /><i data-on={step === "code" ? "" : undefined} /></span>
          )}
        </div>
        <h1 id="customer-title" ref={heading} tabIndex={-1}>{headings[step]}</h1>
        {step === "mobile" && (
          <form onSubmit={submit} method="post" autoComplete="off">
            <p>{pilot ? "Use your approved test number. This account is for sample enquiries only." :
              "Sign in or create an account with your mobile number. No password needed, and you can still browse and enquire as a guest."}</p>
            <label className="customer-field">Mobile number
              <span className="customer-phone">
                <span>+91</span>
                <input type="tel" inputMode="numeric" required pattern="[6-9][0-9]{9}" maxLength={10}
                  placeholder="10 digits" title="Enter a 10-digit Indian mobile number" value={mobile}
                  onChange={(event) => { setMobile(event.target.value); setError(""); setRetryAt(0); }} />
              </span>
            </label>
            {bot.widget}
            <button className="customer-primary" type="submit" data-press aria-busy={busy} disabled={busy || !bot.ready || retry > 0}>
              <span>{retry ? `Try again in ${clock(retry)}` : "Send code"}</span>
              <Arrow />
            </button>
            {retry > 0 && <p role="status">Please wait for the timer before asking for another code.</p>}
          </form>
        )}
        {step === "code" && (
          <form onSubmit={submit} method="post" autoComplete="off">
            <p>
              <span id="code-sent">Sent to the number ending in {mobile.slice(-4)}.</span>{" "}
              <button type="button" className="customer-inline" disabled={busy} onClick={reset}>Change number</button>
            </p>
            <div className="customer-field">
              <label htmlFor="customer-code">Six-digit code</label>
              <OtpBoxes id="customer-code" ref={field} value={code} disabled={locked} readOnly={busy}
                invalid={!!error || locked} describedBy={devCode ? "code-sent demo-code" : "code-sent"}
                onChange={(next) => { setCode(next); setError(""); }}
                // The sixth digit sends the code, so there is nothing left to press.
                onComplete={(next) => {
                  if (locked) return;
                  markPressed(field.current?.form?.querySelector("[type=submit]"));
                  void request({ action: "verify", code: next });
                }} />
            </div>
            {devCode && <p id="demo-code" className="customer-demo">Development code <strong>{devCode}</strong></p>}
            {error && !locked && <p role="alert">{error}</p>}
            {locked && <p role="alert">This code is no longer valid. Request a new one.</p>}
            <button type="submit" className="customer-primary" data-press aria-busy={busy} disabled={busy || locked}><span>Verify code</span><Arrow /></button>
            {bot.widget}
            <div className="customer-resend">
              <span>{locked ? "" : `Expires in ${clock(Math.max(0, 300 - elapsed))}`}</span>
              <button data-press aria-busy={busy} disabled={busy || !bot.ready || wait > 0} type="button" onClick={() => void request({ action: "start", mobile })}>{wait > 0 ? `Resend in ${clock(wait)}` : "Resend code"}</button>
            </div>
          </form>
        )}
        {step === "register" && (
          <form method="post" autoComplete="off" onSubmit={submit}>
            <p>Your number is verified. Registration is free and optional.</p>
            <ul className="customer-benefits">
              <li><BookmarkIcon width={19} height={19} /> Sync saved creators across devices</li>
              <li><ShieldCheckIcon width={19} height={19} /> See only enquiries you choose to link</li>
            </ul>
            <label className="customer-field">Name (optional)<input name="name" maxLength={80} placeholder="Your name" /></label>
            <div className="customer-consent">
              <input type="checkbox" required id="accept" aria-label="Accept terms and acknowledge privacy policy" />
              <span><label htmlFor="accept">I accept the</label> <Link href={routes.terms} target="_blank">Terms of Use</Link> and have read the <Link href={routes.privacy} target="_blank">Privacy Policy</Link>.</span>
            </div>
            <button className="customer-primary" type="submit" data-press aria-busy={busy} disabled={busy}><span>Create account</span><Arrow /></button>
          </form>
        )}
        {step === "signedIn" && (
          <>
            <p>{pending ? "Approve this browser to access your account." : "You’re signed in as a customer."}</p>
            <div className="customer-rows">
              {!pending && <>
                <button type="button" onClick={() => visit(routes.saved)}><BookmarkIcon width={20} height={20} /> Saved creators <Arrow /></button>
                <button type="button" onClick={() => visit(routes.enquiries)}><MailIcon width={20} height={20} /> My Enquiries <Arrow /></button>
                <button type="button" onClick={() => visit(routes.settings)}><UserIcon width={20} height={20} /> Account settings <Arrow /></button>
              </>}
              <button type="button" onClick={() => visit(routes.devices)}><ShieldCheckIcon width={20} height={20} /> Devices &amp; recovery <Arrow /></button>
            </div>
            <button className="customer-secondary" type="button" data-press aria-busy={busy} disabled={busy} onClick={() => void request({ action: "logout" })}>Sign out</button>
          </>
        )}
        {error && step !== "code" && <p role="alert">{error}</p>}
        {busy && <p role="status">Please wait…</p>}
        <div className="customer-links">
          {!signedIn && !pending && <button type="button" disabled={busy} onClick={() => dialog.current?.close()}>Continue as guest</button>}
          {step === "mobile" && <Link href={routes.contact + "?topic=recovery"} onClick={close}>Lost access?</Link>}
          <Link href={routes.track} onClick={close}>Track enquiry</Link>
        </div>
        {step === "mobile" && (
          <div className="customer-creator">
            <CameraIcon width={38} height={38} />
            <p><strong>Are you a creator?</strong> <span>Photographers, filmmakers, makeup professionals and artists sign in here.</span></p>
            <div>
              <Link href={creator.signedIn ? creator.href : routes.creatorSignIn} onClick={close}>{creator.signedIn ? creator.label : "Creator sign-in"}</Link>
              {!creator.signedIn && <Link href={routes.join} onClick={close}>Join as a Creator</Link>}
            </div>
          </div>
        )}
      </section>
    </dialog>
  );
}
