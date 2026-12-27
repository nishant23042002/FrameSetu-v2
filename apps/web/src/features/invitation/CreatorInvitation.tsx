import Image from "next/image";
import Link from "next/link";
import { copy, routes } from "../header/content";
import { ArrowRightIcon } from "../header/icons";
import { JoinGlow } from "../header/JoinGlow";
import { works } from "../inspiration/works";
import "./invitation.css";

const prints = works.filter(({ src }) =>
  [
    "/media/inspiration/jay-satve-golden-hour.webp",
    "/media/inspiration/jay-satve-bridal-portrait.webp",
    "/media/inspiration/bharat-thakre-evening-portrait.webp",
  ].includes(src),
);

export function CreatorInvitation() {
  return (
    <section id="join" aria-labelledby="join-title" className="creator-invitation">
      <div className="invite-copy">
        <h2 id="join-title">Your work deserves<br /> its own <em>frame.</em></h2>
        <p>Show your photography, films and makeup on one profile so customers can find you across Raigad.</p>
        <div className="invite-offer">
          <p>One free month, then <strong>₹999/month</strong></p>
          <p>Per business, plus applicable taxes</p>
        </div>
        <Link className="invite-action" href={routes.join} prefetch={false}>
          <JoinGlow />
          {copy.join}
          <span className="arr"><ArrowRightIcon /></span>
        </Link>
      </div>
      <figure className="invite-portfolio">
        <div className="invite-prints">
          {prints.map(({ src, alt, creator, width, height }) => (
            <Image key={src} src={src} alt={`${alt}, by ${creator}`} width={width} height={height} unoptimized />
          ))}
        </div>
        <figcaption>Photos by Jay Satve and Bharat Thakre</figcaption>
      </figure>
      <div className="invite-terms">
        <p><strong>Free registration</strong>Your free month starts when we first publish your approved profile.</p>
        <p><strong>Manual renewal</strong>You renew each month yourself. There are no automatic debits.</p>
        <p><strong>Enquiries and bookings</strong>A listing helps customers find you. It doesn’t guarantee enquiries or bookings.</p>
      </div>
    </section>
  );
}
