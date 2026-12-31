"use client";

import Link from "next/link";
import { useRef, type ReactNode } from "react";
import { Wordmark } from "../../../features/header/Wordmark";
import { ThemeToggle } from "../../../features/header/ThemeToggle";
import { ArrowLeftIcon, CloseIcon, GridIcon, ShieldCheckIcon, UserIcon } from "../../../features/header/icons";
import { ownerAreas, reviewAreas } from "./areas";
import { StaffIdle } from "./StaffIdle";
import { MoreIcon, UsersIcon } from "./icons";

export type Section = "Overview" | "Permissions" | "Security";
/** A work page the person can open. Leave one out and it shows as unavailable. */
export type Work = { queue?: { count?: number }; moderation?: { count?: number } };
type Current = Section | "staff" | "queue" | "moderation";
type Props = {
  expiresAt?: string;
  name: string;
  role: "owner" | "reviewer";
  current: Current;
  work: Work;
  /** Where this page sits: every step but the last is a link. */
  trail: { label: string; href?: string }[];
  /** Given by the workspace page, where the sections are switched in place instead of visited. */
  onSection?: (section: Section) => void;
  className?: string;
  children: ReactNode;
};

export const roleName = (role: "owner" | "reviewer") => role === "owner" ? "Platform owner" : "Reviewer";
export const initials = (name: string) => name.trim().split(/\s+/).slice(0, 2).map(word => [...word][0] ?? "").join("").toUpperCase();

const sectionIcons = { Overview: GridIcon, Permissions: UserIcon, Security: ShieldCheckIcon };

function SectionItem({ section, current, onSection, done }: {
  section: Section; current: Current; onSection?: (section: Section) => void; done?: () => void;
}) {
  const Icon = sectionIcons[section];
  const content = <><Icon /><span>{section}</span></>;
  return onSection ? (
    <button type="button" className="ad-item" aria-pressed={current === section} onClick={() => { onSection(section); done?.(); }}>{content}</button>
  ) : (
    <Link prefetch={false} className="ad-item" href={section === "Overview" ? "/admin" : "/admin#" + section.toLowerCase()} onClick={done}>{content}</Link>
  );
}

function WorkItem({ index, current, work, short }: { index: 0 | 1; current: Current; work: Work; short?: string }) {
  const [title, , Icon] = reviewAreas[index];
  const entry = index === 0 ? work.queue : work.moderation;
  const here = current === (index === 0 ? "queue" : "moderation");
  const content = (
    <>
      <Icon />
      <span>{short ?? title}</span>
      {entry?.count !== undefined && <b className="ad-count">{entry.count}</b>}
    </>
  );
  return entry ? (
    <Link prefetch={false} className="ad-item" href={index === 0 ? "/admin/reviews" : "/admin/moderation"}
      aria-current={here ? "page" : undefined} aria-label={short ? title : undefined}>{content}</Link>
  ) : (
    <span className="ad-item" aria-disabled="true">{content}</span>
  );
}

function Planned() {
  return (
    <div className="ad-planned">
      <p className="ad-group">Planned</p>
      <ul>
        {ownerAreas.map(([title, , Icon]) => <li key={title}><Icon /><span>{title}</span></li>)}
      </ul>
    </div>
  );
}

export function AdminShell({ expiresAt, name, role, current, work, trail, onSection, className, children }: Props) {
  const sheet = useRef<HTMLDialogElement>(null);
  const owner = role === "owner";
  const close = () => sheet.current?.close();
  const section = { current, onSection };
  const elsewhere = current === "Permissions" || current === "Security" || current === "staff";
  const teamLink = owner && <Link prefetch={false} href="/admin/staff" className="ad-item" onClick={close}
    aria-current={current === "staff" ? "page" : undefined}><UsersIcon /><span>Staff & access</span></Link>;

  return (
    <div className={"staff-workspace ad-shell" + (className ? " " + className : "")}>
      {expiresAt && <StaffIdle expiresAt={expiresAt} />}
      <a className="ad-skip" href="#ad-main">Skip to content</a>
      <aside className="ad-side">
        <div className="ad-brand">
          <Wordmark label="FrameSetu" className="ad-logo" />
          <span>Staff console</span>
        </div>
        <nav aria-label="Workspace sections">
          <SectionItem section="Overview" {...section} />
          <p className="ad-group">Work</p>
          <WorkItem index={0} current={current} work={work} />
          <WorkItem index={1} current={current} work={work} />
          <p className="ad-group">Account</p>
          <SectionItem section="Permissions" {...section} />
          <SectionItem section="Security" {...section} />
          {teamLink}
          {owner && (
            <button type="button" className="ad-item ad-rail-more" onClick={() => sheet.current?.showModal()}>
              <MoreIcon /><span>Planned</span>
            </button>
          )}
        </nav>
        {owner && <Planned />}
      </aside>

      <div className="ad-body">
        <header className="ad-top">
          <Wordmark label="FrameSetu" className="ad-top-logo" />
          <nav aria-label="Breadcrumb" className="ad-trail">
            <ol>
              {trail.map((step, index) => (
                <li key={step.label + index} aria-current={index === trail.length - 1 ? "page" : undefined}>
                  {step.href ? <Link prefetch={false} href={step.href}><ArrowLeftIcon />{step.label}</Link> : step.label}
                </li>
              ))}
            </ol>
          </nav>
          <div className="ad-top-end">
            <span className="ad-env">{process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ? "Staff workspace" : "Local workspace"}</span>
            <ThemeToggle toDarkLabel="Switch to dark theme" toLightLabel="Switch to light theme" className="ad-theme" />
            <div className="ad-who">
              <span className="ad-avatar" aria-hidden="true">{initials(name)}</span>
              <span><strong>{name}</strong><span>{roleName(role)}</span></span>
            </div>
          </div>
        </header>
        <main id="ad-main" className="ad-main" tabIndex={-1}>{children}</main>
      </div>

      <nav className="ad-tabs" aria-label="Workspace">
        <SectionItem section="Overview" {...section} />
        <WorkItem index={0} current={current} work={work} short="Queue" />
        <WorkItem index={1} current={current} work={work} short="Moderation" />
        <button type="button" className="ad-item" data-active={elsewhere || undefined} onClick={() => sheet.current?.showModal()}>
          <MoreIcon /><span>More</span>
        </button>
      </nav>

      <dialog ref={sheet} className="ad-sheet" aria-label="More areas" onClick={event => {
        if (event.target === event.currentTarget) close();
      }}>
        <div>
          <div className="ad-sheet-head">
            <span className="ad-avatar" aria-hidden="true">{initials(name)}</span>
            <span><strong>{name}</strong><span>{roleName(role)}</span></span>
            <button type="button" className="ad-close" aria-label="Close" onClick={close}><CloseIcon /></button>
          </div>
          <div className="ad-sheet-account">
            <SectionItem section="Permissions" {...section} done={close} />
            <SectionItem section="Security" {...section} done={close} />
            {teamLink}
          </div>
          {owner && <Planned />}
        </div>
      </dialog>
    </div>
  );
}

/** The heading row every console page starts with. */
export function PageHead({ title, note, children }: { title: string; note?: ReactNode; children?: ReactNode }) {
  return (
    <div className="ad-head">
      <div>
        <h1>{title}</h1>
        {note && <p>{note}</p>}
      </div>
      {children && <div className="ad-head-end">{children}</div>}
    </div>
  );
}
