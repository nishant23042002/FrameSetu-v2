"use client";

import Link from "next/link";
import { useBotCheck } from "../../../../features/otp/useBotCheck";
import { useRouter } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useRef, useState } from "react";
import { routes } from "../../../../features/header/content";
import { useCreatorSession } from "../../../../features/creators/CreatorSession";
import { creatorRequest, type CreatorAction } from "../../../../features/creators/creatorRequest";
import { ArrowRightIcon, ShieldCheckIcon, CheckIcon, ChevronDownIcon } from "../../../../features/header/icons";
import { OtpBoxes } from "../../../../features/otp/OtpBoxes";
import { markPressed } from "../../../../features/press/PressEffect";

type State = Extract<Awaited<ReturnType<typeof creatorRequest>>, { status: keyof typeof titles }>;
const titles = {
  guest: "Creator sign-in", code: "Check your mobile", setup: "Set up your authenticator",
  factor: "Verify this browser", signedIn: "Creator security",
};
const stages = ["Mobile", "Code", "Authenticator"];
const stageOf = { guest: 0, code: 1, setup: 2, factor: 2, signedIn: 3 };
/** Seconds as a clock: "4:05" rather than "245s". */
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
const date = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

export function CreatorAccess({ mode }: { mode: "dummy" | "sms" | "closed" }) {
  const bot = useBotCheck("creator");
  const preview = mode !== "closed";
  const router = useRouter();
  const { setSignedIn } = useCreatorSession();
  const [state, setState] = useState<State>({ status: "guest" });
  const [ready, setReady] = useState(!preview);
  const [busy, setBusy] = useState(false);
  const [mobile, setMobile] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [wait, setWait] = useState(0);
  const [remaining, setRemaining] = useState(0);
  const [reveal, setReveal] = useState(false);
  const [replace, setReplace] = useState(false);
  const [remove, setRemove] = useState<string>();
  const [copied, setCopied] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const step = state.status;
  const factor = step === "setup" || step === "factor";
  const expired = factor && remaining === 0;
  const stage = stageOf[step];

  useEffect(() => {
    if (!preview) return;
    let active = true;
    void creatorRequest({ action: "status" }).then((result) => {
      if (!active) return;
      setSignedIn(result.status === "signedIn");
      if (result.status === "unavailable") setError("Couldn’t check your session. Try again.");
      else if (result.status === "setup" || result.status === "factor" || result.status === "signedIn") {
        setRemaining(result.expiresIn ?? 0);
        setState(result);
      }
      setReady(true);
    });
    return () => { active = false; };
  }, [preview, setSignedIn]);

  useEffect(() => {
    if (!wait) return;
    const timer = setTimeout(() => setWait((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  useEffect(() => {
    if (!factor || !state.expiresIn) return;
    const end = Date.now() + state.expiresIn * 1000;
    const timer = setInterval(() => {
      const seconds = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setRemaining(seconds);
      if (!seconds) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, [factor, state.expiresIn]);

  useEffect(() => {
    if (step === "guest") return;
    if (step === "signedIn" || step === "setup") heading.current?.focus();
    else input.current?.focus();
  }, [step]);

  async function send(action: CreatorAction) {
    if (busy) return;
    setBusy(true);
    setError("");
    const result = await creatorRequest(action, action.action === "start" ? bot.take() : undefined);
    setBusy(false);
    if (result.status === "wrong") {
      setError(action.action === "factor"
        ? `Use a fresh code from your ${mode === "dummy" ? "development" : process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ? "FrameSetu Creator" : "SMS test"} authenticator entry. Check that your phone’s time is set automatically. ${result.attemptsLeft} attempts left.`
        : "That mobile code didn’t match. Check the SMS and try again.");
      setCode("");
      input.current?.focus();
      return;
    }
    if (result.status === "limited") {
      setWait(result.retryAfter ?? 60);
      setError("Please wait before requesting another code.");
      return;
    }
    if (result.status === "blocked") {
      setError(action.action === "replaceTestFactor"
        ? "Development reset is available only on localhost:3000 for the configured test number."
        : "Use the mobile number configured for this test.");
      return;
    }
    if (result.status === "unavailable" || result.status === "conflict" || result.status === "invalid") {
      setError("Couldn’t reach creator sign-in. Please try again.");
      return;
    }
    dialog.current?.close();
    setSignedIn(result.status === "signedIn");
    if (result.status === "signedIn" && (action.action === "factor" || action.action === "verify")) {
      router.replace(routes.creatorDashboard);
      return;
    }
    setCode("");
    setReveal(false);
    setCopied("");
    setReplace(false);
    setWait(result.status === "code" ? 60 : 0);
    if (result.status === "expired" || (result.status === "guest" && action.action !== "logout" && action.action !== "everywhere")) {
      setError("Your verification expired. Sign in again.");
      setState({ status: "guest" });
    } else {
      setState(result);
      setRemaining(result.expiresIn ?? 0);
      if (result.status === "signedIn" || result.status === "guest") setMobile("");
    }
  }

  async function copyKey(key: string) {
    try {
      // Not offered on plain http addresses, such as a phone on the local network.
      await navigator.clipboard.writeText(key);
      setCopied("Key copied. Paste it into your authenticator app.");
    } catch {
      setCopied("Couldn’t copy. Press and hold the key to select it.");
    }
  }

  function confirm(id?: string) {
    setRemove(id);
    setError("");
    dialog.current?.showModal();
  }

  return (
    <section aria-labelledby="creator-access-title">
      <div className="creator-label"><ShieldCheckIcon /> My Application</div>
      {preview && ready && step !== "signedIn" && (
        <ol className="creator-steps" aria-label="Sign-in steps">
          {stages.map((name, index) => (
            <li key={name} aria-current={index === stage ? "step" : undefined} data-done={index < stage}>{name}</li>
          ))}
        </ol>
      )}
      <h1 id="creator-access-title" ref={heading} tabIndex={-1}>{titles[step]}</h1>
      {!preview ? <p>Creator access is opening soon. See what you’ll need to apply and how pricing works.</p>
        : !ready ? <p role="status">Checking your session…</p>
        : step === "signedIn" ? (
          <div className="creator-panel">
            <p>You’re signed in. Your authenticator is active.</p>
            <h2>Trusted browsers</h2>
            <p>Remembered browsers still need a mobile code. Trust expires after 30 days without a sign-in.</p>
            <ul className="creator-devices">
              {state.devices?.map((device) => (
                <li key={device.id} data-current={device.current}>
                  <div>
                    <strong>{device.label}</strong>
                    <p>{device.current ? "This browser" : device.active ? "Signed in" : "Signed out"} · {date.format(new Date(device.lastUsed))} IST</p>
                  </div>
                  {!device.current && <button disabled={busy} onClick={() => confirm(device.id)}>Remove</button>}
                </li>
              ))}
            </ul>
            {!state.devices?.length && <p>No remembered browsers.</p>}
            <button className="creator-primary" data-press aria-busy={busy} disabled={busy} onClick={() => void send({ action: "logout" })}><span>Sign out</span><span className="creator-arrow" aria-hidden="true"><span className="press-icon"><ArrowRightIcon /></span></span></button>
            <div className="creator-options">
              <button disabled={busy} onClick={() => confirm()}>Sign out everywhere</button>
              <button data-press aria-busy={busy} disabled={busy} onClick={() => void send({ action: "status" })}>Refresh</button>
            </div>
          </div>
        ) : (
          <form className="creator-panel" key={expired ? "expired" : step} method="post" autoComplete="off" onSubmit={(event) => {
            event.preventDefault();
            if (step === "guest" && bot.ready) void send({ action: "start", mobile });
            else if (factor) void send({ action: "factor", code, remember: new FormData(event.currentTarget).has("remember") });
            else void send({ action: "verify", code });
          }}>
            {expired ? (
              <p role="alert">This verification expired. Request a new mobile code to continue.</p>
            ) : step === "guest" ? (
              <>
                <p>{mode === "sms" ? "Enter your mobile number to receive a six-digit code. On a new browser, you’ll also need your authenticator app." : "Development mode shows your code here. Use a test number and an authenticator app."}</p>
                {mode === "dummy" && <a className="creator-chip" href="http://localhost:3100/creator/sign-in">Test with real SMS <ArrowRightIcon /></a>}
                <label>Mobile number
                  <span className="creator-phone"><span>+91</span>
                    <input type="tel" required inputMode="numeric" pattern="[6-9][0-9]{9}" maxLength={10}
                      placeholder="10 digits" title="Enter a 10-digit Indian mobile number" value={mobile}
                      onChange={(event) => { setMobile(event.target.value.replace(/\D/g, "")); setError(""); }} />
                  </span>
                </label>
              </>
            ) : (
              <>
                {step === "code" && <>
                  <p>{state.devCode ? "Use the development code below" : "Enter the code sent to your mobile"} for the number ending in {mobile.slice(-4)}. It expires in five minutes.</p>
                  {state.devCode && <p className="creator-demo">Development code <strong>{state.devCode}</strong></p>}
                </>}
                {step === "setup" && <>
                  <p>Mobile verified. In your authenticator app, add an account and scan the QR code. If you’re using the same phone, enter the setup key manually as a time-based account.</p>
                  <button type="button" className="creator-reveal" aria-expanded={reveal} onClick={() => { setReveal(!reveal); setCopied(""); }}>
                    {reveal ? "Hide setup details" : "Show QR code and setup key"} <ChevronDownIcon />
                  </button>
                  {reveal && <div className="creator-setup">
                    {state.setupUri && <div className="creator-qr"><QRCodeSVG value={state.setupUri} size={176} marginSize={4} title="Scan with your authenticator app" /></div>}
                    {/* Grouped by spacing only, so selecting the key still gives it without gaps. */}
                    <code>{state.setupKey?.match(/.{1,4}/g)?.map((group, index) => <span key={index}>{group}</span>)}</code>
                    <button type="button" className="creator-chip" onClick={() => void copyKey(state.setupKey ?? "")}>Copy key</button>
                    <p role="status">{copied}</p>
                  </div>}
                </>}
                {step === "factor" && <p>{mode === "dummy"
                  ? "Use the authenticator entry you set up for development on port 3000. Your SMS test on port 3100 uses a separate entry."
                  : process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ? "Use your FrameSetu Creator authenticator entry." : "Use the authenticator entry you set up for the SMS test on port 3100."}</p>}
                {factor && <div className="creator-time">
                  <p>Enter the six-digit code from your app, not the SMS. Time left {clock(remaining)}</p>
                  <span aria-hidden="true"><i style={{ width: `${Math.min(100, (remaining / (state.expiresIn || remaining || 1)) * 100)}%` }} /></span>
                </div>}
                <div className="creator-code">
                  <label htmlFor="creator-code">{factor ? "Authenticator code" : "Six-digit code"}</label>
                  <OtpBoxes key={step} id="creator-code" ref={input} value={code} autoComplete={factor ? "off" : "one-time-code"}
                    readOnly={busy} invalid={!!error}
                    onChange={(next) => { setCode(next); setError(""); }}
                    // The SMS code sends itself. The authenticator step waits, because it also asks about remembering.
                    onComplete={factor ? undefined : (next) => {
                      markPressed(input.current?.form?.querySelector("[type=submit]"));
                      void send({ action: "verify", code: next });
                    }} />
                </div>
                {factor && <label className="creator-remember"><input type="checkbox" name="remember" /> Remember this private browser for 30 days</label>}
              </>
            )}
            {(step === "guest" || step === "code") && bot.widget}
            {expired ? <button className="creator-primary" type="button" data-press aria-busy={busy} disabled={busy} onClick={() => void send({ action: "logout" })}><span>Start again</span><span className="creator-arrow" aria-hidden="true"><span className="press-icon"><ArrowRightIcon /></span></span></button>
            : <button className="creator-primary" type="submit" data-press aria-busy={busy} disabled={busy || (step === "guest" ? !!wait || !bot.ready : code.length !== 6)}>
              <span>{step === "guest" ? wait ? `Try again in ${clock(wait)}` : "Send code" : factor ? "Verify authenticator" : "Verify code"}</span><span className="creator-arrow" aria-hidden="true"><span className="press-icon"><ArrowRightIcon /></span></span>
            </button>}
            {step === "code" && <div className="creator-options">
              <button type="button" disabled={busy} onClick={() => { setState({ status: "guest" }); setCode(""); setError(""); }}>Change number</button>
              <button type="button" data-press aria-busy={busy} disabled={busy || !bot.ready || !!wait} onClick={() => void send({ action: "start", mobile })}>{wait ? `Resend in ${clock(wait)}` : "Resend code"}</button>
            </div>}
            {factor && !expired && <button type="button" className="creator-quiet" disabled={busy} onClick={() => void send({ action: "logout" })}>Cancel sign-in</button>}
            {step === "factor" && !expired && mode === "dummy" && (
              <div className="creator-options">
                <button type="button" className="creator-quiet" aria-expanded={replace} disabled={busy} onClick={() => setReplace(!replace)}>Lost your development entry?</button>
                {replace && <>
                  <p>Set up a new entry for the configured test number. Verifying it replaces the old development entry and signs out other development browsers. Your SMS test stays separate.</p>
                  <button type="button" disabled={busy} onClick={() => void send({ action: "replaceTestFactor" })}>Set up a new development entry <ArrowRightIcon /></button>
                </>}
              </div>
            )}
          </form>
        )}
      {error && !expired && <p role="alert">{error}</p>}
      <div className="creator-options creator-bottom">
        <Link href={step === "signedIn" ? routes.creatorDashboard : routes.join}>{step === "signedIn" ? "My Application" : "Join & pricing"} <ArrowRightIcon /></Link>
        <Link href={routes.contact + "?topic=recovery"}>Lost access?</Link>
      </div>
      <dialog ref={dialog} aria-labelledby="creator-confirm" onCancel={(event) => { if (busy) event.preventDefault(); }}>
        <h2 id="creator-confirm">{remove ? "Remove this browser?" : "Sign out everywhere?"}</h2>
        <p>{remove ? "This browser will lose access and must verify again." : "All creator sessions will end and every browser will need your authenticator again."}</p>
        <button className="creator-primary" data-press aria-busy={busy} disabled={busy} onClick={() => void send(remove ? { action: "remove", id: remove } : { action: "everywhere" })}>
          <span>{remove ? "Remove browser" : "Sign out everywhere"}</span><span className="creator-arrow" aria-hidden="true"><span className="press-icon"><CheckIcon /></span></span>
        </button>
        <button className="creator-secondary" disabled={busy} onClick={() => dialog.current?.close()}>Cancel</button>
        {error && <p role="alert">{error}</p>}
      </dialog>
    </section>
  );
}
