"use client";

import Link from "next/link";
import { useState } from "react";
import { showcase } from "../../../showcase";
import { routes } from "../../../features/header/content";
import { ArrowRightIcon, ChevronDownIcon, SearchIcon } from "../../../features/header/icons";

const topics = ["All questions", "Customers", "Creators"] as const;
const questions = [
  {
    topic: "Customers",
    title: "Can I use FrameSetu as a guest?",
    answer: "You can browse portfolios and save creators on this device without signing in. Once enquiries open, verify your mobile number to send one request to up to three creators. An account is optional.",
    link: { href: routes.creators, label: "Explore creators" },
  },
  {
    topic: "Customers",
    title: "How do I track my enquiry?",
    answer: "Use your enquiry reference and the mobile number you verified. If a reply is late, check the original request before sending another. Only enquiries you choose to link appear in your account.",
  },
  {
    topic: "Customers",
    title: "How do I stop sharing my contact details?",
    answer: "Open the enquiry and choose Stop sharing with them for the relevant creator. This ends their access to your contact details. They may still have copies. Any booking you made stays in place.",
  },
  {
    topic: "Customers",
    title: "What if my town is missing?",
    answer: "Choose Town not listed? in Locations to preview a request for local coverage. A coverage request helps plan new areas and doesn’t send an enquiry to a creator.",
    link: { href: "/#locations", label: "Explore locations" },
  },
  {
    topic: "Creators",
    title: "How do I join and what does it cost?",
    answer: "Registration is free. Prepare your business details, services, prices and work you have permission to share. Your free month starts when your approved profile first goes live. After that, renewal costs ₹999 per business per month plus applicable taxes.",
    link: { href: "/#join", label: "See creator pricing" },
  },
  {
    topic: "Creators",
    title: "How do I renew or request a refund?",
    answer: "Renew manually for one month at a time. You can pay one month ahead and request a full refund before that month starts. If a payment is pending, check the original order before trying again.",
  },
  {
    topic: "Account",
    title: "What if I lose access to my mobile number?",
    answer: "Use a passkey, trusted device or verified recovery email if available. Otherwise, recovery requires a support review. Never share a one-time code or private link.",
  },
];

const previewQuestions = [
  { topic: "Customers", title: "Can I book a creator?", answer: "This preview lets you explore portfolios, compare services and save creators on your device. Enquiries and bookings open later.", link: { href: routes.creators, label: "Explore creators" } },
  { topic: "Customers", title: "Are these prices and locations confirmed?", answer: "Prices and coverage are examples. Some portfolios use stock photography to illustrate the experience." },
  { topic: "Customers", title: "Where are my saved creators?", answer: "Your shortlist stays in this browser on this device. Clearing site data removes the saved list.", link: { href: routes.shortlist, label: "View shortlist" } },
  { topic: "Creators", title: "How can I join?", answer: "Applications open later. Read about the steps, free month and manual renewal while you prepare.", link: { href: routes.join, label: "Join as a Creator" } },
  { topic: "Creators", title: "How do I report a listing or image?", answer: "Send the page URL and a description to the FrameSetu team.", link: { href: routes.report, label: "Report a problem" } },
];

export function HelpQuestions() {
  const [topic, setTopic] = useState<(typeof topics)[number]>("All questions");
  const [query, setQuery] = useState("");
  const words = query.trim().toLowerCase().split(/\s+/);
  const results = (showcase ? previewQuestions : questions).filter(({ title, answer, topic: audience }) =>
    (topic === "All questions" || audience === topic || audience === "Account")
    && words.every((word) => `${title} ${answer}`.toLowerCase().includes(word)),
  );

  return (
    <section className="help-questions" aria-label="Help questions">
      <div className="help-tools">
        <label>
          <SearchIcon />
          <input type="search" aria-label="Search help" placeholder="Search questions" value={query}
            onChange={(event) => setQuery(event.target.value)} />
        </label>
        <div role="group" aria-label="Topics">
          {topics.map((name) => (
            <button key={name} type="button" aria-pressed={name === topic} onClick={() => setTopic(name)}>{name}</button>
          ))}
        </div>
        <p role="status">{results.length} {results.length === 1 ? "answer" : "answers"}</p>
      </div>
      <div className="help-results">
        {results.map(({ title, answer, link }) => (
          <details key={title} name="help-question">
            <summary>{title}<ChevronDownIcon /></summary>
            <div>
              <p>{answer}</p>
              {link && <Link href={link.href}>{link.label}<ArrowRightIcon width={16} height={16} /></Link>}
            </div>
          </details>
        ))}
        {!results.length && (
          <div>
            <p>Try a different search or browse all questions.</p>
            <button type="button" onClick={() => { setTopic("All questions"); setQuery(""); }}>Clear filters</button>
          </div>
        )}
      </div>
    </section>
  );
}
