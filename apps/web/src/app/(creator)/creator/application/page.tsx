import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "../../../../features/footer/Footer";
import { Header } from "../../../../features/header/Header";
import { SearchProvider } from "../../../../features/header/SearchProvider";
import { routes } from "../../../../features/header/content";
import { ArrowRightIcon, ChevronDownIcon, PinIcon } from "../../../../features/header/icons";
import { CreatorEntry, CreatorShowcase } from "./CreatorShowcase";
import { JoinPrice } from "./JoinPrice";
import { Readiness } from "./Readiness";
import { LinkBusy } from "../../../../features/press/LinkBusy";
import "./join.css";

export const metadata: Metadata = {
  title: "Join as a Creator | FrameSetu",
  description: "Explore creator eligibility, services and pricing. Registration is free, with one free month from first publication.",
};

const questions = [
  ["When does my free month start?", "Your first publication starts one free calendar month. Registration, submission and approval leave the full month available. Each business gets one trial, even if you add services or pause your listing."],
  ["What will I pay at renewal?", "The monthly price is ₹999 per business, plus applicable taxes. You’ll see the tax, any permitted fees and the full total before choosing to pay. You renew manually each month."],
  ["What if I skip a renewal?", "Your profile and portfolio become private and new enquiries stop. You can still edit your work, manage existing enquiries and bookings, and renew in Creator Studio."],
  ["How do customers book?", "Customers can explore your work, contact you and ask for a quote. You agree on the booking and payment directly with them. A listing doesn’t guarantee enquiries or bookings."],
] as const;

export default function JoinPage() {
  return (
    <>
      <SearchProvider>
        <Header />
        <main className="join-page">
          <div className="join-hero">
            <div className="join-copy">
              <p className="join-location"><PinIcon /> Mumbai, Raigad &amp; beyond</p>
              <h1>Join as a <em>Creator</em></h1>
              <p className="join-lead">Showcase your photography, films, makeup or artwork on one profile. Share prices and receive enquiries from the places you cover.</p>
              <CreatorEntry />
            </div>
            <CreatorShowcase />
          </div>
          <JoinPrice />
          <Readiness />
          <section className="join-questions" aria-labelledby="pricing-title">
            <div>
              <h2 id="pricing-title">Pricing &amp; <em>renewal</em></h2>
              <Link href={routes.help}>Help &amp; support <ArrowRightIcon /></Link>
            </div>
            <div>
              {questions.map(([question, answer]) => (
                <details key={question} name="join-pricing">
                  <summary>{question} <span aria-hidden="true"><ChevronDownIcon /></span></summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </section>
          <section className="join-close" aria-labelledby="close-title">
            <div>
              <h2 id="close-title">See how a profile <em>looks</em></h2>
              <p>Browse creator profiles to see how work, services and prices appear to customers.</p>
            </div>
            <Link className="join-primary" data-press href={routes.creators}>Explore creator profiles <span className="join-arrow" aria-hidden="true"><LinkBusy><ArrowRightIcon /></LinkBusy></span></Link>
          </section>
        </main>
      </SearchProvider>
      <Footer />
    </>
  );
}
