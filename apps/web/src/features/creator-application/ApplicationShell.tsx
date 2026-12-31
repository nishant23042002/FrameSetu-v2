"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { BackLink } from "../back-link/BackLink";
import { routes } from "../header/content";
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, ChevronDownIcon } from "../header/icons";
import { LinkBusy } from "../press/LinkBusy";
import { applicationSteps as steps, type ApplicationStepId } from "./steps";
import "./application.css";
import "./entries.css";

/**
 * The frame around one application step: back link, title, the list of steps and the step itself.
 * Before any link would drop unsaved changes it offers to save them, and closing or reloading the tab asks too.
 */
export function ApplicationShell({ step, title, accent, intro, prepared, note, preview, previewName = "profile", dirty, busy, saveForm, children }: {
  step: ApplicationStepId;
  title: string;
  accent: string;
  intro: string;
  /** Ids of the steps the server counts as ready. */
  prepared?: string[];
  note: ReactNode;
  /** What customers will see. It stands beside the step on a wide screen and opens over it on a narrow one. */
  preview?: ReactNode;
  /** What the button that opens it says is being previewed. */
  previewName?: string;
  dirty: boolean;
  busy: boolean;
  /** Id of the step's form, while it can be saved. Leaving then offers to save the changes on the way. */
  saveForm?: string;
  children: ReactNode;
}) {
  const number = steps.findIndex(item => item.id === step) + 1;
  const [open, setOpen] = useState(false);
  const [leaveTo, setLeaveTo] = useState<string>(routes.creatorDashboard);
  const leave = useRef<HTMLDialogElement>(null);
  const previous = steps[number - 2];
  const [showing, setShowing] = useState(false);
  const overlay = useRef<HTMLDialogElement>(null);

  const destination = leaveTo === routes.creatorDashboard ? "My Application" : steps.find(item => item.href === leaveTo)?.title;

  useEffect(() => {
    if (showing) overlay.current?.showModal();
  }, [showing]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  // The header's and footer's links leave the step as surely as its own do, so every link is asked about here,
  // before Next.js acts on the click.
  useEffect(() => {
    if (!dirty && !busy) return;
    const ask = (event: MouseEvent) => {
      // A modified click or a new tab leaves this page as it is.
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element).closest<HTMLAnchorElement>("a[href]");
      if (!link || link.target === "_blank" || link.hasAttribute("download") || leave.current?.contains(link)) return;
      const to = new URL(link.href);
      // Another site loads a new page, which the browser asks about itself.
      if (to.origin !== location.origin || to.pathname === location.pathname) return;
      event.preventDefault();
      if (busy) return;
      setLeaveTo(to.pathname + to.search + to.hash);
      leave.current?.showModal();
    };
    window.addEventListener("click", ask, true);
    return () => window.removeEventListener("click", ask, true);
  }, [dirty, busy]);

  return (
    <main className="apply" data-step={step} data-preview={preview ? "" : undefined}>
      <BackLink href={routes.creatorDashboard}>My Application</BackLink>
      <div className="apply-heading">
        <div>
          <h1>{title} <em>{accent}</em></h1>
          <p>{intro}</p>
        </div>
        <span>Step {number} of {steps.length}</span>
      </div>
      <div className="apply-layout">
        <div className="apply-side">
          <nav className="apply-rail" aria-label="Application steps">
            <button type="button" className="apply-rail-toggle" aria-expanded={open} aria-controls="apply-steps"
              onClick={() => setOpen(!open)}>
              Step {number} of {steps.length}
              <span className="apply-segments" aria-hidden="true">
                {steps.map(item => <i key={item.id} data-current={item.id === step || undefined}
                  data-done={(!item.optional && prepared?.includes(item.id)) || undefined} />)}
              </span>
              All steps <ChevronDownIcon />
            </button>
            <ol id="apply-steps" data-open={open || undefined}>
              {steps.map((item, index) => {
                // An optional step counts as ready while it is empty, so a tick there would claim work nobody did.
                // Left out of the ready list, it holds something unfinished that will block submitting.
                const done = !item.optional && !!prepared?.includes(item.id);
                const attention = item.optional && !!prepared && !prepared.includes(item.id);
                const current = item.id === step;
                const content = <>
                  <span className="apply-dot" aria-hidden="true">{done ? <CheckIcon /> : index + 1}</span>
                  <span>
                    {item.title}
                    {(current || done || item.optional) && <small data-attention={attention || undefined}>
                      {done ? (item.id === "review" ? "Submitted" : "Done") : attention ? "Needs attention" : item.optional ? "Optional" : "You’re here"}
                    </small>}
                  </span>
                  {done && !current && item.id !== "review" &&
                    <span className="apply-edit">{prepared?.includes("review") ? "View" : "Edit"}</span>}
                </>;
                return (
                  <li key={item.id} data-done={done || undefined} data-current={current || undefined}>
                    {current ? <span className="apply-step" aria-current="step">{content}</span> :
                      <Link className="apply-step" href={item.href}>{content}</Link>}
                  </li>
                );
              })}
            </ol>
          </nav>
          <div className="apply-note">{note}</div>
        </div>
        <div className="apply-body">
          {(previous || preview) && <div className="apply-toolbar">
            {previous && <Link className="apply-prev" data-press href={previous.href}
              aria-label={"Back to " + previous.title}>
              <LinkBusy><ArrowLeftIcon /></LinkBusy>
              <span><span className="apply-long">Back to </span>{previous.title}</span>
            </Link>}
            {preview && <button type="button" className="apply-peek" onClick={() => setShowing(true)}>
              <span>Preview<span className="apply-peek-more"> {previewName}</span></span> <ArrowRightIcon />
            </button>}
          </div>}
          {children}
        </div>
        {preview && <div className="apply-preview">{preview}</div>}
      </div>
      {showing && <dialog ref={overlay} className="apply-overlay" aria-label={"Preview " + previewName} onClose={() => setShowing(false)}>
        {preview}
        <button type="button" onClick={() => overlay.current?.close()}>Back to editing</button>
      </dialog>}
      <dialog ref={leave} className="apply-leave" aria-labelledby="leave-title">
        <h2 id="leave-title">{saveForm ? "Save your changes?" : "Leave without saving?"}</h2>
        <p>{saveForm ? "This step has changes that aren’t saved yet." : "Your last saved draft will still be there. Changes since then will be lost."}</p>
        {saveForm && <button type="submit" form={saveForm} value="leave" data-to={leaveTo} onClick={() => leave.current?.close()}>
          {destination ? "Save & go to " + destination : "Save & leave"}
        </button>}
        <Link href={leaveTo} onClick={() => leave.current?.close()}>Leave without saving</Link>
        <button type="button" className="apply-stay" onClick={() => leave.current?.close()}>Keep editing</button>
      </dialog>
    </main>
  );
}
