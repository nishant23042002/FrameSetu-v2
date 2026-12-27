"use client";

import { useRef } from "react";
import { CheckIcon } from "../../../../features/header/icons";
import { money } from "../sample";
import { useTrackingPreview } from "../TrackingPreview";

export function Preference({ name, id, total }: { name: string; id: string; total: number }) {
  const { preferred, setPreferred } = useTrackingPreview();
  const dialog = useRef<HTMLDialogElement>(null);
  const selected = preferred === id;
  return (
    <>
      <button className="quote-action" type="button" aria-pressed={selected}
        onClick={() => selected ? setPreferred(null) : dialog.current?.showModal()}>
        {selected && <CheckIcon width={18} height={18} />}
        {selected ? "Remove preference" : "Mark as preferred"}
      </button>
      <dialog className="request-dialog" ref={dialog} aria-label={`Mark ${name} as preferred?`}>
        <h2>Mark as preferred?</h2>
        <p>Save {name}’s {money(total)} quote as your preference for this preview. Other creators stay open.</p>
        <p>This won’t reserve a date, book the studio or take a payment.</p>
        <button type="button" onClick={() => dialog.current?.close()}>Cancel</button>
        <button type="button" onClick={() => { setPreferred(id); dialog.current?.close(); }}>Confirm preference</button>
      </dialog>
    </>
  );
}
