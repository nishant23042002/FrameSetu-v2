"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { serviceName, verificationChecks, type Verification, type VerificationRequest } from "@framesetu/operations-contracts";
import { ArrowUpRightIcon, ChevronDownIcon, CloseIcon } from "../../../../../../features/header/icons";
import { AdminShell, PageHead } from "../../../AdminShell";
import { staffSignInPath } from "../../../destination";

type Decision = Extract<VerificationRequest, { action: "decide" }>["decision"];
type Check = typeof verificationChecks[number];
const labels = { recommend: "Recommend approval", approved: "Approve creator", changes: "Request changes", rejected: "Reject application" };
const descriptions = {
  recommend: "The owner will see your recommendation. The application stays in the queue.",
  approved: "This grants Creator Studio access for this revision. The listing stays private until publication.",
  changes: "The creator can edit the draft and submit a new revision. Your feedback will be visible to them.",
  rejected: "The creator will see your reason. This revision will leave the queue and stay locked.",
};
const date = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });
const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

function price(item: { min: string; max: string; unit: string }) {
  return money.format(Number(item.min)) + (item.max ? " – " + money.format(Number(item.max)) : "") + " " + item.unit;
}

function Evidence({ data }: { data: Verification }) {
  const { business, services, portfolio, packages } = data.review;
  const [photo, setPhoto] = useState({ src: "", alt: "" });
  const viewer = useRef<HTMLDialogElement>(null);
  const name = (id: string) => serviceName(id, services.offers);
  function picture(src: string, alt: string) {
    return <button className="vf-photo" aria-label={"Enlarge " + alt} onClick={() => {
      setPhoto({ src, alt });
      viewer.current?.showModal();
    }}>
      {/* Submitted media is a local data URL and must never go through the image optimizer. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img alt={alt} src={src} loading="lazy" />
    </button>;
  }

  const tags = (values: (string | false | undefined)[]) => (
    <ul className="vf-tags">{values.map((value, i) => value && <li className="ad-tag" data-tone="ink" key={i}>{value}</li>)}</ul>
  );

  return (
    <section className="ad-panel vf-evidence" aria-label="Submitted evidence">
      <h2>Submitted evidence</h2>
      <details open>
        <summary><span>Identity &amp; permissions</span><ChevronDownIcon /></summary>
        <div className="vf-media">
          {business.portrait && picture(business.portrait, "Business portrait")}
          {business.cover && picture(business.cover, "Business cover")}
        </div>
        <p className="vf-lead">{business.introduction}</p>
        <dl>
          <div><dt>Applicant</dt><dd>{data.applicant}</dd></div>
          <div><dt>Business contact</dt><dd>{business.contact} · {business.kind}</dd></div>
          <div><dt>Base</dt><dd>{[business.base, ...business.secondaryBases ?? []].join(" · ")}</dd></div>
          <div><dt>Coverage</dt><dd>{business.coverage.join(" · ")}</dd></div>
          <div><dt>Mobile</dt><dd>{data.mobileSuffix ? "Ending in " + data.mobileSuffix : "No number shown"}</dd></div>
          <div><dt>Permissions</dt><dd>{data.channels.join(" · ") || "No optional channels"}</dd></div>
          <div><dt>Terms</dt><dd>{data.policy} · {data.trial}</dd></div>
        </dl>
        <p className="vf-duplicates" data-found={data.duplicateCount > 0 || undefined}>{data.duplicateCount ? data.duplicateCount + " possible matches by business name, email or contact number. Resolve before approval." :
          "No matching business name, email or contact number in active submissions."}</p>
      </details>
      <details open>
        <summary><span>Portfolio <b className="ad-tag">{portfolio.projects.length}</b></span><ChevronDownIcon /></summary>
        <div className="vf-projects">
          {portfolio.projects.map(({ id, images, details: item, videoFile }) => (
            <article key={id}>
              <div className="vf-media">
                {images.map((src, i) => <div key={i}>{picture(src, item.title + " " + (i + 1))}</div>)}
              </div>
              <h3>{item.title}</h3>
              {tags([name(item.service), item.collection, item.style])}
              <p>{item.caption}</p>
              <p>Work by {item.owner}{item.credit && " · " + item.credit}</p>
              <p>{[item.permission && "Publication", item.people && "Subjects", item.minors && item.guardian && "Guardian",
                item.pair && item.comparison && "Comparison"].filter(Boolean).join(" · ")} permissions declared</p>
              {item.video && <a href={item.video} target="_blank" rel="noopener noreferrer">View video on {new URL(item.video).hostname}<ArrowUpRightIcon /></a>}
              {videoFile && <video controls preload="none" src={videoFile} aria-label={item.title} />}
            </article>
          ))}
        </div>
        <div className="vf-links">
          {Object.entries(portfolio.links).map(([label, url]) => url && (
            <a className="ad-btn" key={label} href={url} rel="noopener noreferrer" target="_blank">{label} · {new URL(url).hostname}<ArrowUpRightIcon /></a>
          ))}
        </div>
      </details>
      <details>
        <summary><span>Services &amp; pricing <b className="ad-tag">{services.offers.length}</b></span><ChevronDownIcon /></summary>
        {services.offers.map(item => <article key={item.service}>
          <div className="vf-priced"><h3>{name(item.service)}</h3><strong>{price(item)}</strong></div>
          <p>{item.speciality}</p>
          {tags([...item.delivery, ...item.towns])}
          <p>{item.availability}</p>
          <p>{item.factors}</p>
        </article>)}
      </details>
      <details>
        <summary><span>Packages <b className="ad-tag">{packages.items.length}</b></span><ChevronDownIcon /></summary>
        {!packages.items.length && <p>No packages submitted.</p>}
        {packages.items.map(item => <article key={item.id}>
          <div className="vf-priced"><h3>{item.title}</h3><strong>{price(item)}</strong></div>
          {tags([item.service, ...item.additional].map(name))}
          <dl>{Object.entries({
            Duration: item.duration, Includes: item.includes, Excludes: item.excludes, Travel: item.travel,
            Extras: item.extras, Advance: item.advance, Cancellation: item.cancellation, ...item.details,
          }).map(([label, text]) => text && <div key={label}><dt>{label}</dt><dd>{text}</dd></div>)}</dl>
        </article>)}
      </details>
      <dialog ref={viewer} className="vf-viewer" aria-label="Portfolio preview">
        <button className="ad-btn" onClick={() => viewer.current?.close()}><CloseIcon />Close</button>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {photo.src && <img src={photo.src} alt={photo.alt} />}
      </dialog>
    </section>
  );
}

function DecisionPanel({ data, setData }: { data: Verification; setData: (value: Verification) => void }) {
  const [checks, setChecks] = useState<Check[]>([]);
  const [founder, setFounder] = useState(data.founder);
  const [independent, setIndependent] = useState(false);
  const [reason, setReason] = useState("");
  const [choice, setChoice] = useState<Decision>(data.role === "owner" ? "approved" : "recommend");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const confirm = useRef<HTMLDialogElement>(null);
  const requiresChecks = choice === "approved" || choice === "recommend";
  const waiting = choice === "approved" && founder && !data.recommendation;
  const allowed = independent && reason.trim().length >= 10 && !waiting && (!requiresChecks || checks.length === verificationChecks.length);

  async function save() {
    if (busy || !allowed) return;
    setBusy(true);
    setError("");
    const input: VerificationRequest = {
      action: "decide", account: data.account, revision: data.revision, version: data.version,
      decision: choice, founder, independent: true, checks, reason,
    };
    try {
      const response = await fetch("/api/v1/staff/reviews", {
        method: "POST", headers: { "Content-Type": "application/json" }, cache: "no-store",
        body: JSON.stringify(input), signal: AbortSignal.timeout(15000),
      });
      if (response.status === 401) return window.location.replace(staffSignInPath(window.location.pathname));
      if (!response.ok) {
        setError("The case has changed or this decision is unavailable. Reload before continuing.");
        return;
      }
      setData(await response.json() as Verification);
    } catch {
      setError("Couldn’t confirm the decision. Reload to check its status.");
    } finally {
      setBusy(false);
      confirm.current?.close();
    }
  }

  return (
    <aside className="ad-panel ad-form vf-decision">
      <div className="vf-head">
        <h2>{data.decision ? "Decision recorded" : "Verification"}</h2>
        <Link prefetch={false} className="ad-btn ad-btn--quiet vf-return" href="/admin/reviews">Return to queue</Link>
      </div>
      {data.recommendation && <div className="ad-note vf-note">
        <strong>Recommended by {data.recommendation.name}</strong>
        <p>{data.recommendation.reason}</p>
      </div>}
      {data.decision ? <div className="vf-outcome" role="status" data-outcome={data.decision.outcome}>
        <h3>{labels[data.decision.outcome]}</h3>
        <p>{data.decision.reason}</p>
        <p>{data.decision.name} · {date.format(new Date(data.decision.date))} IST</p>
        <p>{descriptions[data.decision.outcome]}</p>
      </div> : data.blocked ? <p role="status">{data.blocked}</p> : <>
        <p className="vf-count">{checks.length} of {verificationChecks.length} checks complete</p>
        <progress value={checks.length} max={verificationChecks.length} aria-label="Verification progress" />
        <div className="vf-checks">
          {verificationChecks.map(check => (
            <label key={check}>
              <input type="checkbox" checked={checks.includes(check)} onChange={event => setChecks(
                event.target.checked ? [...checks, check] : checks.filter(value => value !== check)
              )} />{check}
            </label>
          ))}
        </div>
        <div className="vf-scope">
          <label><input type="checkbox" checked={founder} disabled={data.founder} onChange={event => setFounder(event.target.checked)} />Founder profile</label>
          <label><input type="checkbox" checked={independent} onChange={event => setIndependent(event.target.checked)} />I have verified my independence from this business.</label>
          {data.duplicateCount > 0 && requiresChecks && <p>Confirm that you resolved the {data.duplicateCount} possible matches before signing off.</p>}
        </div>
        {data.role === "owner" && <label className="vf-field">Decision
          <select value={choice} onChange={event => setChoice(event.target.value as Decision)}>
            <option value="approved">Approve creator</option>
            <option value="changes">Request changes</option>
            <option value="rejected">Reject application</option>
          </select>
        </label>}
        <label className="vf-field">{data.role === "reviewer" ? "Note for the owner" : "Reason visible to creator"}
          <textarea rows={3} value={reason} maxLength={600} onChange={event => setReason(event.target.value)}
            placeholder="Give specific reasons or corrections" />
        </label>
        <p className="vf-help">{waiting ? "A founder profile needs a second independent reviewer. Assign it to an eligible reviewer first." :
          requiresChecks ? "Complete all checks and enter at least 10 characters." : "Describe the issue in at least 10 characters."}</p>
        {error && <p className="ad-error" role="alert">{error}</p>}
        <div className="vf-submit">
          <button className="ad-btn ad-btn--primary vf-primary" disabled={!allowed || busy} onClick={() => confirm.current?.showModal()}>{labels[choice]}</button>
        </div>
        <dialog className="ad-dialog" ref={confirm} aria-labelledby="vf-confirm" onCancel={event => {
          if (busy) event.preventDefault();
        }}>
          <h2 id="vf-confirm">{labels[choice]}?</h2>
          <p>{data.review.business.name} · Revision {data.revision}</p>
          <p>{descriptions[choice]}</p>
          <div className="ad-actions">
            <button className="ad-btn ad-btn--primary" disabled={busy} onClick={() => void save()}>{busy ? "Saving…" : "Confirm decision"}</button>
            <button className="ad-btn" disabled={busy} onClick={() => confirm.current?.close()}>Cancel</button>
          </div>
        </dialog>
      </>}
    </aside>
  );
}

export function VerificationPage({ initial }: { initial: Verification & { expiresAt?: string } }) {
  const [data, setData] = useState(initial);

  return (
    <AdminShell expiresAt={initial.expiresAt} name={data.name} role={data.role} current="queue" className="vf" work={{ queue: {}, moderation: {} }}
      trail={[{ label: "Workspace", href: "/admin" }, { label: "Review queue", href: "/admin/reviews" }, { label: data.review.business.name }]}>
      <PageHead title={data.review.business.name} note={<span className="vf-meta">
        <span>Creator verification</span>
        <span>Revision {data.revision}</span>
        <span>{data.review.business.base}</span>
        <span>Submitted {date.format(new Date(data.submitted))} IST</span>
      </span>} />
      {data.rehearsal && <div className="ad-note vf-note">
        <strong>Local simulation</strong>
        <p>Portfolio from the public directory. All application details and permissions are examples. Decisions affect this simulation only.</p>
      </div>}
      {data.escalation && <div className="ad-note vf-note vf-escalation"><strong>Escalation</strong><p>{data.escalation}</p></div>}
      <div className="vf-layout">
        <Evidence data={data} />
        <DecisionPanel data={data} setData={setData} />
      </div>
    </AdminShell>
  );
}
