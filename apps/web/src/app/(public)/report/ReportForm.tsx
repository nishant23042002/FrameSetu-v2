"use client";

import { useRef, useState } from "react";
import { ArrowRightIcon } from "../../../features/header/icons";

const reasons = [
  "Impersonation", "Misleading price or quote", "Image used without permission",
  "Privacy", "Unwanted messages", "Abuse", "Safety", "Something else",
];
const formats = ["image/jpeg", "image/png", "application/pdf"];

export function ReportForm() {
  const [reason, setReason] = useState("");
  const [followUp, setFollowUp] = useState(false);
  const [error, setError] = useState("");
  const [attached, setAttached] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const preview = useRef<HTMLDialogElement>(null);
  const urgent = ["Privacy", "Safety", "Image used without permission"].includes(reason);

  function checkFile(input: HTMLInputElement) {
    const selected = input.files?.[0];
    setAttached(Boolean(selected));
    const message = selected && (!formats.includes(selected.type) || selected.size > 5 * 1024 * 1024)
      ? "Choose a JPG, PNG or PDF up to 5 MB, or remove the file."
      : "";
    input.setCustomValidity(message);
    setError(message);
  }

  return (
    <form className="contact-form report-form" autoComplete="off" onSubmit={(event) => {
      event.preventDefault();
      preview.current?.showModal();
    }}>
      <p className="contact-notice">Use sample details only. This preview sends no reports or files.</p>
      <label>
        What are you reporting?
        <input required pattern=".*\S.*" maxLength={240} placeholder="Profile, work title or public link" />
      </label>
      <label>
        Reason
        <select required value={reason} onChange={(event) => setReason(event.target.value)}>
          <option value="">Choose a reason</option>
          {reasons.map((name) => <option key={name}>{name}</option>)}
        </select>
      </label>
      {urgent && <p role="status">This concern needs urgent review. The preview cannot notify the support team.</p>}
      <label>
        What happened? <small>Optional</small>
        <textarea rows={3} maxLength={1200} placeholder="Describe the issue" />
      </label>
      <div className="report-file">
        <label>
          Evidence <small>Optional</small>
          <input type="file" ref={file} accept={formats.join(",")} aria-describedby="file-note"
            onChange={(event) => checkFile(event.currentTarget)} />
        </label>
        <p id="file-note">One JPG, PNG or PDF up to 5 MB. Hide private details first.</p>
        {error && <p role="alert">{error}</p>}
        {attached && <button type="button" onClick={() => {
          if (!file.current) return;
          file.current.value = "";
          checkFile(file.current);
        }}>Remove file</button>}
      </div>
      <label className="report-follow">
        <input type="checkbox" checked={followUp} onChange={(event) => setFollowUp(event.target.checked)} />
        I’d like a follow-up
      </label>
      {followUp && <label>
        Mobile number for a reply
        <input type="tel" inputMode="numeric" required pattern="[0-9]{10}" maxLength={10}
          title="Enter 10 digits" placeholder="10 digits" />
      </label>}
      <button type="submit" data-press>Preview report <ArrowRightIcon width={18} height={18} /></button>
      <dialog ref={preview} aria-labelledby="report-title">
        <h2 id="report-title">Report preview</h2>
        <p>{reason}</p>
        <p>Sample reference <strong>RP-DEMO-1042</strong></p>
        <p>Nothing was sent. This reference is for illustration only.</p>
        <button type="button" onClick={() => preview.current?.close()}>Back to form</button>
      </dialog>
    </form>
  );
}
