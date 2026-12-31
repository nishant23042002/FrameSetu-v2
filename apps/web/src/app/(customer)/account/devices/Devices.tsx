"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { CustomerResult, Device } from "@framesetu/operations-contracts";
import { useCustomer } from "../../../../features/customer/CustomerAccess";
import { routes } from "../../../../features/header/content";
import { ArrowRightIcon, CheckIcon, ChevronDownIcon, PhoneIcon, ShieldCheckIcon } from "../../../../features/header/icons";
import { BackLink } from "../../../../features/back-link/BackLink";

const date = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });
type Action = { action: "approve"; code: string } | { action: "remove"; id: string } | { action: "everywhere" | "finish" | "list" };

function Recovery({ limited }: { limited: boolean }) {
  return (
    <section className="recovery-guide">
      <h2>Account recovery</h2>
      <p>Explore the steps before you need them. These guides are previews.</p>
      {!limited && <>
        <details>
          <summary><PhoneIcon />Change my number<ChevronDownIcon /></summary>
          <ol>
            <li>Confirm your identity on a trusted device with fresh verification.</li>
            <li>Verify the replacement number. Your old number receives an alert.</li>
            <li>Sign in again after all devices and sessions are reset. Choose which enquiries can use the new number.</li>
          </ol>
          <Link href={routes.contact + "?topic=recovery"}>Preview support options <ArrowRightIcon /></Link>
        </details>
        <details>
          <summary><ShieldCheckIcon />Recovery methods<ChevronDownIcon /></summary>
          <p>A passkey or verified recovery email will let you prove ownership without your old phone. Setup is pending. For now, keep access to a trusted browser.</p>
        </details>
      </>}
      <details open={limited}>
        <summary>Lost access to my devices<ChevronDownIcon /></summary>
        <p>Support will need to verify ownership before restoring access. Two independent reviewers must approve the request. Keep sign-in codes private.</p>
        <Link href={routes.contact + "?topic=recovery"}>Preview a recovery request <ArrowRightIcon /></Link>
      </details>
    </section>
  );
}

export function Devices({ initial, scope, code }: { initial?: Device[]; scope: string; code?: string }) {
  const { setSignedIn, signedIn, pending, sessionReady } = useCustomer();
  const [devices, setDevices] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [entry, setEntry] = useState("");
  const [target, setTarget] = useState<Device>();
  const confirm = useRef<HTMLDialogElement>(null);
  const approval = useRef<HTMLDialogElement>(null);

  async function send(action: Action) {
    if (busy) return;
    setBusy(true);
    setMessage("");
    setError("");
    try {
      const response = await fetch("/api/v1/customer/devices", {
        method: "POST", cache: "no-store", signal: AbortSignal.timeout(12000),
        headers: { "Content-Type": "application/json", "X-Device-Scope": scope },
        body: JSON.stringify(action),
      });
      const result = await response.json() as CustomerResult;
      if (result.status === "guest" || response.status === 409) {
        setSignedIn(false);
        window.location.replace(routes.home);
        return;
      }
      if (result.status === "signedIn") {
        window.location.replace(routes.devices);
        return;
      }
      if (result.status === "pending") {
        setMessage("Waiting for approval. Check the code on your trusted browser and try again.");
        return;
      }
      if (result.status === "expired") {
        setError("Check the code. It may have expired or already been used.");
        return;
      }
      if (!result.devices) throw new Error("Unavailable");
      setDevices(result.devices);
      approval.current?.close();
      confirm.current?.close();
      setEntry("");
      setMessage(action.action === "approve" ? "Approved. Select Finish on your new browser."
        : action.action === "remove" ? "Device removed and signed out." : "Device list updated.");
    } catch {
      setError("Couldn’t confirm the change. Refresh and try again.");
    } finally {
      setBusy(false);
    }
  }

  function showDialog(dialog: HTMLDialogElement | null, device?: Device) {
    setMessage("");
    setError("");
    setTarget(device);
    dialog?.showModal();
  }

  const feedback = <p className="device-feedback" role={error ? "alert" : "status"}>{busy ? "Working…" : error || message}</p>;
  return (
    <main className="devices-page">
      <BackLink href={routes.home}>Home</BackLink>
      <h1>Devices <em>&amp; recovery.</em></h1>
      {!sessionReady ? <p role="status">Checking your session…</p>
        : !((signedIn && devices) || (pending && code)) ? (
          <section>
            <h2>{signedIn || pending ? "Devices unavailable" : "Session ended"}</h2>
          </section>
        ) : (
          <div className="devices-layout">
            {pending && code ? (
              <section>
                <h2>Approve this browser</h2>
                <p>On a trusted browser, open My account → Devices &amp; recovery → Approve a device. Enter this code within five minutes of signing in.</p>
                <strong className="device-code">{code.match(/.{4}/g)?.join(" ")}</strong>
                <p>Only use this code on your own devices. Your saved creators and account history stay private until approval.</p>
                <button className="device-primary" data-press aria-busy={busy} disabled={busy} onClick={() => void send({ action: "finish" })}>Finish <ArrowRightIcon /></button>
                {feedback}
              </section>
            ) : (
              <section>
                <div className="device-title">
                  <h2>Trusted devices</h2>
                  <button data-press aria-busy={busy} disabled={busy} onClick={() => void send({ action: "list" })}>Refresh</button>
                </div>
                <p>Each browser stays trusted for 30 days after sign-in. You’ll still need a mobile code each time.</p>
                <ul>
                  {devices?.map((device) => (
                    <li key={device.id} data-current={device.current || undefined}>
                      <span className="device-mark">{device.current ? <ShieldCheckIcon /> : <CheckIcon />}</span>
                      <div>
                        <strong>{device.label}</strong>
                        <p>{device.current ? "This browser" : device.active ? "Signed in" : "Signed out"} · {date.format(new Date(device.lastUsed))} IST</p>
                        <small>Trusted until {date.format(new Date(device.expires))} IST</small>
                      </div>
                      {!device.current && <button disabled={busy} aria-label={"Remove " + device.label} onClick={() => showDialog(confirm.current, device)}>Remove</button>}
                    </li>
                  ))}
                </ul>
                <div className="device-actions">
                  <button className="device-primary" data-press disabled={busy} onClick={() => showDialog(approval.current)}>Approve a device <ArrowRightIcon /></button>
                  <button className="device-danger" disabled={busy} onClick={() => showDialog(confirm.current)}>Sign out everywhere</button>
                </div>
                {feedback}
              </section>
            )}
            <Recovery limited={!!pending} />
          </div>
        )}
      <dialog ref={approval} aria-labelledby="approve-title" onCancel={(event) => { if (busy) event.preventDefault(); }}>
        <h2 id="approve-title">Approve a device</h2>
        <p>Only approve a browser you control. It will gain access to your account for 30 days with mobile verification.</p>
        <form method="post" onSubmit={(event) => { event.preventDefault(); void send({ action: "approve", code: entry }); }}>
          <label>Code from the new browser
            <input autoComplete="off" spellCheck={false} value={entry} placeholder="16 characters"
              onChange={(event) => { setEntry(event.target.value.toUpperCase().replace(/[^0-9A-F]/g, "").slice(0, 16)); setError(""); }} />
          </label>
          <button className="device-primary" data-press aria-busy={busy} disabled={busy || entry.length !== 16}>Approve device</button>
        </form>
        <button disabled={busy} onClick={() => { setEntry(""); approval.current?.close(); }}>Cancel</button>
        {feedback}
      </dialog>
      <dialog ref={confirm} aria-labelledby="confirm-title" onCancel={(event) => { if (busy) event.preventDefault(); }}>
        <h2 id="confirm-title">{target ? "Remove this device?" : "Sign out everywhere?"}</h2>
        <p>{target ? target.label + " will be signed out and need approval again."
          : "All customer sessions will end, including this one. Trusted browsers keep their approval. Use Remove to revoke a browser’s trust."}</p>
        <button disabled={busy} onClick={() => confirm.current?.close()}>Cancel</button>
        <button className="device-primary" data-press aria-busy={busy} disabled={busy} onClick={() => void send(target ? { action: "remove", id: target.id } : { action: "everywhere" })}>
          {target ? "Remove device" : "Sign out everywhere"}
        </button>
        {feedback}
      </dialog>
    </main>
  );
}
