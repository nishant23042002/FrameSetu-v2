import type { Metadata } from "next";
import { NotOpenYet } from "../../../../features/entry/NotOpenYet";
import { routes } from "../../../../features/header/content";

export const metadata: Metadata = {
  title: "Join as a Creator | FrameSetu",
  description: "What it costs to list your photography, films or makeup on FrameSetu, and how to prepare.",
};

export default function JoinPage() {
  return (
    <NotOpenYet
      title={<>Join as a <em>Creator</em></>}
      lead="Applications aren’t open yet. Show your photography, films and makeup on one profile so customers can find you across Raigad."
      actions={[
        { label: "Explore creator profiles", href: routes.creators },
        { label: "Common questions", href: routes.help },
      ]}
    >
      <h2>How to prepare</h2>
      <ol>
        <li>Gather your business details and list the towns you serve.</li>
        <li>Choose work you can share publicly and add price estimates for each service.</li>
        <li>When applications open, submit your profile for review.</li>
      </ol>
      <dl>
        <div>
          <dt>One free month, then ₹999/month</dt>
          <dd>Per business, plus applicable taxes. Registration is free, and your free month starts when we first publish your approved profile.</dd>
        </div>
        <div>
          <dt>Manual renewal</dt>
          <dd>You renew each month yourself. There are no automatic debits.</dd>
        </div>
        <div>
          <dt>Enquiries and bookings</dt>
          <dd>A listing helps customers find you. It doesn’t guarantee enquiries or bookings.</dd>
        </div>
      </dl>
    </NotOpenYet>
  );
}
