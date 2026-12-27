"use client";

import Link from "next/link";
import { useId, useRef, useState, type ReactNode } from "react";
import { copy, DISCOVER_IDS, links, routes } from "../header/content";
import { ArrowUpRightIcon } from "../header/icons";

const groups = [
  // Open from the start on phones: browsing is what a visitor at the end of the page most likely wants next.
  { title: "Explore", defaultOpen: true, items: [
    ...links.filter(({ id }) => DISCOVER_IDS.includes(id) && id !== "categories"),
    { label: "All creators", href: routes.creators },
  ] },
  {
    title: "For customers",
    items: [
      { label: "Saved creators", href: "/account/saved" },
      { label: "Track enquiry", href: "/track" },
      { label: "My enquiries", href: "/account/enquiries" },
      { label: copy.signIn, href: routes.signIn },
    ],
  },
  {
    title: "FrameSetu",
    items: [
      ...links.filter(({ id }) => !DISCOVER_IDS.includes(id)).reverse(),
      { label: copy.join, href: routes.join },
      { label: "Creator sign-in", href: "/creator/sign-in" },
    ],
  },
];

const availableSections = new Set(["/#feed", "/#styles", "/#locations", "/#trust", routes.creators, routes.story]);
const support = ["Help & support", "Report a problem", "Privacy policy", "Terms of use"];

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
  const dialog = useRef<HTMLDialogElement>(null);
  const [destination, setDestination] = useState("");

  function openPreview(label: string) {
    setDestination(label);
    dialog.current?.showModal();
  }

  return (
    <>
      <nav aria-label="Footer" className="footer-nav">
        {groups.map(({ title, items, defaultOpen }) => (
          <FooterGroup key={title} title={title} defaultOpen={defaultOpen}>
            <ul>
              {items.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    prefetch={false}
                    aria-haspopup={availableSections.has(href) ? undefined : "dialog"}
                    onNavigate={(event) => {
                      if (availableSections.has(href)) return;
                      event.preventDefault();
                      openPreview(label);
                    }}
                  >
                    <span>{label}</span>
                    <ArrowUpRightIcon width={16} height={16} />
                  </Link>
                </li>
              ))}
            </ul>
          </FooterGroup>
        ))}
      </nav>
      <div className="footer-base">
        <small>© {year} FrameSetu</small>
        <div className="footer-support">
          <FooterGroup title="Support and policies">
            <div className="footer-support-links" role="group" aria-label="Support and policies">
              {support.map((label) => (
                <button key={label} type="button" aria-haspopup="dialog" onClick={() => openPreview(label)}>
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </FooterGroup>
        </div>
      </div>
      <dialog ref={dialog} className="footer-dialog" aria-labelledby="footer-destination" aria-describedby="footer-status">
        <h2 id="footer-destination">{destination}</h2>
        <p id="footer-status">This destination is unavailable in the local preview.</p>
        <form method="dialog"><button>Close</button></form>
      </dialog>
    </>
  );
}
