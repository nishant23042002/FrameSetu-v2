"use client";

import Link from "next/link";
import { useRef } from "react";
import { copy } from "../header/content";
import { ArrowRightIcon, CloseIcon } from "../header/icons";

export function JoinPreview() {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button className="invite-action" type="button" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        {copy.join}
        <span><ArrowRightIcon /></span>
      </button>
      <dialog
        className="invite-preview"
        aria-labelledby="invite-preview-title"
        ref={dialog}
        onClick={(event) => {
          if (event.currentTarget === event.target) event.currentTarget.close();
        }}
      >
        <div>
          <button type="button" aria-label="Close creator preview" onClick={() => dialog.current?.close()}>
            <CloseIcon />
          </button>
          <h3 id="invite-preview-title">{copy.join}</h3>
          <p>Applications are still in preview. Here’s how to prepare.</p>
          <ol>
            <li>Gather your business details and list the towns you serve.</li>
            <li>Choose work you can share publicly and add price estimates for each service.</li>
            <li>When applications open, submit your profile for review.</li>
          </ol>
          <Link href="/creators" prefetch={false}>Explore creator profiles <ArrowRightIcon /></Link>
        </div>
      </dialog>
    </>
  );
}
