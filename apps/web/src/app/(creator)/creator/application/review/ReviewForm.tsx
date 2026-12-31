"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { familyLabels, serviceName } from "@framesetu/contracts/catalogue";
import { offerIssue, packageIssue, projectIssue, trialVersion, type CreatorReview, type CreatorReviewAction } from "@framesetu/operations-contracts";
import { ApplicationShell } from "../../../../../features/creator-application/ApplicationShell";
import { goTo } from "../../../../../features/creator-application/entries";
import { applicationSteps } from "../../../../../features/creator-application/steps";
import { creatorRequest } from "../../../../../features/creators/creatorRequest";
import { routes } from "../../../../../features/header/content";
import { ArrowRightIcon, CheckIcon, ChevronDownIcon, ShieldCheckIcon } from "../../../../../features/header/icons";
import { LinkBusy } from "../../../../../features/press/LinkBusy";
import { ProfilePreview } from "./ProfilePreview";

/** The six steps the server has to count as ready before it takes an application. */
const sections = applicationSteps.filter(item => item.id !== "review");
type Section = Exclude<(typeof applicationSteps)[number]["id"], "review">;

const confirmations = [
  "I own this business or have authority to represent it.",
  "The details, prices and permissions are accurate.",
  "I authorise publication of the approved public fields when I choose to publish.",
  "I accept the trial and renewal terms above.",
];

const journey = [
  ["Submit", "Your details are locked while they are checked."],
  ["Team review", "FrameSetu checks your identity, contact details, pricing and portfolio permissions."],
  ["Approval", "Creator Studio unlocks for you."],
  ["Publish", "You choose when. Your free month starts then."],
];

const submittedOn = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" });
const count = (total: number, word: string) => total + " " + word + (total === 1 ? "" : "s");

/** What a ready section holds, in a line. */
function holds(id: Section, { account, business, services, packages, portfolio, contact }: CreatorReview) {
  switch (id) {
    case "account": return account.name + " · terms and privacy accepted";
    case "business": return [business.name, business.base, business.kind === "studio" ? "Studio" : "Individual"].join(" · ");
    case "services": {
      const names = services.offers.map(item => serviceName(item.service, services.offers));
      return names.slice(0, 2).join(", ") + (names.length > 2 ? " and " + (names.length - 2) + " more" : "");
    }
    case "packages": return packages.items.length ? count(packages.items.length, "package") : "None added. Packages are optional.";
    case "portfolio": return count(portfolio.projects.length, "project");
    case "contact": return contact.call || contact.whatsapp ?
      ["Enquiry form", contact.call && "Call", contact.whatsapp && "WhatsApp"].filter(Boolean).join(", ") :
      "Enquiry form only. Your phone number stays private.";
  }
}

/** The first thing keeping a section from being ready, so nobody has to open the step to find out. */
function lacks(id: Section, { account, business, services, packages, portfolio }: CreatorReview) {
  const needed = (gaps: (string | false)[]) => {
    const names = gaps.filter(Boolean);
    return names.length ? "Still needed: " + names.join(", ") + "." : "";
  };
  const name = (service: string) => serviceName(service, services.offers);
  switch (id) {
    case "account": return needed([
      !/\p{L}/u.test(account.name) && "your name",
      !(account.terms && account.privacy) && "your acceptance of the terms and privacy notice",
    ]);
    case "business": return needed([
      !business.name && "business name",
      !/\p{L}/u.test(business.contact) && "contact person",
      !business.base && "town",
      !business.coverage.length && "areas you cover",
      !business.introduction && "introduction",
      !business.portrait && "portrait",
      !business.cover && "cover image",
    ]);
    case "services": {
      if (!services.offers.length) return "Add at least one service.";
      const offer = services.offers.find(item => offerIssue(item));
      return offer ? name(offer.service) + ": " + offerIssue(offer) : "";
    }
    case "packages": {
      const item = packages.items.find(entry => packageIssue(entry, services.offers));
      return item ? (item.title || "Untitled package") + ": " + packageIssue(item, services.offers) : "";
    }
    case "portfolio": {
      if (!services.offers.length) return "Add your services first.";
      const project = portfolio.projects.find(item => projectIssue(item.details, services.offers));
      if (project) return project.details.title + ": " + projectIssue(project.details, services.offers);
      const shown = (service: string) => portfolio.projects.some(item => item.details.service.startsWith(service));
      const family = services.offers.map(item => item.service.split(".")[0]!).find(key => !shown(key + "."));
      if (family) return "Add a project for " + familyLabels[family as keyof typeof familyLabels] + ".";
      return services.offers.some(item => item.service === "makeup.training") && !shown("makeup.training") ?
        "Add a project for Makeup Training." : "";
    }
    case "contact": return "Choose how you can be reached, then save.";
  }
}

const linkNames = { instagram: "Instagram", facebook: "Facebook", linkedin: "LinkedIn", website: "Website" };

function PrivateDetails({ review }: { review: CreatorReview }) {
  const { account, business, portfolio, contact } = review;
  const rows = [
    ["Your name", account.name || "Name pending"],
    ["Sign-in number", account.mobileSuffix ? "Mobile ending " + account.mobileSuffix : "Verified mobile"],
    ["Email", account.email],
    ["Business representative", business.contact],
    ["Secondary email", contact.secondary],
    ["Business number", contact.mobile && !contact.call && !contact.whatsapp ? "+91 " + contact.mobile : ""],
    ["SMS alerts", contact.notify ? "On" : "Off"],
    ...Object.entries(portfolio.links).map(([key, value]) => [linkNames[key as keyof typeof linkNames], value]),
  ].filter(row => row[1]);
  return (
    <details className="review-private">
      <summary><ShieldCheckIcon />Private details<ChevronDownIcon /></summary>
      <p className="review-lead">Only you and authorised reviewers can see these details.</p>
      <dl>
        {rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        {portfolio.projects.map(({ id, details }) => <div key={id}>
          <dt>{details.title}</dt>
          <dd>{details.permission && details.people ? "Permissions recorded" : "Check permissions"}
            {details.video && <><br />{details.video}</>}</dd>
        </div>)}
      </dl>
    </details>
  );
}

export function ReviewForm({ initial, scope }: { initial?: CreatorReview; scope: string }) {
  const [checked, setChecked] = useState([false, false, false, false]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  // Submit was pressed with a box still unticked.
  const [asked, setAsked] = useState(false);
  const confirmation = useRef<HTMLDialogElement>(null);
  const submitted = initial?.submitted;
  const shell = {
    step: "review" as const,
    title: submitted ? "Application" : "Preview &",
    accent: submitted ? "submitted" : "submit",
    intro: submitted?.decision ? "Your review is complete. View the decision in Application status." : submitted ? "Your application is with the FrameSetu team. Here is what you sent." :
      "See your profile as customers will, confirm the terms, then send it for review.",
    note: <>
      <ShieldCheckIcon />
      <h2>Stays private</h2>
      <p>Only the FrameSetu team sees your application. Nothing goes public until you are approved and choose to publish.</p>
    </>,
    dirty: false,
  };
  if (!initial) return (
    <ApplicationShell {...shell} busy={false}>
      <div className="apply-card"><div className="apply-section">
        <p role="alert">Your preview is unavailable. <button type="button" onClick={() => window.location.reload()}>Try again</button></p>
      </div></div>
    </ApplicationShell>
  );

  const { prepared, revision } = initial;
  const remaining = sections.filter(item => !prepared.includes(item.id));
  const next = remaining[0];
  const unticked = checked.filter(item => !item).length;
  const reminder = asked && !submitted && !next && unticked > 0 ? "Tick all four confirmations to submit." : "";
  const progress = submitted ? 1 : (sections.length - remaining.length + (next ? 0 : 4 - unticked)) / 10;

  function ask() {
    if (!submitted && unticked) {
      setAsked(true);
      goTo("review-confirm-" + checked.indexOf(false));
      return;
    }
    setError("");
    confirmation.current?.showModal();
  }

  async function confirm() {
    if (busy || (!submitted && (next || unticked))) return;
    setBusy(true);
    setError("");
    const action: CreatorReviewAction = submitted
      ? { action: "withdrawApplication", scope, revision: submitted.revision }
      : { action: "submitApplication", scope, revision, version: trialVersion,
          authority: true, accurate: true, publication: true, trial: true };
    const result = await creatorRequest(action);
    if (result.status === "signedIn") {
      window.location.replace(routes.creatorStatus);
      return;
    }
    setBusy(false);
    confirmation.current?.close();
    setError(result.status === "conflict" ? "Your application changed. Reload to review the latest version." :
      "We couldn’t confirm the result. Reload to check your application status.");
  }

  return (
    <ApplicationShell {...shell} prepared={prepared} busy={busy}>
      <div className="review-stack">
        <section className="apply-card" aria-labelledby="review-state">
          <div className="apply-section">
            <div className="review-subhead">
              <h2 className="review-title" id="review-state">
                {submitted ? "Awaiting review" : next ? "Finish your draft" : "Ready for review"}
              </h2>
              {!submitted && <span>{sections.length - remaining.length} of {sections.length} sections ready</span>}
            </div>
            <p className="review-lead">
              {submitted ? <>Submitted {submittedOn.format(new Date(submitted.date))} · Revision {submitted.revision}.
                To change anything, withdraw your application first.</> :
                next ? "Finish the sections marked below, then you can submit." :
                  "Check your profile below, then confirm the trial terms."}
            </p>
            {!submitted && <ul className="review-rows">
              {sections.map(item => {
                const done = prepared.includes(item.id);
                return (
                  <li key={item.id} id={"review-row-" + item.id} tabIndex={-1} data-ready={done || undefined}>
                    <span className="review-mark" aria-hidden="true">{done && <CheckIcon />}</span>
                    <span className="review-what">
                      <strong>{item.title}</strong>
                      <small>{done ? holds(item.id as Section, initial) :
                        lacks(item.id as Section, initial) || "Open this step to finish it."}</small>
                    </span>
                    <Link className="review-go" data-press href={item.href} aria-label={(done ? "Edit " : "Finish ") + item.title}>
                      {done ? "Edit" : "Finish"} <LinkBusy><ArrowRightIcon /></LinkBusy>
                    </Link>
                  </li>
                );
              })}
            </ul>}
          </div>
          <div className="apply-section">
            <h3 className="review-after" id="review-after">{submitted ? "Where it stands" : "What happens after you submit"}</h3>
            <ol className="review-track" aria-labelledby="review-after">
              {journey.map(([title, about], index) => (
                <li key={title} data-done={index < (submitted ? 1 : 0) || undefined}
                  aria-current={index === (submitted ? 1 : 0) ? "step" : undefined}>
                  <strong>{title}</strong>{about}
                </li>
              ))}
            </ol>
          </div>
        </section>

        <div className="review-label">
          <h2>Customer preview</h2>
          <span>{submitted ? "Private submission" : "Private draft"}</span>
          <p>Your profile as customers will see it once you publish.</p>
        </div>
        <ProfilePreview review={initial} editable={!submitted} />

        <div className="apply-card">
          <div className="apply-section review-private-section"><PrivateDetails review={initial} /></div>
          {!submitted && <fieldset className="apply-section review-terms">
            <legend>Trial &amp; renewal</legend>
            <div className="apply-before">
              <p>Your first publication starts one free calendar month. Renew manually for ₹999 per month plus applicable taxes and permitted fees.</p>
              <p>Without renewal, your listing goes private and new enquiries stop. Bookings are never guaranteed.</p>
            </div>
            {next ? <p className="review-lead">The four confirmations appear here once every section is ready.</p> :
              <div className="apply-checks">
                {confirmations.map((label, index) => (
                  <label className="apply-check" key={label} data-invalid={(reminder && !checked[index]) || undefined}>
                    <input id={"review-confirm-" + index} type="checkbox" checked={checked[index]} disabled={busy}
                      onChange={event => {
                        const value = event.target.checked;
                        setChecked(current => current.map((item, i) => i === index ? value : item));
                      }} />
                    {label}
                  </label>
                ))}
                {reminder && <p className="apply-error">{reminder}</p>}
              </div>}
          </fieldset>}
        </div>
      </div>

      <div className="apply-dock">
        <span className="apply-meter" aria-hidden="true"><i style={{ transform: `scaleX(${progress})` }} /></span>
        <div className="apply-dock-inner">
          <div className="apply-info">
            <div className="apply-left" data-many={remaining.length > 1 || undefined}>
              {!submitted && next ? <>
                <strong>{remaining.length}<span className="apply-long">{remaining.length === 1 ? " section" : " sections"}</span> left</strong>
                {remaining.map(item => <button type="button" key={item.id} onClick={() => goTo("review-row-" + item.id)}>{item.short}</button>)}
              </> : !submitted && unticked ? <>
                <strong>{unticked}<span className="apply-long">{unticked === 1 ? " confirmation" : " confirmations"}</span> left</strong>
                <button type="button" onClick={() => goTo("review-confirm-" + checked.indexOf(false))}>Confirm trial terms</button>
              </> : <strong>
                <span className="apply-orb"><CheckIcon /></span>
                {submitted?.decision ? "Review complete" : submitted ? "Awaiting review" : "Ready to submit"}
              </strong>}
            </div>
            {reminder && <p role="alert" data-echo>{reminder}</p>}
            {error && <>
              <p role="alert">{error}</p>
              <button type="button" className="apply-reload" onClick={() => window.location.reload()}>Reload</button>
            </>}
          </div>
          <div className="apply-actions">
            {submitted ? <>
              {!submitted.decision && <button type="button" data-press disabled={busy} onClick={ask}>
                <span className="apply-action">Withdraw<small>To make changes</small></span>
              </button>}
              <Link className="apply-next" data-press href={routes.creatorStatus}>
                <span className="apply-action">View status<small>Track your review</small></span>
                <span className="apply-orb" aria-hidden="true"><LinkBusy><ArrowRightIcon /></LinkBusy></span>
              </Link>
            </> : next ? <Link className="apply-next" data-press href={next.href}>
              <span className="apply-action">Finish next step<small>Next: {next.short}</small></span>
              <span className="apply-orb" aria-hidden="true"><LinkBusy><ArrowRightIcon /></LinkBusy></span>
            </Link> : <button type="button" className="apply-next" data-press disabled={busy} onClick={ask}>
              <span className="apply-action">Submit for review<small>You’ll confirm first</small></span>
              <span className="apply-orb" aria-hidden="true"><span className="press-icon"><ArrowRightIcon /></span></span>
            </button>}
          </div>
        </div>
      </div>

      <dialog ref={confirmation} className="apply-confirm" aria-labelledby="confirm-review"
        onCancel={event => { if (busy) event.preventDefault(); }}>
        <h2 id="confirm-review">{submitted ? "Withdraw your application?" : "Submit for review?"}</h2>
        <p>{submitted ? "Your application will leave the review queue. You can edit your draft and submit a new version." :
          "Your details will be locked for review. To make changes, withdraw the application first. Your profile stays private."}</p>
        <div className="review-answers">
          <button type="button" className="apply-stay" disabled={busy} onClick={() => confirmation.current?.close()}>Cancel</button>
          <button type="button" data-press aria-busy={busy} disabled={busy} onClick={confirm}>
            {busy ? (submitted ? "Withdrawing…" : "Submitting…") : submitted ? "Confirm withdrawal" : "Confirm submission"}
          </button>
        </div>
      </dialog>
    </ApplicationShell>
  );
}
