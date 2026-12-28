import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "../../../features/header/Header";
import { Footer } from "../../../features/footer/Footer";
import { SearchProvider } from "../../../features/header/SearchProvider";
import { routes } from "../../../features/header/content";
import { ArrowRightIcon } from "../../../features/header/icons";
import "../trust/guide.css";
import "./terms.css";
import { BackLink } from "../../../features/back-link/BackLink";

export const metadata: Metadata = {
  title: "Terms of Use | FrameSetu",
  description: "Draft terms for customer bookings, creator listings, subscriptions, refunds and appeals.",
};

const sections = [
  {
    id: "customers",
    title: "For customers",
    text: "Browsing is free. A quote or a preferred offer does not reserve a date. Agree on bookings, payments, changes and cancellations directly with the creator. FrameSetu collects creator subscription fees separately.",
  },
  {
    id: "creators",
    title: "For creators",
    text: "Use one business profile across categories. Keep prices, service areas and availability current. Share only work you own or have permission to publish. Obtain separate permission for before-and-after pairs and guardian permission for images of children.",
  },
  {
    id: "subscription",
    title: "Trial and renewal",
    text: "Your free month starts when your approved profile first goes live. You renew manually at ₹999 per business per month plus applicable taxes. You’ll see the total and any permitted charges before paying. You can prepay one month ahead.",
  },
  {
    id: "refunds",
    title: "Expiry and refunds",
    text: "When your subscription expires, FrameSetu hides your listing and stops new enquiries. You retain access to previous leads. A prepaid month qualifies for a full refund before it starts. Once it starts, a change of mind alone does not qualify. FrameSetu reviews billing errors and service failures.",
  },
  {
    id: "complaints",
    title: "Reports and appeals",
    text: "You can report a concern about a profile, image or review. To appeal a decision that affects you, include its reference in your request. A different reviewer will consider your appeal.",
  },
];

export default function TermsPage() {
  return (
    <>
      <SearchProvider>
        <Header />
        <main className="trust-guide terms-page">
          <BackLink href={routes.home}>Home</BackLink>
          <header className="guide-opening">
            <h1>Terms of <em>Use</em></h1>
            <p>Draft for review. These terms cover bookings, creator subscriptions and how to raise a concern.</p>
          </header>
          <div className="guide-body">
            <nav aria-label="Terms sections">
              {sections.map(({ id, title }) => (
                <a key={id} href={`#${id}`}>{title}<ArrowRightIcon width={16} height={16} /></a>
              ))}
            </nav>
            <div className="guide-chapters">
              {sections.map(({ id, title, text }) => (
                <section key={id} id={id} aria-labelledby={`${id}-title`}>
                  <h2 id={`${id}-title`}>{title}</h2>
                  <p>{text}</p>
                </section>
              ))}
              <div className="guide-links">
                <Link href={routes.report}>Report a problem <ArrowRightIcon width={18} height={18} /></Link>
                <Link href={`${routes.contact}?topic=appeal`}>Ask for an appeal <ArrowRightIcon width={18} height={18} /></Link>
              </div>
            </div>
          </div>
        </main>
      </SearchProvider>
      <Footer />
    </>
  );
}
