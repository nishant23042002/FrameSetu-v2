"use client";

import { useRef, useState, type FormEvent } from "react";
import { staffEmail, type StaffOperation, type StaffState } from "@framesetu/operations-contracts";
import { AdminShell, initials, PageHead, roleName } from "../AdminShell";
import { verifyPasskey } from "../staffRequest";
import "./staff-desk.css";

const date = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });
type Change = Extract<StaffOperation, { type: "assign" | "remove" | "recovery" }>;

export function StaffDesk({ team }: { team: Extract<StaffState, { status: "team" }> }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [change, setChange] = useState<Change | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fieldError, setFieldError] = useState<"name" | "email" | null>(null);
  const [invitation, setInvitation] = useState("");
  const [copied, setCopied] = useState(false);
  const reviewer = team.members.find(member => member.role === "reviewer" && member.assigned);
  const target = team.members.find(member => member.id === change?.id);

  function open(value: Change | null) {
    setChange(value);
    setFieldError(null);
    setError("");
    setCopied(false);
    dialog.current?.showModal();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    const name = String(fields.get("name") ?? "").trim();
    const email = String(fields.get("email") ?? "").trim();
    setError("");
    if (!change && (!name || !staffEmail.safeParse(email).success)) {
      const field = name ? "email" : "name";
      setFieldError(field);
      event.currentTarget.querySelector<HTMLInputElement>(`input[name="${field}"]`)?.focus();
      return;
    }
    const operation: StaffOperation = change ?? { type: "invite", name, email };
    setBusy(true);
    try {
      const state = await verifyPasskey(operation);
      if (state.status === "updated") return window.location.reload();
      if (state.status === "invited") setInvitation(state.invitation);
      else setError(state.status === "conflict" ? "This invitation or assignment has changed. Refresh and check the team." :
        "Access could not be verified. Check your session and try again.");
    } catch {
      setError("Passkey verification was interrupted. Try again.");
    }
    setBusy(false);
  }

  return (
    <AdminShell name={team.name} role="owner" current="staff" expiresAt={team.expiresAt}
      work={{ queue: {}, moderation: {} }} trail={[{ label: "Workspace", href: "/admin" }, { label: "Staff & access" }]}>
      <PageHead title="Staff & access" note="One platform owner and one assigned reviewer. Confirm every change with your passkey.">
        <button className="ad-btn ad-btn--primary" onClick={() => open(null)}>Invite reviewer</button>
      </PageHead>
      <section className="ad-panel sd-team">
        <h2>Review team</h2>
        <p>{reviewer ? "A replacement takes over open applications and moderation cases." : "Choose a reviewer once they activate their invitation."}</p>
        {team.members.map(member => (
          <article key={member.id}>
            <span className="ad-avatar" aria-hidden="true">{initials(member.name)}</span>
            <div className="sd-person">
              <h3>{member.name}</h3>
              <p>{member.email}</p>
              <p>{roleName(member.role)} · {member.keys ? member.assigned ? "Assigned" : "Ready to assign" :
                member.invitation && Date.parse(member.invitation) > Date.now() ? "Invitation pending" : "Needs invitation"}</p>
              <p>Last sign-in {member.lastSignIn ? date.format(new Date(member.lastSignIn)) + " IST" : "pending"} · {member.keys} {member.keys === 1 ? "passkey" : "passkeys"}</p>
              {member.recovery && <p role="status">Recovery requested · Awaiting two independent approvals</p>}
            </div>
            {member.role === "reviewer" && <div className="ad-actions">
              {!!member.keys && !member.assigned && <button className="ad-btn ad-btn--primary"
                onClick={() => open({ type: "assign", id: member.id, previous: reviewer?.id ?? null })}>
                {reviewer ? "Replace reviewer" : "Assign reviewer"}
              </button>}
              {!!member.keys && !member.recovery && <button className="ad-btn" onClick={() => open({ type: "recovery", id: member.id })}>Request recovery</button>}
              <button className="ad-btn ad-btn--danger" onClick={() => open({ type: "remove", id: member.id })}>Remove access</button>
            </div>}
          </article>
        ))}
      </section>
      <dialog ref={dialog} className="ad-dialog" aria-labelledby="sd-title" onCancel={event => {
        if (busy || invitation) event.preventDefault();
      }}>
        {invitation ? <>
          <h2 id="sd-title">Invitation created</h2>
          <p>Share privately with the reviewer. This code is shown once and expires in 24 hours.</p>
          <code>{invitation}</code>
          <div className="ad-actions">
            <button className="ad-btn" onClick={async () => {
              try { await navigator.clipboard.writeText(invitation); setCopied(true); }
              catch { setError("Select the code and copy it manually."); }
            }}>{copied ? "Copied" : "Copy code"}</button>
            <button className="ad-btn ad-btn--primary" onClick={() => window.location.reload()}>Done</button>
          </div>
        </> : <form className="ad-form" onSubmit={submit} key={change?.id ?? "invite"}>
          <h2 id="sd-title">{!change ? "Invite reviewer" : change.type === "remove" ? "Remove access?" :
            change.type === "recovery" ? "Request recovery?" : reviewer ? "Replace reviewer?" : "Assign reviewer?"}</h2>
          {change ? <p>{target?.name} · {target?.email}</p> : <>
            <label>Full name<input name="name" required maxLength={80} aria-invalid={fieldError === "name"}
              aria-describedby={fieldError === "name" ? "sd-name-error" : undefined} onChange={() => setFieldError(null)} /></label>
            {fieldError === "name" && <p id="sd-name-error" role="alert" className="ad-error">Enter the reviewer’s full name.</p>}
            <label>Staff email<input name="email" type="email" required maxLength={254} placeholder="reviewer@example.test"
              aria-invalid={fieldError === "email"} aria-describedby={fieldError === "email" ? "sd-email-error" : undefined}
              onChange={() => setFieldError(null)} /></label>
            {fieldError === "email" && <p id="sd-email-error" role="alert" className="ad-error">
              Enter a full email address with a domain, such as reviewer@example.test.
            </p>}
          </>}
          <p>{!change ? "The invitation expires in 24 hours. Assign the reviewer after they enrol." :
            change.type === "recovery" ? "This records a request for independent review. It grants no access and cannot reset a passkey." :
            change.type === "remove" ? "All sessions and passkeys will be revoked. Open cases return to the unassigned queue." :
            reviewer ? "This ends " + reviewer.name + "’s access and transfers their open cases to the new reviewer." :
            "This gives the reviewer access to assigned cases."}</p>
          <div className="ad-actions">
            <button type="submit" className="ad-btn ad-btn--primary" disabled={busy}>{busy ? "Checking…" : "Confirm with passkey"}</button>
            <button className="ad-btn" type="button" disabled={busy} onClick={() => dialog.current?.close()}>Cancel</button>
          </div>
        </form>}
        {error && <p role="alert" className="ad-error">{error}</p>}
      </dialog>
    </AdminShell>
  );
}
