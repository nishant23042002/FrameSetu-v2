"use client";

import { useState, type FormEvent } from "react";
import { ArrowRightIcon, ShieldCheckIcon } from "../../../../features/header/icons";
import { request, verifyPasskey } from "../staffRequest";

export function StaffAccess({ destination }: { destination: string }) {
  const [mode, setMode] = useState<"login" | "activate" | "recover">("login");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const invite = mode === "activate";
  const recover = mode === "recover";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const email = String(fields.get("email") ?? "").trim();
      const state = recover ? await request({ action: "recover", email }) : await verifyPasskey(invite
        ? { type: "activate", email, invitation: String(fields.get("invitation")).trim(), label: String(fields.get("label")) }
        : { type: "login" });
      if (state.status === "signedIn") {
        window.location.replace(invite && destination === "/admin" ? "/admin#security" : destination);
        return;
      }
      if (state.status === "requested") {
        setNotice("If this account is eligible, a recovery request has been recorded. Contact the independent recovery team. Access requires two approvals.");
      } else if (state.status === "unavailable") setError("Staff access is temporarily unavailable. Try again.");
      else setError("We couldn’t verify your details. Check your invitation or passkey and wait before retrying.");
    } catch {
      setError("Passkey verification couldn’t finish. Check your device, unlock it and try again.");
    }
    setBusy(false);
  }

  function switchMode(value: typeof mode) {
    setMode(value);
    setError("");
    setNotice("");
  }

  return (
    <section className="staff-access" aria-labelledby="staff-title">
      <h1 id="staff-title">{invite ? "Activate invitation" : recover ? "Recover access" : "Staff sign-in"}</h1>
      <p>{invite ? "Use your 24-hour invitation to create a passkey on a private device." :
        recover ? "Use a backup passkey if you have one. If you lost every device, request independent recovery." :
        "Use your device PIN, fingerprint or face recognition to unlock your staff passkey."}</p>
      <form onSubmit={submit} method="post" key={mode}>
        <fieldset disabled={busy}>
          {mode !== "login" && <>
            <label htmlFor="staff-email">Staff email</label>
            <input id="staff-email" name="email" type="email" autoComplete="username" maxLength={254} required />
          </>}
          {invite && <>
            <label htmlFor="staff-invite">Invitation code</label>
            <input id="staff-invite" type="password" name="invitation" autoComplete="off" required minLength={43} maxLength={43} />
            <label htmlFor="staff-label">Device name</label>
            <input id="staff-label" name="label" maxLength={60} placeholder="Work laptop" required />
          </>}
          <button type="submit" className="staff-primary" disabled={busy}>
            <ShieldCheckIcon />{busy ? "Checking…" : invite ? "Create passkey" : recover ? "Request recovery" : "Sign in with passkey"}<ArrowRightIcon />
          </button>
        </fieldset>
      </form>
      {error && <p role="alert" className="staff-error">{error}</p>}
      {notice && <p role="status" className="staff-notice">{notice}</p>}
      <div className="staff-options">
        {mode === "login" ? <>
          <button className="staff-link" disabled={busy} onClick={() => switchMode("activate")}>Activate invitation</button>
          <button className="staff-link" disabled={busy} onClick={() => switchMode("recover")}>Lost access?</button>
        </> : <button className="staff-link" disabled={busy} onClick={() => switchMode("login")}>Back to sign-in</button>}
      </div>
    </section>
  );
}
