"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useTrackingPreview } from "./TrackingPreview";
import { routes } from "../../../features/header/content";
import { ArrowRightIcon, CheckIcon, ShieldCheckIcon } from "../../../features/header/icons";

import { pilot } from "../../../showcase";
import { sampleReference } from "./sample";
import { BackLink } from "../../../features/back-link/BackLink";

const sample = { reference: sampleReference, mobile: "9000000000", code: "482916" };
type Step = "details" | "code" | "complete";

export function TrackEnquiry() {
  const { open } = useTrackingPreview();
  const [step, setStep] = useState<Step>("details");
  const [reference, setReference] = useState("");
  const [mobile, setMobile] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const title = useRef<HTMLHeadingElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (step !== "details") title.current?.focus();
  }, [step]);

  function returnToDetails() {
    title.current?.focus();
    setCode("");
    setError("");
    setStep("details");
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step === "details") {
      if (reference.trim().toUpperCase() !== sample.reference || mobile !== sample.mobile) {
        setError("Live tracking is unavailable. Choose Use sample details to try the preview.");
        return;
      }
      setStep("code");
    } else if (code !== sample.code) {
      setError("That code doesn’t match. Check the demo code and try again.");
      input.current?.select();
      return;
    } else {
      setStep("complete");
      setCode("");
      setMobile("");
      setReference("");
    }
    setError("");
  }

  return (
    <main className="track-page">
      <BackLink href={routes.home}>Home</BackLink>
      <section className="track-intro">
        <h1>Track your <em>enquiry.</em></h1>
        <p>{pilot ? "Try a fictional enquiry with sample quotes. Your saved test enquiries are in My Enquiries." :
          "Use the reference on your receipt and the mobile number linked to your enquiry. You can track it as a guest."}</p>
        <div className="track-privacy">
          <ShieldCheckIcon width={24} height={24} />
          <p>{pilot ? "This demo uses sample details only. It sends no message and does not update your saved enquiries." :
            "Even with a forwarded link, only someone who verifies the authorised number can see the enquiry."}</p>
        </div>
      </section>
      <section className="track-card" aria-labelledby="track-heading">
        <div className="track-top">
          <span>{pilot ? "Sample tracking" : "Local preview"}</span>
          <div className="track-progress" aria-hidden="true">
            <span data-active="true" /><span data-active={step !== "details"} />
          </div>
        </div>
        <h2 id="track-heading" ref={title} tabIndex={-1}>
          {step === "details" ? "Find your enquiry" : step === "code" ? "Check your code" : "Preview complete"}
        </h2>
        {step === "complete" ? (
          <>
            <p>The sample code matched. Open the demo enquiry to see creator replies and manage sharing.</p>
            <button className="track-primary" data-press type="button" onClick={open}>Open sample enquiry <ArrowRightIcon width={18} height={18} /></button>
            <button className="track-change" type="button" onClick={returnToDetails}>Start again <ArrowRightIcon width={18} height={18} /></button>
          </>
        ) : (
          <form onSubmit={submit} method="post" autoComplete="off">
            {step === "details" ? (
              <>
                <p>Try the sample below. No SMS will be sent.</p>
                <label>Enquiry reference
                  <input required maxLength={64} pattern=".*\S.*" autoCapitalize="characters" spellCheck={false}
                    value={reference} placeholder={sample.reference} onChange={(event) => {
                      setReference(event.target.value);
                      setError("");
                    }} />
                </label>
                <label>Mobile number
                  <input required type="tel" inputMode="numeric" pattern="[6-9][0-9]{9}" maxLength={10}
                    placeholder="10 digits" title="Enter a 10-digit Indian mobile number" value={mobile}
                    onChange={(event) => { setMobile(event.target.value); setError(""); }} />
                </label>
                <button className="track-sample" type="button" onClick={() => {
                  setReference(sample.reference);
                  setMobile(sample.mobile);
                  setError("");
                }}>
                  {reference === sample.reference && mobile === sample.mobile && <CheckIcon width={16} height={16} />}
                  Use sample details
                </button>
              </>
            ) : (
              <>
                <p>In the live flow, a matching request would receive a code on the number ending in {mobile.slice(-4)}.</p>
                <label>Six-digit code
                  <input ref={input} className="track-code" required inputMode="numeric" maxLength={6} pattern="[0-9]{6}"
                    value={code} aria-invalid={!!error} aria-describedby="track-demo-code"
                    onChange={(event) => { setCode(event.target.value.replace(/\D/g, "")); setError(""); }} />
                </label>
                <p id="track-demo-code">Demo code <strong>{sample.code}</strong></p>
              </>
            )}
            {error && <p className="track-error" role="alert">{error}</p>}
            <button className="track-primary" data-press type="submit">
              {step === "details" ? "Preview verification" : "Check demo code"} <ArrowRightIcon width={18} height={18} />
            </button>
            {step === "code" && <button className="track-change" type="button" onClick={returnToDetails}>Change details</button>}
          </form>
        )}
        <div className="track-help">
          <details>
            <summary>Where is my reference?</summary>
            <p>Check the receipt shown after sending your enquiry. A draft or preview has no reference.</p>
          </details>
          <Link href={routes.contact}>Lost access to your number? <span>Contact support</span></Link>
        </div>
      </section>
    </main>
  );
}
