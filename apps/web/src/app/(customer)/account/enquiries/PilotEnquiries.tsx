"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { creators } from "../../../../features/creators/creators";
import { pilotRequest } from "../../../../features/enquiry/pilotRequest";
import { routes } from "../../../../features/header/content";
import { BackLink } from "../../../../features/back-link/BackLink";

const date = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

export function PilotEnquiries() {
  const [data, setData] = useState<Awaited<ReturnType<typeof pilotRequest>>>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    pilotRequest({ action: "list" }).then(result => {
      if (active) setData(result);
    }).catch(() => {
      if (active) setError("Unable to load test enquiries. Refresh or sign in again.");
    });
    return () => { active = false; };
  }, []);

  async function remove(id: string) {
    if (!data || busy) return;
    setError("");
    setBusy(true);
    try {
      setData(await pilotRequest({ action: "remove", id }, data.scope));
    } catch {
      setError("Couldn’t remove the sample. Refresh and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="enquiries-page">
      <BackLink href={routes.home}>Home</BackLink>
      <header>
        <h1>My <em>enquiries.</em></h1>
        <p>These test enquiries save only the creators and services you chose. No creator receives a message.</p>
      </header>
      <div className="enquiries-bar">
        <Link href={routes.creators}>Browse creators</Link>
        <Link href={routes.track}>Try sample tracking</Link>
      </div>
      {error && <p role="alert">{error}</p>}
      {!data && !error && <p role="status">Loading your test enquiries…</p>}
      {data?.enquiries.length === 0 && <section className="enquiries-empty">
        <h2>No test enquiries yet</h2>
        <p>Choose a creator, review an enquiry and save it here.</p>
      </section>}
      {data?.enquiries.map(item => (
        <article className="enquiries-empty" key={item.id}>
          <p>Test enquiry · {date.format(new Date(item.created))} IST</p>
          {item.recipients.map(({ profile, service }) => (
            <h2 key={profile}>{creators.find(creator => creator.slug === profile)?.name ?? profile} · {service}</h2>
          ))}
          <button type="button" disabled={busy} onClick={() => void remove(item.id)}>Remove test enquiry</button>
        </article>
      ))}
    </main>
  );
}
