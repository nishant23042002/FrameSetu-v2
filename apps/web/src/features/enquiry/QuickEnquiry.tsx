"use client";

import { useLayoutEffect, useRef, useState } from "react";
import type { Creator } from "../creators/creators";
import { CloseIcon } from "../header/icons";
import { Confirmation, type Preview } from "./Confirmation";
import { Enquiry } from "./Enquiry";
import "./quick.css";

export function QuickEnquiry({ creator, service, town, onDismiss }: {
  creator: Creator;
  service: string;
  town?: string;
  onDismiss: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [preview, setPreview] = useState<Preview>();

  useLayoutEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
  }, []);

  function close() {
    dialog.current?.close();
  }

  return (
    <dialog className="quick-enquiry" ref={dialog} aria-label={`Quick enquiry with ${creator.name}`} onClose={onDismiss}>
      <header className="quick-header">
        <span>Quick enquiry</span>
        <button type="button" onClick={close} aria-label="Close quick enquiry"><CloseIcon width={20} height={20} /></button>
      </header>
      {preview ? (
        <div className="enquiry-page"><Confirmation preview={preview} onClose={close} /></div>
      ) : (
        <Enquiry quick recipients={[creator]} initialService={service} initialTown={town} onConfirm={setPreview} />
      )}
    </dialog>
  );
}
