import Link from "next/link";
import { routes } from "../header/content";
import { ArrowRightIcon } from "../header/icons";
import { applicationSteps as steps, type ApplicationStepId } from "./steps";

/**
 * The two ways to save a step, each saying where it leaves you. Going back to My Application is left to its link,
 * which offers to save first.
 */
export function StepActions({ step, busy, disabled, continueLabel = "Save & continue" }: {
  step: ApplicationStepId;
  busy: boolean;
  disabled: boolean;
  /** For a step that can be passed over, while there is nothing in it to save. */
  continueLabel?: string;
}) {
  const next = steps[steps.findIndex(item => item.id === step) + 1];
  return (
    <div className="apply-actions">
      <button type="submit" value="draft" data-press aria-busy={busy} disabled={disabled}>
        <span className="apply-action">Save draft<small>Stay on this step</small></span>
      </button>
      <button type="submit" value="continue" className="apply-next" data-press aria-busy={busy} disabled={disabled}>
        <span className="apply-action">{continueLabel}{next && <small>Next: {next.short}</small>}</span>
        <span className="apply-orb" aria-hidden="true"><span className="press-icon"><ArrowRightIcon /></span></span>
      </button>
    </div>
  );
}

/** What the last save did. Once a draft is saved it also offers the way out, without a third button in the bar. */
export function SaveStatus({ busy, notice }: { busy?: string; notice: string }) {
  return (
    <p role="status">
      {busy || notice}
      {!busy && notice && <> <Link href={routes.creatorDashboard}>Go to My Application</Link></>}
    </p>
  );
}
