import type { ReactNode } from "react";
import { CheckIcon } from "../header/icons";

/**
 * A labelled field with its hint and error underneath. Give the control the same `id`, and
 * `aria-describedby={describedBy(id, hint, error)}` so a screen reader reads them with it.
 */
export function Field({ id, label, tag, hint, error, valid, children }: {
  id: string;
  label: string;
  tag: string;
  hint?: string;
  error?: string;
  valid?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="apply-field" data-invalid={error ? "" : undefined}>
      <div className="apply-label">
        <label htmlFor={id}>{label}</label>
        <small>{tag}</small>
      </div>
      <div className="apply-control">
        {children}
        {valid && <CheckIcon />}
      </div>
      {error && <p className="apply-error" id={id + "-error"}>{error}</p>}
      {hint && <p className="apply-hint" id={id + "-hint"}>{hint}</p>}
    </div>
  );
}

export function describedBy(id: string, hint?: string, error?: string) {
  return [error && id + "-error", hint && id + "-hint"].filter(Boolean).join(" ") || undefined;
}
