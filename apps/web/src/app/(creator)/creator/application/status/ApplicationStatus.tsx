"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import type { SubmissionHistory } from "@framesetu/operations-contracts";
import { BackLink } from "../../../../../features/back-link/BackLink";
import { routes } from "../../../../../features/header/content";
import { ArrowRightIcon, ChevronDownIcon, ShieldCheckIcon } from "../../../../../features/header/icons";
import { LinkBusy } from "../../../../../features/press/LinkBusy";

const date = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata",
});
const outcomes = { approved: "Approved", rejected: "Rejected", changes: "Changes requested" };

function EventTime({ value }: { value: string }) {
  return <time dateTime={value}>{date.format(new Date(value))} IST</time>;
}

function Revision({ item, current }: { item: SubmissionHistory; current: boolean }) {
  return (
    <details open={current}>
      <summary>
        <span>Revision {item.revision}</span>
        <span>{item.withdrawnAt ? "Withdrawn" : item.decision ? outcomes[item.decision.outcome] : "Submitted"}</span>
        <ChevronDownIcon />
      </summary>
      <ol>
        <li>
          <strong>{item.revision === 1 ? "Application submitted" : "Application resubmitted"}</strong>
          <EventTime value={item.date} />
        </li>
        {item.withdrawnAt && <li><strong>Withdrawn by you</strong><EventTime value={item.withdrawnAt} /></li>}
        {item.decision && <li><strong>{outcomes[item.decision.outcome]}</strong><EventTime value={item.decision.date} /><p>{item.decision.reason}</p></li>}
      </ol>
    </details>
  );
}

export function ApplicationStatus({ prepared, history }: { prepared?: string[]; history?: SubmissionHistory[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const latest = history?.[0];
  const submitted = latest && !latest.withdrawnAt && latest.decision?.outcome !== "changes";
  const ready = prepared?.length === 6;
  const refresh = () => startTransition(() => router.refresh());
  return (
    <main className="creator-account application-status">
      <BackLink href={routes.creatorDashboard}>My Application</BackLink>
      <div className="creator-account-heading">
        <h1>Application <em>status</em></h1>
        <button className="status-refresh" disabled={pending} onClick={refresh}>
          {pending ? "Checking…" : "Refresh status"}
        </button>
      </div>
      {!prepared || !history ? <p role="alert">Your status is unavailable. <button onClick={refresh}>Try again</button></p> : (
        <div className="creator-account-layout">
          <div>
            <section className="status-panel">
              <div className="status-kicker">
                <span data-submitted={!!submitted}>{submitted ? "Submitted" : "Draft"}</span>
                {submitted ? <span>Revision {latest.revision}</span> : <span>{prepared.length} of 6 sections ready</span>}
              </div>
              <h2>{latest?.decision ? outcomes[latest.decision.outcome] : submitted ? "Awaiting review" : ready ? "Ready to submit" : "Continue your application"}</h2>
              {latest?.decision ? <>
                <p>{latest.decision.reason}</p>
                <p>{latest.decision.outcome === "approved" ? "Studio access granted. Your profile stays private until you publish." :
                  latest.decision.outcome === "changes" ? "Edit your saved details and submit a new revision." : "Contact support to request an independent review."}</p>
              </> : submitted ? <>
                <p>Submitted <EventTime value={latest.date} /></p>
                <p>To edit your application, open your submission and withdraw it first.</p>
              </> : <p>{latest ? "You withdrew your last submission. Your saved details are available to edit." :
                ready ? "Review your public profile and confirm the trial terms before submitting." :
                "Complete your profile and confirm the trial terms before submitting it for review."}</p>}
              <Link className="creator-account-primary" data-press href={latest?.decision?.outcome === "changes" ? routes.creatorDashboard : submitted || ready ? routes.creatorReview : routes.creatorDashboard}>
                {latest?.decision?.outcome === "changes" ? "Edit application" : submitted ? "View submission" : ready ? "Preview & submit" : "Continue application"} <LinkBusy><ArrowRightIcon /></LinkBusy>
              </Link>
            </section>
            <section className="status-history" aria-labelledby="history-heading">
              <h2 id="history-heading">Submission history</h2>
              {history.length ? history.map((item, index) => <Revision key={item.revision} item={item} current={index === 0} />) :
                <p>Your first submission will appear here with its date and time.</p>}
            </section>
          </div>
          <aside>
            <h2>What happens next?</h2>
            <p>FrameSetu reviews your business identity, contact details, pricing and portfolio permissions.</p>
            <details>
              <summary>Changes requested <ChevronDownIcon /></summary>
              <p>Review the team’s notes, correct the requested fields and submit a new revision.</p>
            </details>
            <details>
              <summary>Approval <ChevronDownIcon /></summary>
              <p>Approval unlocks Creator Studio. You decide when to publish. Your free month starts on first publication.</p>
            </details>
            <details>
              <summary>Rejection &amp; appeal <ChevronDownIcon /></summary>
              <p>A rejection includes a reason. You can appeal the decision for an independent review.</p>
            </details>
            <div className="status-privacy">
              <ShieldCheckIcon />
              <p>Your profile stays private until you publish after approval.</p>
            </div>
            <Link href={routes.contact}>Contact support <ArrowRightIcon /></Link>
          </aside>
        </div>
      )}
    </main>
  );
}
