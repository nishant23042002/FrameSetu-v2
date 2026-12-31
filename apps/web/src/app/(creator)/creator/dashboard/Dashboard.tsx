"use client";

import Image from "next/image";
import Link from "next/link";
import type { Submission } from "@framesetu/operations-contracts";
import { BackLink } from "../../../../features/back-link/BackLink";
import { applicationSteps as steps, type ApplicationStepId } from "../../../../features/creator-application/steps";
import { routes } from "../../../../features/header/content";
import { ArrowRightIcon, CheckIcon, ChevronDownIcon, ShieldCheckIcon } from "../../../../features/header/icons";
import { works } from "../../../../features/inspiration/works";
import { LinkBusy } from "../../../../features/press/LinkBusy";

/** What to have ready for each step, and what its link is called once there is something to change. */
const about: Record<ApplicationStepId, { edit: string; description: string }> = {
  account: {
    edit: "Edit account details",
    description: "Have your full name ready. You’ll confirm your mobile number, accept the terms and acknowledge the privacy notice.",
  },
  business: {
    edit: "Edit business identity",
    description: "Choose a public name, primary town and short introduction. Prepare a portrait or logo and a cover image.",
  },
  services: {
    edit: "Edit services & coverage",
    description: "Add at least one service with your speciality, delivery, service areas and estimated price range.",
  },
  packages: {
    edit: "Edit packages",
    description: "Optional. Bundle services into a fixed-price package or show a range for flexible work.",
  },
  portfolio: {
    edit: "Edit portfolio & rights",
    description: "Select work for each category and confirm that you have permission to publish it. Match each project to an offer.",
  },
  contact: {
    edit: "Edit contact permissions",
    description: "Choose where to receive enquiries. Decide whether to allow public calls or WhatsApp messages on a verified business number.",
  },
  review: {
    edit: "View submission",
    description: "Check your public details, permissions and trial terms. Your profile will need approval before publication.",
  },
};

/** Packages can be left empty, and sending the application is not something to prepare. */
const required = steps.filter(step => !step.optional && step.id !== "review");
const date = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" });
const photo = works[0];

/** One arc for each required step, gold once it is done. */
function Ring({ filled }: { filled: boolean[] }) {
  const around = 2 * Math.PI * 34;
  const part = around / filled.length;
  return (
    <svg viewBox="0 0 80 80" aria-hidden="true">
      {filled.map((done, index) => (
        <circle key={index} cx="40" cy="40" r="34" data-done={done || undefined}
          strokeDasharray={`${part - 10} ${around - part + 10}`} strokeDashoffset={-index * part - 5} />
      ))}
    </svg>
  );
}

function Guidance() {
  return (
    <aside className="studio-activity" aria-label="Application guidance">
      <details open>
        <summary>What happens after approval? <ChevronDownIcon /></summary>
        <p>Approval unlocks Creator Studio. You choose when to publish your approved profile and start your free month.</p>
      </details>
      <details>
        <summary>Trial and renewal <ChevronDownIcon /></summary>
        <p>Renew manually for ₹999/month plus applicable taxes and permitted fees. If coverage ends, your portfolio stays private and new enquiries stop.</p>
        <Link href={routes.join}>View pricing <ArrowRightIcon /></Link>
      </details>
      <Link className="studio-help" href={routes.contact}>Contact support <ArrowRightIcon /></Link>
    </aside>
  );
}

function Application({ prepared, submitted }: { prepared: string[]; submitted?: Submission }) {
  const next = steps.find(step => !prepared.includes(step.id));
  const current = submitted || !next ? steps[steps.length - 1]! : next;
  const filled = required.map(step => !!submitted || prepared.includes(step.id));
  const count = filled.filter(Boolean).length;
  const complete = count === required.length && prepared.includes("packages");
  // The server counts empty packages as ready, so their absence means one was started and not finished.
  const unfinishedPackage = current.id === "packages";

  return <>
    <section className="studio-next" aria-labelledby="next-title">
      <div className="studio-next-copy">
        <p className="studio-count">
          <span className="studio-ring"><Ring filled={filled} /><b>{count}</b></span>
          <span>of {required.length} required steps done<small>Packages is optional</small></span>
        </p>
        <p className="studio-where">
          {submitted ? "Revision " + submitted.revision + ", submitted " + date.format(new Date(submitted.date)) :
            "Next up, step " + (steps.indexOf(current) + 1) + " of " + steps.length}
        </p>
        <h2 id="next-title">{submitted?.decision ? submitted.decision.outcome === "approved" ? "Approved" : "Rejected" : submitted ? "Awaiting review" : current.title}</h2>
        <p>{submitted?.decision ? "See the decision and next steps in Application status." : submitted ? "Your application is locked for review. View the submitted profile or withdraw it to make changes." :
          unfinishedPackage ? "A package you added isn’t finished. Complete it or remove it before you submit." : about[current.id].description}</p>
        <div className="studio-next-actions">
          <Link href={current.href} data-press>{submitted ? "View submission" : "Open " + current.title} <LinkBusy><ArrowRightIcon /></LinkBusy></Link>
          <Link href={routes.creatorStatus}>Application status</Link>
        </div>
      </div>
      <figure>
        <Image src={photo.src} alt={photo.alt} fill unoptimized loading="eager" />
        <figcaption>Photo by {photo.creator}</figcaption>
      </figure>
    </section>
    <div className="studio-layout">
      <section className="studio-checklist" aria-labelledby="studio-title">
        <div className="studio-title">
          <h2 id="studio-title">Your checklist</h2>
          <span>{submitted ? "Submitted" : "Not submitted"}</span>
        </div>
        {!submitted && <p>Your profile stays private during review. Complete the steps below to prepare your application.</p>}
        <ol>
          {steps.map((step, index) => {
            const review = step.id === "review";
            const ready = prepared.includes(step.id);
            // A tick on an empty optional step would claim work nobody did.
            const done = ready && !step.optional;
            const locked = !!submitted && !review;
            const [state, label] = locked ? ["locked", "Locked for review"] :
              review ? submitted ? ["done", "Submitted"] : complete ? ["next", "Ready"] : ["todo", "Last step"] :
              step.optional ? ready ? ["todo", "Optional"] : ["attention", "Needs attention"] :
              done ? ["done", "Done"] : step.id === next?.id ? ["next", "Next up"] : ["todo", "To do"];
            const content = <>
              <span className="studio-step" aria-hidden="true">{done ? <CheckIcon /> : index + 1}</span>
              <span className="studio-words">
                <span className="studio-name">
                  <strong>{step.title}</strong>
                  <span className="studio-state" id={"state-" + step.id}>{label}</span>
                </span>
                <span className="studio-about" id={"about-" + step.id}>{about[step.id].description}</span>
              </span>
            </>;
            return (
              <li key={step.id} data-state={state} data-done={done || undefined}>
                {locked ? <div className="studio-row">{content}</div> : (
                  <Link className="studio-row" href={step.href} aria-describedby={"state-" + step.id + " about-" + step.id}
                    aria-label={review ? submitted ? about.review.edit : "Open " + step.title : done ? about[step.id].edit : "Open " + step.title}>
                    {content}
                    <span className="studio-go">
                      <span>{review && submitted ? "View" : done ? "Edit" : "Open"}</span>
                      <ArrowRightIcon />
                    </span>
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </section>
      <Guidance />
    </div>
  </>;
}

export function Dashboard({ prepared, submitted }: { prepared?: string[]; submitted?: Submission }) {
  return (
    <main className="studio-page">
      <BackLink href={routes.home}>Home</BackLink>
      <div className="studio-heading">
        <h1>My <em>Application</em></h1>
        <Link href={routes.creatorSignIn}><ShieldCheckIcon /> Creator security</Link>
      </div>
      {!prepared ? <p role="alert">Your checklist is unavailable. <button onClick={() => window.location.reload()}>Try again</button></p> :
        <Application prepared={prepared} submitted={submitted} />}
    </main>
  );
}
