import type { RefObject } from "react";
import { CloseIcon } from "../header/icons";
import { priceRange, type Creator, type Service } from "./creators";

type Props = { ref: RefObject<HTMLDialogElement | null>; creator: Creator; service: Service };

/** Stands in for the enquiry form until enquiries open. */
export function QuotePreview({ ref, creator, service }: Props) {
  return (
    <dialog
      className="quote-preview"
      ref={ref}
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
          <dt>Service</dt><dd>{service.name}</dd>
          <dt>Estimate</dt><dd>{priceRange(service)} {service.unit}</dd>
        </dl>
        <p>This is a preview. Enquiries aren’t open yet, so nothing has been sent.</p>
        <button type="button" className="quote-done" onClick={() => ref.current?.close()}>Back to creators</button>
      </div>
    </dialog>
  );
}
