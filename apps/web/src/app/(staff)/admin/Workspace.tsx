"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { StaffState } from "@framesetu/operations-contracts";
import { CheckIcon, ShieldCheckIcon } from "../../../features/header/icons";
import { AdminShell, initials, PageHead, roleName, type Section } from "./AdminShell";
import { ownerAreas, reviewAreas } from "./areas";
import { LogOutIcon } from "./icons";
import { Devices } from "./Devices";
import { request } from "./staffRequest";

type Staff = Extract<StaffState, { status: "signedIn" }>;
const sections: Section[] = ["Overview", "Permissions", "Security"];
const auditLabels: Record<string, string> = {
  "verification-read": "Application opened",
  activate: "Account activated",
  "sign-in": "Signed in",
  add: "Passkey added", revoke: "Passkey removed", invite: "Invitation issued", assign: "Reviewer assigned",
  remove: "Reviewer removed", recovery: "Recovery requested",
  logout: "Signed out",
  everywhere: "All sessions ended",
};
const date = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata",
});
const workLinks = [["/admin/reviews", "Open review queue"], ["/admin/moderation", "Open moderation"]] as const;

function Activity({ staff }: { staff: Staff }) {
  return (
    <section className="ad-panel aw-activity">
      <h2>My activity</h2>
      <p>Recent security events · India time</p>
      <ol className="aw-events">
        {staff.activity?.map(({ action, time }, index) => (
          <li key={time + index}>
            <span>{auditLabels[action] ?? "Security event"}</span>
            <time dateTime={time}>{date.format(new Date(time))}</time>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Security({ staff }: { staff: Staff }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function signOut(action: "logout" | "everywhere") {
    setBusy(true);
    setError("");
    const result = await request({ action });
    if (result.status === "guest" || result.status === "expired") {
      window.location.replace("/admin/sign-in");
      return;
    }
    setBusy(false);
    setError("Couldn’t end your session. Please try again.");
  }

  return (
    <section className="ad-panel">
      <h2>Account security</h2>
      <div className="aw-identity">
        <span className="ad-avatar" aria-hidden="true">{initials(staff.name)}</span>
        <p>{staff.email}</p>
      </div>
      <div className="aw-session">
        <strong><CheckIcon /> Passkey verified</strong>
        <p>This session started {date.format(new Date(staff.verifiedAt))} IST.</p>
        <p>Sessions expire after 15 minutes of inactivity or eight hours in total.</p>
      </div>
      <Devices staff={staff} />
      <div className="ad-actions">
        <button className="ad-btn ad-btn--primary" disabled={busy} onClick={() => void signOut("logout")}><LogOutIcon />Sign out</button>
        <button className="ad-btn ad-btn--danger" disabled={busy} onClick={() => { setError(""); dialog.current?.showModal(); }}>Sign out everywhere</button>
      </div>
      {error && <p className="ad-error" role="alert">{error}</p>}
      <dialog ref={dialog} className="ad-dialog" aria-labelledby="aw-revoke" onCancel={event => {
        if (busy) event.preventDefault();
      }}>
        <h2 id="aw-revoke">Sign out everywhere?</h2>
        <p>This ends all staff sessions for your account, including this one.</p>
        {error && <p className="ad-error" role="alert">{error}</p>}
        <div className="ad-actions">
          <button className="ad-btn ad-btn--primary" disabled={busy} onClick={() => void signOut("everywhere")}>End all staff sessions</button>
          <button className="ad-btn" disabled={busy} onClick={() => dialog.current?.close()}>Cancel</button>
        </div>
      </dialog>
    </section>
  );
}

function AssignmentNotice() {
  return (
    <p className="aw-assignment">
      Ask the platform owner to assign you to the review team in <strong>Staff &amp; access</strong>.
      Once they confirm, refresh this page to open both sections. You’ll see only applications and cases assigned to you.
    </p>
  );
}

function AssignmentStatus() {
  return <span className="ad-tag aw-pending" data-tone="warn">Awaiting owner assignment</span>;
}

function Overview({ staff }: { staff: Staff }) {
  const counts = [staff.queueCount, staff.moderationCount];
  const units = [["application waiting", "applications waiting"], ["open case", "open cases"]] as const;
  return (
    <>
      <section className="aw-work" aria-labelledby="aw-work">
        <h2 id="aw-work">Your work areas</h2>
        {staff.role === "reviewer" && staff.queueCount === undefined ? <AssignmentNotice /> :
          <p>{staff.role === "owner" ? "Manage submitted applications and explore upcoming tools." : "Review the applications and cases assigned to you."}</p>}
        <div className="aw-tiles">
          {reviewAreas.map(([title, description, Icon], index) => {
            const count = counts[index];
            const [href, label] = workLinks[index]!;
            return (
              <article className="aw-tile" key={title}>
                <div className="aw-tile-head"><Icon /><h3>{title}</h3></div>
                <div className="aw-figure">
                  {count === undefined ? <AssignmentStatus /> :
                    <><strong>{count}</strong><span>{units[index]![count === 1 ? 0 : 1]}</span></>}
                </div>
                <p>{description}</p>
                {count !== undefined && <Link prefetch={false} className="ad-btn ad-btn--primary" href={href}>{label}</Link>}
              </article>
            );
          })}
        </div>
      </section>
      {staff.role === "owner" && <Link prefetch={false} href="/admin/staff" className="ad-btn">Manage staff & access</Link>}
      {staff.role === "owner" && (
        <section className="aw-planned" aria-labelledby="aw-planned">
          <h2 id="aw-planned">Planned areas</h2>
          <p>Not available yet.</p>
          <ul className="aw-list">
            {ownerAreas.map(([title, description, Icon]) => (
              <li key={title}>
                <Icon />
                <div><h3>{title}</h3><p>{description}</p></div>
                <span className="ad-tag">Planned</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function Permissions({ staff }: { staff: Staff }) {
  const owner = staff.role === "owner";
  const areas = owner ? [...reviewAreas, ...ownerAreas] : reviewAreas;
  const counts = [staff.queueCount, staff.moderationCount];
  return (
    <section className="ad-panel">
      <h2>Role scope</h2>
      {!owner && staff.queueCount === undefined ? <AssignmentNotice /> :
        <p>{owner ? "You oversee all work areas. Sensitive actions require a recorded reason and the appropriate permission." :
          "Your access is limited to assigned reviews. The platform owner manages assignments and escalations."}</p>}
      {owner && <Link prefetch={false} href="/admin/staff" className="ad-btn">Staff & access</Link>}
      <ul className="aw-list">
        {areas.map(([title, description, Icon], index) => (
          <li key={title}>
            <Icon />
            <div><h3>{title}</h3><p>{description}</p></div>
            {index < 2 && counts[index] !== undefined ?
              <Link prefetch={false} className="ad-btn" href={workLinks[index]![0]}>{workLinks[index]![1]}</Link> :
              index < 2 ? <AssignmentStatus /> : <span className="ad-tag">Planned</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Workspace({ staff }: { staff: Staff }) {
  const [section, setSection] = useState<Section>("Overview");
  const owner = staff.role === "owner";
  const role = owner ? "owner" : "reviewer";

  // The sidebar on other pages links to a section here. Open it, then tidy the address back to /admin.
  useEffect(() => {
    const wanted = sections.find(title => "#" + title.toLowerCase() === window.location.hash);
    if (!wanted) return;
    setSection(wanted);
    window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
  }, []);

  return (
    <AdminShell expiresAt={staff.expiresAt} name={staff.name} role={role} current={section} onSection={setSection}
      work={{
        queue: staff.queueCount === undefined ? undefined : { count: staff.queueCount },
        moderation: staff.moderationCount === undefined ? undefined : { count: staff.moderationCount },
      }}
      trail={[{ label: "Workspace" }, { label: section }]}>
      <PageHead title={section === "Overview" ? "Admin workspace" : section}
        note={owner ? "Oversee creator reviews and platform operations." :
          staff.queueCount === undefined ? "Your reviewer account is active. Team assignment is pending." :
            "Review creator applications and moderation cases assigned to you."}>
        <span className="ad-tag aw-role" data-tone="ink"><ShieldCheckIcon /> {roleName(role)}</span>
      </PageHead>
      <div className="aw-grid">
        <div className="aw-column">
          {section === "Overview" && <Overview staff={staff} />}
          {section === "Permissions" && <Permissions staff={staff} />}
          {section === "Security" && <Security staff={staff} />}
        </div>
        <aside className="aw-column aw-side">
          {section === "Permissions" ? (
            <section className="ad-panel aw-activity">
              <h2>Independent review</h2>
              <p>Step aside from any application where you have a conflict of interest. Founder profiles need two independent reviewers before approval.</p>
            </section>
          ) : <Activity staff={staff} />}
          {section !== "Security" && (
            <button className="ad-btn ad-btn--quiet" onClick={() => setSection("Security")}>
              <ShieldCheckIcon /> Manage my session
            </button>
          )}
        </aside>
      </div>
    </AdminShell>
  );
}
