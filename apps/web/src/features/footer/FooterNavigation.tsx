"use client";

import Link from "next/link";
import { useId, useState, type ReactNode } from "react";
import { SignInButton } from "../customer/CustomerAccess";
import { useCreatorSession } from "../creators/CreatorSession";
import { copy, DISCOVER_IDS, links, routes } from "../header/content";
import { ArrowUpRightIcon } from "../header/icons";
import { showcase } from "../../showcase";

const groups = [
  // Open from the start on phones: browsing is what a visitor at the end of the page most likely wants next.
  { title: "Explore", defaultOpen: true, items: [
    ...links.filter(({ id }) => DISCOVER_IDS.includes(id) && id !== "categories"),
    { label: "All creators", href: routes.creators },
  ] },
  {
    title: "For customers",
    items: [
      { label: "Saved creators", href: routes.shortlist },
      ...(showcase ? [{ label: "Compare creators", href: routes.compare }, { label: "Help & support", href: routes.help }] : [
        { label: "Track enquiry", href: routes.track },
        { label: "My enquiries", href: null },
      ]),
      { label: copy.signIn, href: null },
    ],
  },
  {
    title: "FrameSetu",
    items: [
      ...links.filter(({ id }) => !DISCOVER_IDS.includes(id)).reverse(),
    ],
  },
];

function FooterGroup({ title, defaultOpen = false, children }: { title: string; defaultOpen?: boolean; children: ReactNode }) {
  const id = useId();
  const [expanded, setExpanded] = useState(defaultOpen);
  return (
    <div className="footer-group">
      <h2>
        <span>{title}</span>
        <button type="button" aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(!expanded)}>
          {title}
          <span className="footer-plus" aria-hidden="true" />
        </button>
      </h2>
      <div id={id} className="footer-panel" data-open={expanded}>
        <div>{children}</div>
      </div>
    </div>
  );
}

export function FooterNavigation({ year }: { year: number }) {
  const creator = useCreatorSession();
  return (
    <>
      <nav aria-label="Footer" className="footer-nav">
        {groups.map(({ title, items, defaultOpen }) => (
          <FooterGroup key={title} title={title} defaultOpen={defaultOpen}>
            <ul>
              {items.map(({ href, label }) => (
                <li key={label}>
                  {href ? <Link href={href} prefetch={false}>
                    <span>{label}</span>
                    <ArrowUpRightIcon width={16} height={16} />
                  </Link> : <SignInButton enquiries={label === "My enquiries"} />}
                </li>
              ))}
              {title === "FrameSetu" && <>
                <li><Link href={creator.href} prefetch={false}>
                  <span>{creator.label}</span><ArrowUpRightIcon width={16} height={16} />
                </Link></li>
                {!creator.signedIn && <li><Link href={routes.creatorSignIn} prefetch={false}>
                  <span>Creator sign-in</span><ArrowUpRightIcon width={16} height={16} />
                </Link></li>}
              </>}
            </ul>
          </FooterGroup>
        ))}
      </nav>
      <div className="footer-base">
        <div className="footer-legal">
          <small>© {year} FrameSetu</small>
          <a className="footer-credit" href="https://www.instagram.com/nishant.sapkal/" target="_blank" rel="noopener noreferrer"
            aria-label="Built by Nishant Sapkal, Instagram (opens in a new tab)">
            Built by Nishant Sapkal
          </a>
        </div>
        <div className="footer-support">
          <FooterGroup title="Support and policies">
            <div className="footer-support-links" role="group" aria-label="Support and policies">
              <Link href={routes.help}><span>Help &amp; support</span></Link>
              <Link href={routes.report}><span>Report a problem</span></Link>
              <Link href={routes.privacy}><span>Privacy policy</span></Link>
              <Link href={routes.terms}><span>Terms of Use</span></Link>
            </div>
          </FooterGroup>
        </div>
      </div>
    </>
  );
}
