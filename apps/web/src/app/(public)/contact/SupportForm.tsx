"use client";

import { useRef, useState } from "react";
import { ArrowRightIcon } from "../../../features/header/icons";

const topics = [
  "Enquiry or booking", "Creator application", "Payment or refund",
  "Account recovery", "Privacy request", "Appeal a decision", "Other question",
];

export function SupportForm({ initialTopic = "" }: { initialTopic?: string }) {
  const [topic, setTopic] = useState(initialTopic);
  const [length, setLength] = useState(0);
  const preview = useRef<HTMLDialogElement>(null);

  return (
    <form className="contact-form" autoComplete="off" onSubmit={(event) => {
      event.preventDefault();
      preview.current?.showModal();
    }}>
      <p className="contact-notice">Use sample details only. This preview sends no messages.</p>
      <label>
        What do you need help with?
        <select required value={topic} onChange={(event) => setTopic(event.target.value)}>
          <option value="">Choose a topic</option>
          {topics.map((name) => <option key={name}>{name}</option>)}
        </select>
      </label>
      {topic === "Privacy request" && (
        <label>
          Privacy request
          <select required defaultValue="">
            <option value="">Choose a request</option>
            <option>Access my information</option>
            <option>Correct my information</option>
            <option>Delete my information</option>
          </select>
        </label>
      )}
      {topic === "Account recovery" && <p>Use a number you can access. Recovery requires a review before your sign-in number can change.</p>}
      <label>
        Reference <small>Optional</small>
        <input maxLength={64} placeholder="Case, enquiry or order reference" />
      </label>
      <label>
        How can we help? <small>{length} / 1,200</small>
        <textarea rows={4} required maxLength={1200} placeholder="Describe what happened"
          onChange={({ target }) => {
            setLength(target.value.length);
            target.setCustomValidity(target.value.trim() ? "" : "Describe what happened.");
          }} />
      </label>
      <label>
        Mobile number for a reply
        <input type="tel" inputMode="numeric" required pattern="[0-9]{10}" maxLength={10}
          title="Enter 10 digits" placeholder="10 digits" />
      </label>
      <button type="submit" data-press>Preview support case <ArrowRightIcon width={18} height={18} /></button>
      <dialog ref={preview} aria-labelledby="case-title">
        <h2 id="case-title">Support case preview</h2>
        <p>{topic}</p>
        <p>Sample reference <strong>FS-DEMO-1042</strong></p>
        <p>Nothing was sent. This reference is for illustration only.</p>
        <button type="button" onClick={() => preview.current?.close()}>Back to form</button>
      </dialog>
    </form>
  );
}
