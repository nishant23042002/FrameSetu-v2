import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { pilot } from "../../showcase";
import { useCustomer } from "../customer/CustomerAccess";
import { useBotCheck } from "../otp/useBotCheck";
import { pilotRequest } from "./pilotRequest";
import { routes } from "../header/content";
import { ArrowRightIcon, CheckIcon } from "../header/icons";
import { describe, isSample, type Creator, type Service } from "../creators/creators";
import { EnquiryTrack } from "./EnquiryTrack";
import "./confirmation.css";

export type Preview = {
  recipients: { creator: Creator; service: Service }[];
  town: string;
  pin?: string;
  timing: string;
};

function SaveSelection({ preview, onClose }: { preview: Preview; onClose?: () => void }) {
  const bot = useBotCheck("enquiry");
  const customer = useCustomer();
  const id = useRef<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      id.current ??= crypto.randomUUID();
      const { scope } = await pilotRequest({ action: "list" });
      const recipients = preview.recipients.map(({ creator, service }) => ({ profile: creator.slug, service: service.name }));
      await pilotRequest({ action: "save", id: id.current, recipients }, scope, bot.take());
      setSaved(true);
    } catch {
      setError("Couldn’t save this test enquiry. Check your session and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="confirmation-actions">
      {!saved && customer.signedIn && bot.widget}
      {saved ? <>
        <p role="status">Saved to My Enquiries. No message was sent.</p>
        <Link href={routes.enquiries} className="enquiry-primary" onClick={onClose}>View My Enquiries</Link>
      </> : customer.signedIn ?
        <button className="enquiry-primary" disabled={busy || !bot.ready} onClick={() => void save()}>{busy ? "Saving…" : "Save test enquiry"}</button> :
        <button className="enquiry-primary" onClick={() => customer.open()}>Sign in to save</button>}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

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
          <p>{pilot ? "Test enquiry. No creator has been contacted." : "Preview only. Nothing was sent and no reference was issued."}</p>
          <div className="confirmation-ticket">
            <header>
              <h2>{preview.town}</h2>
              {preview.pin && <p>PIN code {preview.pin}</p>}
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
              <p>{pilot ? "Save the selected creators and services to your test account. Event details, notes and contact information stay out of the saved record." :
                "When enquiries open, you’ll verify your mobile number before sending. Your receipt will include a reference and a private tracking link. Saving it to an account will be optional."}</p>
            </div>
          </div>
        </>
      ) : <p>Start a new enquiry from a creator profile or your saved list.</p>}
      {pilot && preview && <SaveSelection preview={preview} onClose={onClose} />}
      {onClose ? (
        <button className={pilot ? "enquiry-secondary" : "enquiry-primary"} type="button" onClick={onClose}>Back to results <ArrowRightIcon width={18} height={18} /></button>
      ) : (
        <div className="confirmation-actions">
          <Link className={pilot ? "enquiry-secondary" : "enquiry-primary"} href={routes.creators}>Browse creators <ArrowRightIcon width={18} height={18} /></Link>
          <Link href={routes.shortlist}>Saved creators</Link>
        </div>
      )}
    </section>
  );
}
