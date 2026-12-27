import Image from "next/image";
import { CheckIcon, PinIcon } from "../header/icons";
import { describe, isSample, priceRange, type Creator, type Service } from "../creators/creators";

export type Check = { label: string; value: string };

const place = (creator: Creator) => `${creator.base} · ${creator.craft}${isSample(creator) ? " · Sample" : ""}`;

/**
 * The enquiry as it stands: who it goes to, the estimate, and what has been added. It is framed like a viewfinder;
 * each of its four corners comes into focus as one of the four things a creator needs is filled in.
 */
export function EnquirySlip({ recipients, checks }: {
  recipients: { creator: Creator; service: Service }[];
  checks: Check[];
}) {
  const only = recipients.length === 1 ? recipients[0] : undefined;
  return (
    <aside className="enquiry-slip" aria-label="Your enquiry so far">
      {only ? (
        <>
          <div className="slip-photo">
            <Image key={only.service.photo.src} src={only.service.photo.src} alt={describe(only.creator, only.service.photo)}
              fill unoptimized loading="eager" style={{ objectPosition: only.service.photo.position }} />
            <p><strong>{only.creator.name}</strong><span><PinIcon width={14} height={14} /> {place(only.creator)}</span></p>
          </div>
          <p className="slip-price">
            <span>{only.service.name}, estimated</span>
            <strong>{priceRange(only.service)}</strong> {only.service.unit}
          </p>
        </>
      ) : (
        <ul className="slip-people">
          {recipients.map(({ creator, service }) => (
            <li key={creator.slug}>
              <Image src={service.photo.src} alt={describe(creator, service.photo)} width={52} height={62} unoptimized
                style={{ objectPosition: service.photo.position }} />
              <p>
                <strong>{creator.name}</strong>
                <span>{service.name}</span>
                <span>{priceRange(service)} {service.unit} · Estimate</span>
              </p>
            </li>
          ))}
        </ul>
      )}
      <dl className="slip-checks">
        {checks.map(({ label, value }) => (
          <div key={label} data-on={value ? "" : undefined}>
            <dt><i aria-hidden="true"><CheckIcon width={11} height={11} /></i>{label}</dt>
            <dd>{value || "Not added yet"}</dd>
          </div>
        ))}
      </dl>
      {checks.map(({ label, value }) => <span key={label} className="slip-corner" data-on={value ? "" : undefined} aria-hidden="true" />)}
    </aside>
  );
}
