"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { creatorRequest } from "../../../../features/creators/creatorRequest";
import { useCreatorSession } from "../../../../features/creators/CreatorSession";
import { routes } from "../../../../features/header/content";
import { ArrowRightIcon, CheckIcon, ChevronDownIcon, MailIcon, ShieldCheckIcon, SparklesIcon } from "../../../../features/header/icons";
import { works } from "../../../../features/inspiration/works";
import { BackLink } from "../../../../features/back-link/BackLink";

const tasks = [
  ["account", "Account & terms", "Have your full name ready. You’ll confirm your mobile number, accept the terms and acknowledge the privacy notice."],
  ["business", "Business identity", "Choose a public name, primary town and short introduction. Prepare a portrait or logo and a cover image."],
  ["services", "Services & coverage", "Choose at least one service. List the towns you cover, how you deliver the work and a price range per event or session."],
  ["packages", "Packages", "Write a short description of what each offer includes. You can add packages and extras if you offer them."],
  ["portfolio", "Portfolio & rights", "Select work for each category and confirm that you have permission to publish it. Match each project to an offer."],
  ["contact", "Contact permissions", "Choose where to receive enquiries. Decide whether to allow public calls or WhatsApp messages on a verified business number."],
  ["review", "Preview & submit", "Check your public details, permissions and trial terms. Your profile will need approval before publication."],
] as const;

const photo = works[0];

function Activity() {
  return (
    <aside className="studio-activity" aria-label="Business activity">
      <figure>
        <Image src={photo.src} alt={photo.alt} fill unoptimized style={{ objectPosition: photo.position }} />
        <figcaption>Photo by {photo.creator}</figcaption>
      </figure>
      <div className="studio-updates">
        <details>
          <summary><MailIcon />Enquiries <span>0</span><ChevronDownIcon /></summary>
          <p>New enquiries will appear here once your profile is published.</p>
        </details>
        <details>
          <summary><SparklesIcon />Notifications <span>0</span><ChevronDownIcon /></summary>
          <p>Review updates and renewal reminders will appear here.</p>
        </details>
        <details>
          <summary>Renewal <span>No date yet</span><ChevronDownIcon /></summary>
          <p>Your free month begins at first publication. After that, renew manually for ₹999/month plus applicable taxes and permitted fees.</p>
          <Link href={routes.join}>View pricing <ArrowRightIcon /></Link>
        </details>
      </div>
    </aside>
  );
}

export function Dashboard({ prepared, scope }: { prepared?: string[]; scope: string }) {
  const { signedIn, setSignedIn } = useCreatorSession();
  const [completed, setCompleted] = useState(prepared);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const nextTask = useRef<HTMLElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const next = tasks.find(([id]) => !completed?.includes(id));

  useEffect(() => {
    if (!saved) return;
    (nextTask.current ?? progress.current)?.focus({ preventScroll: true });
  }, [completed, saved]);

  async function mark(step: string, ready: boolean) {
    if (busy || !completed) return;
    setBusy(true);
    setSaved(false);
    setError("");
    const result = await creatorRequest({ action: "prepare", scope, step, ready });
    if (result.status === "guest" || result.status === "expired") {
      setSignedIn(false);
      window.location.replace(routes.creatorSignIn);
      return;
    }
    if (result.status === "signedIn" && result.prepared) {
      setCompleted(result.prepared);
      setSaved(true);
    }
    else setError("Couldn’t save this change. Please try again.");
    setBusy(false);
  }

  return (
    <main className="studio-page">
      <BackLink href={routes.home}>Home</BackLink>
      <div className="studio-heading">
        <h1>Creator <em>Studio</em></h1>
        <Link href={routes.creatorSignIn}><ShieldCheckIcon /> Creator security</Link>
      </div>
      {!completed ? <p role="alert">Your checklist is unavailable. <button onClick={() => window.location.reload()}>Try again</button></p> : (
        <div className="studio-layout">
          <section className="studio-checklist" aria-labelledby="studio-title">
            <div className="studio-title">
              <h2 id="studio-title">Application</h2>
              <span>Not submitted</span>
            </div>
            <p>Your profile is private. Start with Account &amp; terms, then prepare the remaining steps for your application.</p>
            <div className="studio-progress" ref={progress} tabIndex={-1}>
              <strong>{next ? "Next up · " + next[1] : "Preparation complete"}</strong>
              <span>{completed.length} of {tasks.length} prepared</span>
            </div>
            <div className="studio-track" aria-hidden="true">
              {tasks.map(([id]) => <span key={id} data-ready={completed.includes(id)} />)}
            </div>
            <ol>
              {tasks.map(([id, title, description], index) => (
                <li key={id}>
                  <details name="preparation" open={id === next?.[0]}>
                    <summary ref={id === next?.[0] ? nextTask : undefined}>
                      <span className="studio-step" data-ready={completed.includes(id)}>
                        {completed.includes(id) ? <CheckIcon /> : index + 1}
                      </span>
                      {title} <ChevronDownIcon />
                    </summary>
                    <div className="studio-task">
                      <p>{description}</p>
                      {id === "account" ? <Link href={routes.creatorAccount}>
                        {completed.includes(id) ? "Edit account details" : "Open Account & terms"} <ArrowRightIcon />
                      </Link> : <button type="button" disabled={busy} onClick={() => void mark(id, !completed.includes(id))}>
                        {completed.includes(id) ? "Undo preparation" : "Mark as prepared"} <CheckIcon />
                      </button>}
                    </div>
                  </details>
                </li>
              ))}
            </ol>
            {error && <p role="alert">{error}</p>}
            <p role="status">{busy ? "Saving…" : saved && signedIn ? "Preparation saved to your creator account." : ""}</p>
          </section>
          <Activity />
        </div>
      )}
    </main>
  );
}
