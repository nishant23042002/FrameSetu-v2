import { MailIcon, PhoneIcon } from "../header/icons";

export function SupportChannels({ report = false }: { report?: boolean }) {
  return (
    <>
      <a href={"mailto:admin@velocityventuresgroup.in" + (report ? "?subject=FrameSetu%20report" : "")}>
        <MailIcon width={18} height={18} />admin@velocityventuresgroup.in
      </a>
      <a href="tel:+917743931331"><PhoneIcon width={18} height={18} />+91 77439 31331</a>
    </>
  );
}
