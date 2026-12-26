"use client";

import { useRef, useState, type FormEvent } from "react";
import { ArrowRightIcon, CheckIcon, ChevronDownIcon, CloseIcon } from "../header/icons";
import { services, towns } from "./coverage";

type Preview = { place: string; service: string };

export function AreaRequest() {
  const [town, setTown] = useState<string>("");
  const [preview, setPreview] = useState<Preview | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const other = town === "other";

  function review(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const place = other
      ? [values.get("locality"), values.get("district")].map((value) => String(value).trim()).join(", ")
      : town === "Mumbai" ? "Mumbai, Maharashtra" : `${town}, Raigad`;
    setPreview({ place, service: String(values.get("service")) });
    dialog.current?.showModal();
  }

  return (
    <>
      <form className="area-request" onSubmit={review} aria-labelledby="area-title">
        <fieldset>
          <legend id="area-title">Where do you need a creator?</legend>
          <div className="area-towns">
            {towns.map((name) => (
              <label key={name}>
                <input
                  type="radio"
                  name="town"
                  value={name}
                  required
                  checked={town === name}
                  onChange={() => setTown(name)}
                />
                <span>{name}<CheckIcon width={16} height={16} /></span>
              </label>
            ))}
          </div>
          <label className="area-other">
            <input
              type="radio"
              name="town"
              value="other"
              checked={other}
              onChange={() => setTown("other")}
            />
            Another town
          </label>
        </fieldset>
        {other && (
          <div className="area-custom">
            <label>Town<input name="locality" required maxLength={80} pattern=".*\S.*" placeholder="Karjat" /></label>
            <label>District<input name="district" required maxLength={80} pattern=".*\S.*" placeholder="Raigad" /></label>
          </div>
        )}
        <label className="area-service">
          Service
          <span>
            <select name="service" required defaultValue="">
              <option value="" disabled>Choose a service</option>
              {Object.entries(services).map(([category, options]) => (
                <optgroup key={category} label={category}>
                  {options.map((service) => <option key={service}>{service}</option>)}
                </optgroup>
              ))}
              <option>I’m not sure yet</option>
            </select>
            <ChevronDownIcon />
          </span>
        </label>
        <button className="area-action" type="submit">Preview request <ArrowRightIcon /></button>
        <p>Local preview only. No request will be sent.</p>
      </form>
      <dialog
        className="area-preview"
        ref={dialog}
        aria-labelledby="area-preview-title"
        onClick={(event) => {
          if (event.currentTarget === event.target) dialog.current?.close();
        }}
      >
        <div>
          <button className="area-close" type="button" aria-label="Close preview" onClick={() => dialog.current?.close()}>
            <CloseIcon />
          </button>
          <h3 id="area-preview-title">Area request</h3>
          <dl>
            <dt>Location</dt><dd>{preview?.place}</dd>
            <dt>Service</dt><dd>{preview?.service}</dd>
          </dl>
          <p>This preview stays on this page. Nothing has been sent.</p>
          <button type="button" className="area-action" onClick={() => dialog.current?.close()}>Edit request</button>
        </div>
      </dialog>
    </>
  );
}
