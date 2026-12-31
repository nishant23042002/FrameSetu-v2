"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Settings } from "@framesetu/operations-contracts";
import { useCustomer } from "../../../../features/customer/CustomerAccess";
import { routes } from "../../../../features/header/content";
import { ArrowRightIcon, CheckIcon, ShieldCheckIcon } from "../../../../features/header/icons";
import { recipients } from "../../../(guest)/track/sample";
import { BackLink } from "../../../../features/back-link/BackLink";

const preferences = [
  { key: "reminders", title: "Enquiry reminders", description: "Follow-ups on days 2, 7 and 15 for open enquiries you’ve linked." },
  { key: "reviews", title: "Review invitations", description: "One invitation after you confirm completed work." },
  { key: "areaAlerts", title: "Area alerts", description: "Hear when a service you requested reaches your town." },
  { key: "news", title: "News and offers", description: "Occasional FrameSetu updates and promotions." },
] as const;

type Change = { action: "name"; name: string } | { action: "preference"; key: typeof preferences[number]["key"]; value: boolean };

export function AccountSettings({ initial, scope }: { initial?: Settings; scope: string }) {
  const { linked, sessionReady, signedIn, open } = useCustomer();
  const [settings, setSettings] = useState(initial);
  const [name, setName] = useState(initial?.name ?? "");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const closure = useRef<HTMLDialogElement>(null);
  const sharing = linked && recipients.filter(({ slug }) => !linked.withdrawn.includes(slug));

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 2600);
    return () => window.clearTimeout(timer);
  }, [notice]);

  async function save(change: Change) {
    if (busy || !settings) return;
    if (change.action === "preference") setSettings({ ...settings, [change.key]: change.value });
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/v1/customer/settings", {
        method: "POST", cache: "no-store", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...change, scope }), signal: AbortSignal.timeout(12000),
      });
      if (response.status === 401 || response.status === 409) {
        setSettings(undefined);
        return;
      }
      if (!response.ok) throw new Error("Unable to save");
      const next = await response.json() as Settings;
      setSettings(next);
      if (change.action === "name") setName(next.name);
      setNotice(change.action === "name" ? "Name saved" : "Preference saved");
    } catch {
      setSettings(settings);
      setError("Couldn’t save your changes. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="settings-page">
      <BackLink href={routes.home}>Home</BackLink>
      <h1>Account <em>settings.</em></h1>
      {!sessionReady ? <p role="status">Checking your session…</p> : !signedIn || !settings ? (
        <section>
          <h2>{initial ? "Check your session" : "Settings unavailable"}</h2>
          <button type="button" onClick={() => window.location.reload()}>Try again</button>
          {!signedIn && <button type="button" onClick={() => open()}>Sign in</button>}
        </section>
      ) : (
        <div className="settings-layout">
          <div>
            <section>
              <h2>Your profile</h2>
              <form method="post" onSubmit={(event) => { event.preventDefault(); void save({ action: "name", name }); }}>
                <label htmlFor="display-name">Name <span>Optional</span></label>
                <div className="settings-name">
                  <input id="display-name" maxLength={80} autoComplete="name" readOnly={busy} value={name}
                    onChange={(event) => { setName(event.target.value); setNotice(""); }} />
                  <button type="submit" data-press aria-busy={busy} disabled={busy || name.trim() === settings.name}>Save name</button>
                </div>
              </form>
              <p className="settings-verified"><ShieldCheckIcon width={18} height={18} /> Mobile verified</p>
              <Link href={routes.devices}>Devices &amp; recovery <ArrowRightIcon width={16} height={16} /></Link>
            </section>
            <section>
              <h2>Sharing & privacy</h2>
              <p>{sharing?.length ? `Sample enquiry shared with ${sharing.map(({ creator }) => creator.name).join(", ")}.` : "No linked enquiries are sharing your details."}</p>
              <Link href={routes.enquiries}>Manage linked enquiries <ArrowRightIcon width={16} height={16} /></Link>
              <Link href={routes.contact + "?topic=privacy"}>Request a copy or deletion <ArrowRightIcon width={16} height={16} /></Link>
              <button className="settings-close" type="button" onClick={() => closure.current?.showModal()}>Close my account</button>
            </section>
          </div>
          <section className="settings-notifications">
            <h2>Notifications</h2>
            <p>These choices apply to your account. Guest enquiries keep their own preferences.</p>
            {preferences.map(({ key, title, description }) => (
              <label className="settings-switch" key={key}>
                <span><strong>{title}</strong><small>{description}</small></span>
                <input type="checkbox" role="switch" aria-label={title} checked={settings[key]} disabled={busy}
                  onChange={(event) => void save({ action: "preference", key, value: event.target.checked })} />
              </label>
            ))}
            <p>Preferences are saved now. Notification delivery is still in preview.</p>
          </section>
          <div className="settings-feedback">
            {error && <p role="alert">{error}</p>}
            <p role="status">{busy ? "Saving…" : notice && <><CheckIcon width={17} height={17} /> {notice}</>}</p>
          </div>
          <dialog ref={closure} aria-labelledby="closure-title">
            <h2 id="closure-title">Close your account?</h2>
            <p>Closure would remove saved creators, unlink enquiries and end your sessions. Existing bookings remain in place.</p>
            <p>Closure requires fresh verification. The support form is a preview and cannot close your account yet.</p>
            <button type="button" onClick={() => closure.current?.close()}>Keep account</button>
            <Link href={routes.contact + "?topic=privacy"}>Preview privacy request <ArrowRightIcon width={16} height={16} /></Link>
          </dialog>
        </div>
      )}
    </main>
  );
}
