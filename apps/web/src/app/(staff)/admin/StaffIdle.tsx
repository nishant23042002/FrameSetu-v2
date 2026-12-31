"use client";

import { useEffect, useRef, useState } from "react";
import { staffSignInPath } from "./destination";
import { request } from "./staffRequest";

export function StaffIdle({ expiresAt }: { expiresAt: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [seconds, setSeconds] = useState(60);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const stay = useRef<() => void>(null);

  useEffect(() => {
    let deadline = Date.parse(expiresAt);
    let nextRenewal = 0;
    let pending = false;
    let active = true;
    function leave() {
      active = false;
      document.body.inert = true;
      window.location.replace(staffSignInPath(location.pathname + location.hash));
    }
    function tick() {
      if (!active) return;
      const remaining = Math.ceil((deadline - Date.now()) / 1000);
      if (remaining <= 0) return leave();
      if (remaining <= 60) {
        setSeconds(remaining);
        if (!dialog.current?.open) dialog.current?.showModal();
      }
    }
    async function renew(explicit: boolean) {
      if (pending || !active) return;
      pending = true;
      nextRenewal = Date.now() + 30000;
      setBusy(true);
      const state = await request({ action: "activity" });
      if (!active) return;
      pending = false;
      setBusy(false);
      if (state.status === "unavailable") return setFailed(true);
      if (state.status !== "signedIn" || !state.expiresAt) return leave();
      deadline = Date.parse(state.expiresAt);
      setFailed(false);
      if (deadline - Date.now() > 60000) dialog.current?.close();
      else if (explicit) setFailed(true);
      tick();
    }
    stay.current = () => void renew(true);
    function activity(event: Event) {
      if (event.isTrusted && !dialog.current?.open && Date.now() >= nextRenewal) void renew(false);
    }
    function restore(event: PageTransitionEvent) {
      if (event.persisted) window.location.reload();
    }
    const events = ["pointerdown", "keydown", "input"];
    for (const name of events) document.addEventListener(name, activity, true);
    window.addEventListener("pageshow", restore);
    const clock = window.setInterval(tick, 1000);
    tick();
    return () => {
      active = false;
      window.clearInterval(clock);
      for (const name of events) document.removeEventListener(name, activity, true);
      window.removeEventListener("pageshow", restore);
    };
  }, [expiresAt]);

  return (
    <dialog ref={dialog} className="ad-dialog" aria-labelledby="session-warning" onCancel={event => event.preventDefault()}>
      <h2 id="session-warning">Your session is ending</h2>
      <p role="timer">Sign-out in {seconds} seconds. Unsaved notes will be cleared.</p>
      {failed && <p role="alert">Your session could not be extended. Check your connection or sign in again.</p>}
      <div className="ad-idle-actions">
        <button className="ad-btn ad-btn--primary" disabled={busy} onClick={() => stay.current?.()}>Stay signed in</button>
        <button className="ad-btn" disabled={busy} onClick={async () => {
          setBusy(true);
          const result = await request({ action: "logout" });
          if (result.status === "unavailable") {
            setBusy(false);
            setFailed(true);
          } else window.location.replace("/admin/sign-in");
        }}>Sign out</button>
      </div>
    </dialog>
  );
}
