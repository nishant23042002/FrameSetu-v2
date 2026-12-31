"use client";

import { useRef, useState, type FormEvent } from "react";
import type { StaffDevice, StaffState } from "@framesetu/operations-contracts";
import { verifyPasskey } from "./staffRequest";

export function Devices({ staff }: { staff: Extract<StaffState, { status: "signedIn" }> }) {
  const devices = staff.devices ?? [];
  const dialog = useRef<HTMLDialogElement>(null);
  const [target, setTarget] = useState<StaffDevice | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function open(device: StaffDevice | null) {
    setTarget(device);
    setError("");
    dialog.current?.showModal();
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      const state = await verifyPasskey(target ? { type: "revoke", id: target.id } :
        { type: "add", label: String(fields.get("label")) });
      if (state.status === "updated") {
        if (target?.current) window.location.replace("/admin/sign-in");
        else {
          window.history.replaceState(null, "", "/admin#security");
          window.location.reload();
        }
        return;
      }
      setError("Couldn’t update your passkeys. Check your session and try again.");
    } catch {
      setError("Verification was interrupted. Choose an existing passkey first, then a different device for your backup.");
    }
    setBusy(false);
  }

  return (
    <section className="aw-session">
      <h3>My passkeys</h3>
      <p>Keep a second passkey on an independently accessible device. Use it to remove a lost passkey.</p>
      <ul className="aw-list">
        {devices.map(device => <li key={device.id}>
          <div><strong>{device.label}</strong><p>{device.current ? "This session" : "Backup passkey"}</p></div>
          {devices.length > 1 && <button className="ad-btn" onClick={() => open(device)}>Remove</button>}
        </li>)}
      </ul>
      <button className="ad-btn" onClick={() => open(null)}>Add passkey</button>
      <dialog ref={dialog} className="ad-dialog" aria-labelledby="passkey-title" onCancel={event => {
        if (busy) event.preventDefault();
      }}>
        <form className="ad-form" onSubmit={submit} key={target?.id ?? "add"}>
          <h2 id="passkey-title">{target ? "Remove passkey?" : "Add a backup passkey"}</h2>
          {target ? <p>Removing {target.label} ends all sessions using that passkey. Verify with another passkey.</p> : <>
            <p>Verify your existing passkey first. Then save the new passkey on a separate device.</p>
            <label>Device name<input name="label" required maxLength={60} placeholder="Security key" /></label>
          </>}
          <div className="ad-actions">
            <button className="ad-btn ad-btn--primary" disabled={busy}>{busy ? "Checking…" : "Confirm with passkey"}</button>
            <button type="button" className="ad-btn" disabled={busy} onClick={() => dialog.current?.close()}>Cancel</button>
          </div>
          {error && <p role="alert" className="ad-error">{error}</p>}
        </form>
      </dialog>
    </section>
  );
}
