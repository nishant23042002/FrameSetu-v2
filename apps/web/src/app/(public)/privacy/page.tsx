import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "../../../features/header/Header";
import { Footer } from "../../../features/footer/Footer";
import { SearchProvider } from "../../../features/header/SearchProvider";
import { routes } from "../../../features/header/content";
import { ArrowRightIcon } from "../../../features/header/icons";
import "../trust/guide.css";
import "../terms/terms.css";
import { BackLink } from "../../../features/back-link/BackLink";

export const metadata: Metadata = {
  title: "Privacy policy | FrameSetu",
  description: "How FrameSetu handles enquiries, device preferences, consent and requests for personal information.",
};

const sections = [
  {
    id: "data",
    title: "Information you share",
    text: "You can browse without signing in. When enquiries open, only the creators you choose will receive your name, verified mobile number and project details. Sharing a budget is optional. Staff access is limited to the work assigned to them.",
  },
  {
    id: "choices",
    title: "Your choices",
    text: "You can stop sharing contact details with an individual creator, withdraw a review or turn off reminders. Follow-ups on days 2, 7 and 15 require your permission. You can opt into a local coverage alert separately.",
  },
  {
    id: "storage",
    title: "Cookies and device storage",
    text: "This preview uses browser storage for saved creators, your recent searches, your theme, colour palette and typeface. Saved creators stay on this device until you remove them or clear browser data. Adding them to an account will require a separate step.",
    more: "When sign-in becomes available, session cookies will keep you signed in and protect private pages.",
  },
  {
    id: "retention",
    title: "Retention",
    text: "The proposed retention period for support records is 90 days after the case closes or the event takes place, whichever is later. A coverage alert ends when delivered, withdrawn or after 90 days. Records needed for a legal hold or financial obligations may be kept separately.",
  },
  {
    id: "rights",
    title: "Access, correction and deletion",
    text: "You can request a copy of your information, ask for a correction or request deletion. FrameSetu must verify your identity before releasing information or changing records. A request starts a private review. Account deletion takes time.",
  },
];

export default function PrivacyPage() {
  return (
    <>
      <SearchProvider>
        <Header />
        <main className="trust-guide terms-page">
          <BackLink href={routes.home}>Home</BackLink>
          <header className="guide-opening">
            <h1>Privacy <em>policy</em></h1>
            <p>Draft for review. This guide explains what you share, what stays on your device and how to request changes.</p>
          </header>
          <div className="guide-body">
            <nav aria-label="Privacy sections">
              {sections.map(({ id, title }) => (
                <a key={id} href={`#${id}`}>{title}<ArrowRightIcon width={16} height={16} /></a>
              ))}
            </nav>
            <div className="guide-chapters">
              {sections.map(({ id, title, text, more }) => (
                <section key={id} id={id} aria-labelledby={`${id}-title`}>
                  <h2 id={`${id}-title`}>{title}</h2>
                  <p>{text}</p>
                  {more && <p>{more}</p>}
                  {id === "storage" && <Link href={routes.shortlist}>View saved creators <ArrowRightIcon width={16} height={16} /></Link>}
                </section>
              ))}
              <div className="guide-links">
                <Link href={`${routes.contact}?topic=privacy`}>Preview a privacy request <ArrowRightIcon width={18} height={18} /></Link>
                <Link href={routes.help}>Help &amp; support <ArrowRightIcon width={18} height={18} /></Link>
              </div>
            </div>
          </div>
        </main>
      </SearchProvider>
      <Footer />
    </>
  );
}
