"use client";

import { useRef, useState, type FormEvent } from "react";
import { categories, targets, type Moderation, type ModerationCase, type ModerationChange, type ModerationRequest } from "@framesetu/operations-contracts";
import { ArrowLeftIcon, ChevronDownIcon, SearchIcon, ShieldCheckIcon } from "../../../../features/header/icons";
import { AdminShell, PageHead } from "../AdminShell";
import { staffSignInPath } from "../destination";
import { LockIcon, NoteIcon, PlusIcon, RefreshIcon } from "../icons";

const stages = { received: "Received", investigating: "Investigating", decided: "Decided", appeal: "Appeal", resolved: "Resolved" };
const actions = {
  received: "Report received", assign: "Assignment changed", investigate: "Investigation started",
  restrict: "Restriction recorded", dismiss: "Report dismissed", uphold: "Decision upheld",
  apply: "Restriction applied",
  appeal: "Appeal recorded", reverse: "Decision reversed",
};
const date = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });
const filters = ["Open", "Appeals", "Decided", "All"] as const;
type Filter = typeof filters[number];
type Action = Exclude<ModerationChange["type"], "assign" | "investigate">;
const titles = {
  restrict: "Restrict item", dismiss: "Dismiss report", uphold: "Uphold restriction",
  appeal: "Record appeal", reverse: "Reverse decision",
};
const instructions = {
  restrict: "Record a temporary restriction on this item while you investigate.",
  dismiss: "Record why the report does not warrant further action. Any existing restriction stays in place pending eligibility checks.",
  uphold: "Record why this item should stay restricted. A single complaint alone is insufficient.",
  appeal: "The other staff member will independently reassess the original decision.",
  reverse: "Reverse the original decision. Restricted content stays hidden pending fresh eligibility checks.",
};

function matches(item: ModerationCase, filter: Filter) {
  if (filter === "Open") return item.stage === "received" || item.stage === "investigating";
  if (filter === "Appeals") return item.stage === "appeal";
  if (filter === "Decided") return item.stage === "decided" || item.stage === "resolved";
  return true;
}

function Intake({ submit, busy }: { submit: (input: ModerationRequest) => void; busy: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useRef("");
  function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    submit({
      action: "intake", id: id.current, target: fields.get("target") as typeof targets[number],
      category: fields.get("category") as typeof categories[number], subject: String(fields.get("subject")),
      evidence: String(fields.get("evidence")), summary: String(fields.get("summary")),
    });
    dialog.current?.close();
  }
  return <>
    <button className="ad-btn ad-btn--primary" onClick={() => {
      id.current = crypto.randomUUID();
      dialog.current?.showModal();
    }}><PlusIcon />Record report</button>
    <dialog ref={dialog} className="ad-dialog" aria-labelledby="md-intake">
      <form className="ad-form" onSubmit={create}>
        <h2 id="md-intake">Record a report</h2>
        <p>{!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && "Use a local test case. "}Keep reporter names, phone numbers and private contact details out of the record.</p>
        <label>Target<select name="target">{targets.map(target => <option key={target}>{target}</option>)}</select></label>
        <label>Item or listing<input name="subject" required minLength={2} maxLength={100} /></label>
        <label>Category<select name="category">{categories.map(category => <option key={category}>{category}</option>)}</select></label>
        <label>Evidence reference<input name="evidence" required minLength={2} maxLength={100} placeholder="Case or asset reference" /></label>
        <label>Report summary<textarea name="summary" required rows={3} minLength={10} maxLength={600} /></label>
        <div className="ad-actions">
          <button className="ad-btn ad-btn--primary" disabled={busy}>Save report</button>
          <button className="ad-btn" type="button" onClick={() => dialog.current?.close()}>Cancel</button>
        </div>
      </form>
    </dialog>
  </>;
}

function CasePanel({ item, desk, submit, busy }: {
  item: ModerationCase; desk: Moderation; submit: (input: ModerationRequest) => void; busy: boolean;
}) {
  const [action, setAction] = useState<Action>("restrict");
  const [reason, setReason] = useState("");
  const [independent, setIndependent] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const owner = desk.role === "owner";
  const active = item.stage === "received" || item.stage === "investigating";
  const deciding = action === "dismiss" || action === "uphold" || action === "reverse";
  const assignee = item.assigned === desk.role ? "You" : item.assigned === "owner" ? "Platform owner" :
    item.assigned === "reviewer" ? desk.reviewer : "Unassigned";
  const update = (change: ModerationChange) => submit({ action: "moderate", id: item.id, version: item.version, change });

  function open(next: Action) {
    setAction(next);
    setReason("");
    setIndependent(false);
    dialog.current?.showModal();
  }
  function confirm(event: FormEvent) {
    event.preventDefault();
    if (reason.trim().length < 10 || (deciding && !independent)) return;
    if (action === "restrict" || action === "appeal") update({ type: action, reason });
    else update({ type: action, reason, independent: true });
    dialog.current?.close();
  }
  const order = Object.keys(stages) as ModerationCase["stage"][];
  const at = order.indexOf(item.stage);
  return (
    <section className="ad-panel md-case" aria-label="Case details">
      <h2>{item.subject}</h2>
      <p className="md-meta"><span>{item.category}</span><time dateTime={item.received}>{date.format(new Date(item.received))} IST</time></p>
      <div className="md-tags">
        <span className="ad-tag">{item.target}</span>
        {item.sample && <span className="ad-tag">Sample</span>}
        {item.urgent && <b className="ad-tag" data-tone="alert">Urgent</b>}
      </div>
      <ol className="md-track" aria-label="Case stage">
        {order.map((stage, index) => (
          <li key={stage} data-state={index < at ? "done" : index === at ? "now" : "next"} aria-current={index === at ? "step" : undefined}>
            {stages[stage]}
          </li>
        ))}
      </ol>
      <div className="md-summary">
        <p>{item.summary}</p>
        <p><NoteIcon />Evidence · {item.evidence}</p>
      </div>
      <div className="md-scope" data-restricted={item.restricted || undefined}>
        {item.restricted ? <LockIcon /> : <ShieldCheckIcon />}
        <div>
          <strong>{item.restricted ? "Restriction recorded" : "No restriction"}</strong>
          <p>{item.restricted ? "Only this item is flagged. Reinstatement requires fresh eligibility checks." :
            "Review the evidence before taking action."}</p>
        </div>
      </div>
      <div className="md-assignment">
        <strong>Assigned to {assignee}</strong>
        {owner && active && <select className="ad-field" aria-label="Assign case" value={item.assigned} disabled={busy} onChange={event =>
          update({ type: "assign", to: event.target.value as ModerationCase["assigned"] })}>
          <option value="unassigned">Unassigned</option>
          <option value="owner">Assign to me</option>
          {desk.reviewer && <option value="reviewer">Assign to {desk.reviewer}</option>}
        </select>}
      </div>
      <div className="md-actions">
        {item.canDecide && active && <>
          {item.stage === "received" && <button className="ad-btn ad-btn--primary" disabled={busy} onClick={() => update({ type: "investigate" })}>Start investigation</button>}
          {!item.restricted && <button className="ad-btn ad-btn--danger" disabled={busy} onClick={() => open("restrict")}>Restrict item</button>}
          {item.stage === "investigating" && <>
            <button className="ad-btn ad-btn--primary" disabled={busy} onClick={() => open("uphold")}>{item.restricted ? "Uphold restriction" : "Apply restriction"}</button>
            <button className="ad-btn" disabled={busy} onClick={() => open("dismiss")}>Dismiss report</button>
          </>}
        </>}
        {item.stage === "decided" && owner && <button className="ad-btn" disabled={busy || !desk.reviewer} onClick={() => open("appeal")}>Record appeal</button>}
        {item.stage === "appeal" && item.canDecide && <>
          <button className="ad-btn ad-btn--primary" disabled={busy} onClick={() => open("uphold")}>Uphold decision</button>
          <button className="ad-btn" disabled={busy} onClick={() => open("reverse")}>Reverse decision</button>
        </>}
      </div>
      <details className="md-history" open>
        <summary>Case history <ChevronDownIcon /></summary>
        <ol>
          {item.sample && <li><strong>Sample report received</strong><time>{date.format(new Date(item.received))} IST</time></li>}
          {item.events.map((event, index) => (
            <li key={index}>
              <strong>{actions[event.action as keyof typeof actions]} · {event.name}</strong>
              <time dateTime={event.time}>{date.format(new Date(event.time))} IST</time>
              <p>{event.reason}</p>
            </li>
          ))}
        </ol>
      </details>
      <dialog ref={dialog} className="ad-dialog" aria-labelledby="md-decision">
        <form className="ad-form" onSubmit={confirm}>
          <h2 id="md-decision">{action === "uphold" && item.stage === "appeal" ? "Uphold decision" : titles[action]}</h2>
          <p>{item.subject}</p>
          <p>{action === "uphold" && item.stage === "appeal" ? "Keep the original outcome after independent review." : instructions[action]}</p>
          <label>{action === "appeal" ? "Grounds for appeal" : "Reason for action"}
            <textarea required minLength={10} maxLength={600} rows={4} value={reason} onChange={event => setReason(event.target.value)} />
          </label>
          {deciding && <label className="md-independent">
            <input type="checkbox" checked={independent} onChange={event => setIndependent(event.target.checked)} />
            I have no conflict of interest in this case.
          </label>}
          <div className="ad-actions">
            <button className="ad-btn ad-btn--primary" disabled={busy || reason.trim().length < 10 || (deciding && !independent)}>Confirm action</button>
            <button className="ad-btn" type="button" onClick={() => dialog.current?.close()}>Cancel</button>
          </div>
        </form>
      </dialog>
    </section>
  );
}

export function ModerationDesk({ initial }: { initial: Moderation & { expiresAt?: string } }) {
  const [desk, setDesk] = useState(initial);
  const [filter, setFilter] = useState<Filter>("Open");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [mobileCase, setMobileCase] = useState(false);
  const details = useRef<HTMLDivElement>(null);
  const visible = desk.cases.filter(item => matches(item, filter) &&
    [item.subject, item.category, item.target, item.evidence].some(value => value.toLowerCase().includes(query.trim().toLowerCase())));
  const item = visible.find(value => value.id === selected) ?? visible[0];



  async function submit(input: ModerationRequest) {
    if (busy) return;
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch("/api/v1/staff/moderation", {
        method: "POST", cache: "no-store", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input), signal: AbortSignal.timeout(15000),
      });
      if (response.status === 401 || response.status === 403) return window.location.replace(staffSignInPath(window.location.pathname));
      if (response.status === 409) {
        setNotice("This case changed or the action is unavailable. Refresh to see the latest state.");
        return;
      }
      if (!response.ok) throw new Error();
      const result = await response.json() as Moderation;
      setDesk(result);
      if (input.action !== "moderation") {
        const next = result.cases.find(entry => entry.id === input.id);
        setSelected(input.id);
        setFilter(next && matches(next, "Open") ? "Open" : next?.stage === "appeal" ? "Appeals" : "Decided");
        setQuery("");
        setMobileCase(!!next);
      }
      setNotice(input.action === "moderation" ? "Cases refreshed." : "Case saved.");
    } catch {
      setNotice("Unable to confirm the action. Refresh before trying again.");
    } finally {
      setBusy(false);
    }
  }
  const openCases = desk.cases.filter(entry => matches(entry, "Open") || matches(entry, "Appeals")).length;
  return (
    <AdminShell expiresAt={initial.expiresAt} name={desk.name} role={desk.role} current="moderation" className="md-desk"
      work={{ queue: {}, moderation: { count: openCases } }}
      trail={[{ label: "Workspace", href: "/admin" }, { label: "Moderation & appeals" }]}>
      <PageHead title="Moderation & appeals" note="Local preview · Restrictions apply to case records only.">
        <button className="ad-btn" disabled={busy} onClick={() => void submit({ action: "moderation" })}><RefreshIcon />Refresh</button>
        {desk.role === "owner" && <Intake busy={busy} submit={submit} />}
      </PageHead>
      {notice && <p role="status" className="ad-note md-notice">{notice}</p>}
      <div className="md-grid" data-selected={mobileCase && !!item} data-empty={!item}>
        <section className="ad-panel md-list" aria-label="Moderation cases">
          <div className="md-filters" role="group" aria-label="Filter cases">
            {filters.map(value => <button key={value} aria-pressed={filter === value} onClick={() => setFilter(value)}>
              {value} <span>{desk.cases.filter(entry => matches(entry, value)).length}</span>
            </button>)}
          </div>
          <label className="ad-field md-search"><SearchIcon /><input type="search" aria-label="Search cases" placeholder="Search cases" value={query}
            onChange={event => setQuery(event.target.value)} /></label>
          {visible.length === 0 && <p className="md-empty">{desk.cases.length ? "No matching cases." :
            desk.role === "owner" ? "No reports yet. Record a local case to begin." : "No cases assigned to you."}</p>}
          {visible.map(entry => <button className={"md-row" + (entry === item ? " ad-framed" : "")} key={entry.id} aria-current={entry === item} onClick={() => {
            setSelected(entry.id);
            setMobileCase(true);
            requestAnimationFrame(() => details.current?.focus());
          }}>
            <span className="md-tags">
              <span className="ad-tag">{entry.target}</span>
              {entry.sample && <span className="ad-tag">Sample</span>}
              {entry.urgent && <b className="ad-tag" data-tone="alert">Urgent</b>}
            </span>
            <strong>{entry.subject}</strong>
            <span className="md-row-state">{stages[entry.stage]} · {entry.assigned === desk.role ? "You" : entry.assigned === "unassigned" ? "Unassigned" : entry.assigned}</span>
          </button>)}
        </section>
        {item && <div className="md-detail" ref={details} tabIndex={-1}>
          <button className="ad-btn md-return" onClick={() => setMobileCase(false)}><ArrowLeftIcon /> Back to cases</button>
          <CasePanel key={item.id + item.version} item={item} desk={desk} submit={submit} busy={busy} />
        </div>}
      </div>
    </AdminShell>
  );
}
