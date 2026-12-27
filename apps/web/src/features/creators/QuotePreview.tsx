import { useState, type RefObject } from "react";
import { CloseIcon } from "../header/icons";
import { priceRange, type Creator, type Service } from "./creators";

type Props = { ref: RefObject<HTMLDialogElement | null>; creator: Creator; service: Service; backLabel?: string; chooseService?: boolean };

/** Stands in for the enquiry form until enquiries open. */
export function QuotePreview({ ref, creator, service, backLabel = "Back to creators", chooseService }: Props) {
  const [choice, setChoice] = useState<string>();
  const selected = creator.services.find(({ name }) => name === choice) ?? service;
  return (
    <dialog
      className="quote-preview"
      ref={ref}
      onClose={() => setChoice(undefined)}
      aria-labelledby="quote-title"
      onClick={(event) => {
        if (event.currentTarget === event.target) event.currentTarget.close();
      }}
    >
      <div>
        <button className="creator-close" type="button" aria-label="Close quote preview" onClick={() => ref.current?.close()}>
          <CloseIcon />
        </button>
        <h3 id="quote-title">Ask for a quote</h3>
        <dl>
          <dt>Creator</dt><dd>{creator.name}, {creator.base}</dd>
          <dt>Service</dt>
          <dd>{chooseService ? (
            <select aria-label="Service" value={selected.name} onChange={(event) => setChoice(event.target.value)}>
              {creator.services.map(({ name }) => <option key={name}>{name}</option>)}
            </select>
          ) : selected.name}</dd>
          <dt>Estimate</dt><dd>{priceRange(selected)} {selected.unit}</dd>
        </dl>
        <p>This is a preview. Enquiries aren’t open yet, so nothing has been sent.</p>
        <button type="button" className="quote-done" onClick={() => ref.current?.close()}>{backLabel}</button>
      </div>
    </dialog>
  );
}
