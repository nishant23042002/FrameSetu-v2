"use client";

import type { Ref } from "react";
import "./otp.css";

type Props = {
  id: string;
  value: string;
  onChange: (value: string) => void;
  /** Called once when the sixth digit arrives. Leave it out where the form has another choice to make first. */
  onComplete?: (value: string) => void;
  ref?: Ref<HTMLInputElement>;
  autoComplete?: "one-time-code" | "off";
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  describedBy?: string;
};

/** Six boxes under one real input, so SMS auto-fill, paste and screen readers work as they usually do. */
export function OtpBoxes({ id, value, onChange, onComplete, ref, autoComplete = "one-time-code", disabled, readOnly, invalid, describedBy }: Props) {
  return (
    <div className="otp" data-invalid={invalid ? "" : undefined}>
      <input id={id} ref={ref} type="text" inputMode="numeric" autoComplete={autoComplete} required pattern="[0-9]{6}"
        disabled={disabled} readOnly={readOnly} value={value} aria-invalid={invalid} aria-describedby={describedBy}
        onChange={(event) => {
          const next = event.target.value.replace(/\D/g, "").slice(0, 6);
          onChange(next);
          if (next.length === 6 && next !== value) onComplete?.(next);
        }}
        onSelect={(event) => {
          // Typing always carries on from the last digit; selecting everything still replaces it.
          const input = event.currentTarget;
          const end = input.value.length;
          if (input.selectionStart === input.selectionEnd && input.selectionEnd !== end) input.setSelectionRange(end, end);
        }} />
      {Array.from({ length: 6 }, (_, index) => (
        <span key={index} aria-hidden="true" data-filled={value[index] ? "" : undefined}
          data-active={index === Math.min(value.length, 5) ? "" : undefined}>{value[index]}</span>
      ))}
    </div>
  );
}
