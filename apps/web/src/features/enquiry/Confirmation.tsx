import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { routes } from "../header/content";
import { ArrowRightIcon, CheckIcon } from "../header/icons";
import { describe, isSample, type Creator, type Service } from "../creators/creators";
import { EnquiryTrack } from "./EnquiryTrack";
import "./confirmation.css";

export type Preview = {
  recipients: { creator: Creator; service: Service }[];
  town: string;
  timing: string;
};

export function Confirmation({ preview, onClose }: { preview?: Preview; onClose?: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
    heading.current?.closest("dialog")?.scrollTo(0, 0);
  }, []);

  return (
    <section className="confirmation">
      {preview && <EnquiryTrack at={2} />}
      <div className="confirmation-mark"><CheckIcon width={26} height={26} /></div>
      <h1 ref={heading} tabIndex={-1}>{preview ? "Enquiry" : "Preview"} <em>{preview ? "reviewed." : "unavailable."}</em></h1>
      {preview ? (
        <>
          <p>Preview only. Nothing was sent and no reference was issued.</p>
          <div className="confirmation-ticket">
            <header>
              <h2>{preview.town}</h2>
              <p>{preview.timing}</p>
            </header>
            <ul>
              {preview.recipients.map(({ creator, service }) => (
                <li key={creator.slug}>
                  <Image src={service.photo.src} alt={describe(creator, service.photo)} width={64} height={76}
                    unoptimized style={{ objectPosition: service.photo.position }} />
                  <div>
                    <h3>{creator.name}{isSample(creator) && " · Sample"}</h3>
                    <p>{service.name}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="confirmation-next">
              <h2>What happens next?</h2>
              <p>When enquiries open, you’ll verify your mobile number before sending. Your receipt will include a reference and a private tracking link. Saving it to an account will be optional.</p>
            </div>
          </div>
        </>
      ) : <p>Start a new enquiry from a creator profile or your saved list.</p>}
      {onClose ? (
        <button className="enquiry-primary" type="button" onClick={onClose}>Back to results <ArrowRightIcon width={18} height={18} /></button>
      ) : (
        <div className="confirmation-actions">
          <Link className="enquiry-primary" href={routes.creators}>Browse creators <ArrowRightIcon width={18} height={18} /></Link>
          <Link href={routes.shortlist}>Saved creators</Link>
        </div>
      )}
    </section>
  );
}
