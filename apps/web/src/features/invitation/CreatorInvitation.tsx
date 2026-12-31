"use client";

import Image from "next/image";
import Link from "next/link";
import { useCreatorSession } from "../creators/CreatorSession";
import { ArrowRightIcon } from "../header/icons";
import { JoinGlow } from "../header/JoinGlow";
import { works } from "../inspiration/works";
import { LinkBusy } from "../press/LinkBusy";
import "./invitation.css";

const prints = works.filter(({ src }) =>
  [
    "/media/inspiration/jay-satve-golden-hour.webp",
    "/media/inspiration/jay-satve-bridal-portrait.webp",
    "/media/inspiration/bharat-thakre-evening-portrait.webp",
  ].includes(src),
);

export function CreatorInvitation() {
  const { signedIn, href, label } = useCreatorSession();
  return (
    <section id="join" aria-labelledby="join-title" className="creator-invitation">
      <div className="invite-copy">
        <h2 id="join-title">{signedIn ? <>Your creator <em>account.</em></> : <>Your work deserves<br /> its own <em>frame.</em></>}</h2>
        <p>{signedIn ? "Continue your private application. Creator Studio opens after approval." : "Show your photography, films, makeup or artwork on one profile so customers can find you, wherever you are."}</p>
        {!signedIn && <div className="invite-offer">
          <p>One free month, then <strong>₹999/month</strong></p>
          <p>Per business, plus applicable taxes</p>
        </div>}
        <Link className="invite-action" data-press href={href} prefetch={false}>
          {!signedIn && <JoinGlow />}
          {label}
          <span className="arr"><LinkBusy><ArrowRightIcon /></LinkBusy></span>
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
      {!signedIn && <div className="invite-terms">
        <p><strong>Free registration</strong>Your free month starts when we first publish your approved profile.</p>
        <p><strong>Manual renewal</strong>You renew each month yourself. There are no automatic debits.</p>
        <p><strong>Enquiries and bookings</strong>A listing helps customers find you. It doesn’t guarantee enquiries or bookings.</p>
      </div>}
    </section>
  );
}
