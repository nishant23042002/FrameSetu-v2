"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { QueueItem, QueueRequest, ReviewQueue } from "@framesetu/operations-contracts";
import { ArrowUpRightIcon, ChevronDownIcon, SearchIcon, ShieldCheckIcon } from "../../../../features/header/icons";
import { AdminShell, initials, PageHead } from "../AdminShell";
import { staffSignInPath } from "../destination";
import { RefreshIcon } from "../icons";

type Change = Extract<QueueRequest, { action: "updateQueue" }>["change"];
const date = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short",
});
const day = 86400000;
const filters = ["All", "Unassigned", "Mine", "Priority", "Escalated", "Waiting 3+ days"] as const;
type Filter = typeof filters[number];

function age(item: QueueItem, now: number) {
  const hours = Math.max(0, Math.floor((now - Date.parse(item.submitted)) / 3600000));
  return hours < 1 ? "Just in" : hours < 24 ? hours + "h" : Math.floor(hours / 24) + "d " + hours % 24 + "h";
}

function Case({ item, queue, now, busy, update, publicOrigin }: {
  publicOrigin: string;
  item: QueueItem;
  queue: ReviewQueue;
  now: number;
  busy: boolean;
  update: (change: Change) => void;
}) {
  const [escalating, setEscalating] = useState(false);
  const [reason, setReason] = useState("");
  const owner = queue.role === "owner";
  const assigned = item.assignee === queue.role ? "Me" : item.assignee === "owner" ? "Owner" :
    item.assignee === "reviewer" ? queue.reviewer : "Unassigned";
  const overdue = now - Date.parse(item.submitted) >= 3 * day;
  const waited = Math.min(1, Math.max(0, (now - Date.parse(item.submitted)) / (3 * day)));
  return (
    <details className="rq-case" open={item.rehearsal ? true : undefined}>
      <summary>
        <span className="rq-identity">
          <span className="ad-avatar" aria-hidden="true">{initials(item.name)}</span>
          <span>
            <strong>{item.name}</strong>
            <span className="rq-meta">
              <span>{item.base || "Check submission"}</span>
              <span>Rev {item.revision}</span>
              {item.rehearsal && <span>Simulation</span>}
            </span>
          </span>
        </span>
        <span className="rq-assigned" data-unassigned={item.assignee === "unassigned" || undefined}>
          <span className="rq-label">Assigned to </span>{assigned}
        </span>
        <span className="rq-alerts">
          {item.escalation && <b className="ad-tag" data-tone="alert">Escalated</b>}
          {item.recommended && <b className="ad-tag" data-tone="ok">Recommended</b>}
          {item.urgent && <b className="ad-tag" data-tone="warn">Priority</b>}
          {overdue && <b className="ad-tag" data-tone="alert">3+ days</b>}
          {!item.escalation && !item.urgent && !overdue && !item.recommended && <span>Standard</span>}
        </span>
        <span className="rq-wait" data-overdue={overdue || undefined}>
          <time dateTime={item.submitted}>{age(item, now)}</time>
          <span className="rq-meter" aria-hidden="true"><span style={{ width: waited * 100 + "%" }} /></span>
        </span>
        <ChevronDownIcon />
      </summary>
      <div className="rq-details">
        <div className="rq-info">
          <p className="rq-submitted">Submitted {date.format(new Date(item.submitted))} IST</p>
          {item.rehearsal && <p>Local simulation using public portfolio work. Application details and permissions are placeholders.</p>}
          {item.services.length ? <ul className="rq-services" aria-label="Services">
            {item.services.map(service => <li className="ad-tag" data-tone="ink" key={service}>{service}</li>)}
          </ul> : <p>This snapshot could not be read. Check the local submission key.</p>}
          {item.escalation && <div className="ad-note"><strong>Escalation</strong><p>{item.escalation}</p></div>}
        </div>
        <div className="rq-actions">
          {item.services.length > 0 && <Link prefetch={false} className="ad-btn ad-btn--primary" href={`/admin/reviews/${item.account}/${item.revision}`}>Verify application</Link>}
          {item.rehearsal && <a className="ad-btn ad-btn--quiet" href={`${publicOrigin}/creators/${item.rehearsal}`} target="_blank" rel="noopener noreferrer">Compare directory profile<ArrowUpRightIcon /></a>}
          {owner && <>
            {item.assignee !== "owner" && <button className="ad-btn" disabled={busy} onClick={() => update({ type: "assign", target: "owner" })}>Assign to me</button>}
            {queue.reviewer && item.assignee !== "reviewer" && <button className="ad-btn" disabled={busy} onClick={() => update({ type: "assign", target: "reviewer" })}>Assign to {queue.reviewer}</button>}
            {item.assignee !== "unassigned" && <button className="ad-btn" disabled={busy} onClick={() => update({ type: "assign", target: "unassigned" })}>Unassign</button>}
            <button className="ad-btn" disabled={busy} onClick={() => update({ type: "priority", urgent: !item.urgent })}>{item.urgent ? "Remove priority" : "Mark priority"}</button>
          </>}
          {item.escalation ? owner && <button className="ad-btn" disabled={busy} onClick={() => update({ type: "resolve" })}>Resolve escalation</button> :
            <button className="ad-btn ad-btn--danger" disabled={busy} aria-expanded={escalating} onClick={() => setEscalating(!escalating)}>Escalate</button>}
        </div>
        {escalating && !item.escalation && (
          <form className="ad-form rq-escalation" onSubmit={event => {
            event.preventDefault();
            if (reason.trim()) update({ type: "escalate", reason });
          }}>
            <label>Reason for escalation
              <textarea rows={3} maxLength={300} required value={reason} onChange={event => setReason(event.target.value)}
                placeholder="Explain the concern without including private contact details." />
            </label>
            <button className="ad-btn ad-btn--primary" disabled={busy || !reason.trim()}>{owner ? "Flag escalation" : "Send to owner"}</button>
          </form>
        )}
      </div>
    </details>
  );
}

export function Queue({ initial, publicOrigin }: { initial: ReviewQueue & { expiresAt?: string }; publicOrigin: string }) {
  const [queue, setQueue] = useState(initial);
  const [filter, setFilter] = useState<Filter>("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("priority");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [now, setNow] = useState(Date.parse(initial.updated));
  const owner = queue.role === "owner";

  useEffect(() => {
    const clock = window.setInterval(() => setNow(Date.now()), 60000);
    return () => window.clearInterval(clock);
  }, []);

  async function send(input: QueueRequest) {
    if (busy) return;
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch("/api/v1/staff/reviews", {
        method: "POST", cache: "no-store", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input), signal: AbortSignal.timeout(15000),
      });
      if (response.status === 401 || response.status === 403) {
        window.location.replace(staffSignInPath(window.location.pathname));
        return;
      }
      const next = await response.json() as ReviewQueue;
      if (next.status !== "queue") throw new Error();
      setQueue(next);
      setNow(Date.parse(next.updated));
      setNotice(next.conflict ? "The case changed or the action is unavailable. The queue is up to date." :
        input.action === "queue" ? "Queue refreshed." : "Changes saved.");
    } catch {
      setNotice("Unable to confirm the update. Refresh the queue before trying again.");
    } finally {
      setBusy(false);
    }
  }

  const matches = (item: QueueItem, value: Filter) => {
    if (value === "Unassigned") return item.assignee === "unassigned";
    if (value === "Mine") return item.assignee === queue.role;
    if (value === "Priority") return item.urgent;
    if (value === "Escalated") return !!item.escalation;
    if (value === "Waiting 3+ days") return now - Date.parse(item.submitted) >= 3 * day;
    return true;
  };
  const query = search.trim().toLowerCase();
  const items = queue.items.filter(item => matches(item, filter) &&
    [item.name, item.base, ...item.services].some(text => text.toLowerCase().includes(query)));
  const rank = (item: QueueItem) => item.escalation ? 2 : item.urgent ? 1 : 0;
  if (sort === "newest") items.reverse();
  if (sort === "priority") items.sort((a, b) => rank(b) - rank(a));

  return (
    <AdminShell expiresAt={initial.expiresAt} name={queue.name} role={queue.role} current="queue" className="rq"
      work={{ queue: { count: queue.items.length }, moderation: {} }}
      trail={[{ label: "Workspace", href: "/admin" }, { label: "Review queue" }]}>
      <PageHead title="Review queue" note={(owner ? "All submitted applications" : "Applications assigned to you") + " · " + queue.items.length}>
        <button className="ad-btn" disabled={busy} onClick={() => void send({ action: "queue" })}><RefreshIcon />{busy ? "Updating…" : "Refresh queue"}</button>
      </PageHead>
      {queue.rehearsalStatus && <section className="ad-note rq-rehearsal">
        <h2>Simulation · Revision {queue.rehearsalStatus.revision}</h2>
        <strong>{{ approved: "Approved · Studio access granted", changes: "Changes requested · Draft reopened", rejected: "Rejected" }[queue.rehearsalStatus.outcome]}</strong>
        <p>{queue.rehearsalStatus.reason}</p>
        <div className="ad-actions">
          <Link prefetch={false} className="ad-btn" href={`/admin/reviews/${queue.rehearsalStatus.account}/${queue.rehearsalStatus.revision}`}>View decision</Link>
          <a className="ad-btn ad-btn--quiet" href={`${publicOrigin}/creator/sign-in`} target="_blank" rel="noopener noreferrer">Creator sign-in<ArrowUpRightIcon /></a>
        </div>
      </section>}
      <section className="ad-panel rq-board" aria-label="Submitted applications">
        <div className="rq-filters" role="group" aria-label="Filter applications">
          {filters.filter(value => owner || (value !== "Unassigned" && value !== "Mine")).map(value => (
            <button key={value} aria-pressed={filter === value} onClick={() => setFilter(value)}>
              {value} <span>{queue.items.filter(item => matches(item, value)).length}</span>
            </button>
          ))}
        </div>
        <div className="rq-controls">
          <label className="ad-field rq-search"><SearchIcon /><input type="search" aria-label="Search applications" placeholder="Search name, town or service"
            value={search} onChange={event => setSearch(event.target.value)} /></label>
          <select className="ad-field" aria-label="Sort applications" value={sort} onChange={event => setSort(event.target.value)}>
            <option value="priority">Priority first</option>
            <option value="oldest">Oldest first</option>
            <option value="newest">Newest first</option>
          </select>
        </div>
        <div className="rq-status" role="status">{notice || items.length + " shown · Updated " + date.format(new Date(queue.updated)) + " IST"}</div>
        {items.length > 0 ? <>
          <div className="rq-columns" aria-hidden="true"><span>Creator</span><span>Assigned to</span><span>Alerts</span><span>Waiting</span></div>
          {items.map(item => <Case key={item.account + item.revision} item={item} queue={queue} now={now} busy={busy} publicOrigin={publicOrigin}
            update={change => void send({ action: "updateQueue", account: item.account, revision: item.revision, version: item.version, change })} />)}
        </> : (
          <div className="rq-empty">
            <ShieldCheckIcon />
            <h2>{queue.items.length ? "No matching applications" : owner ? "No active submissions" : "No assignments yet"}</h2>
            {queue.items.length ? <button className="ad-btn" onClick={() => { setSearch(""); setFilter("All"); }}>Clear filters</button> :
              <p>{owner ? "New submissions appear here when creators submit their applications." : "Applications appear here when the owner assigns them to you."}</p>}
          </div>
        )}
      </section>
    </AdminShell>
  );
}
