import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Footer } from "../../../features/footer/Footer";
import { Header } from "../../../features/header/Header";
import { SearchProvider } from "../../../features/header/SearchProvider";
import { routes } from "../../../features/header/content";
import { ArrowRightIcon, ArrowUpRightIcon, VerifiedIcon } from "../../../features/header/icons";
import "./guide.css";

export const metadata: Metadata = {
  title: "Trust and verification | FrameSetu",
  description: "Learn what a Verified badge means, who can leave a review and what to agree with a creator before paying.",
  alternates: { canonical: routes.trust },
};

const chapters = [
  { id: "verification", label: "Verification" },
  { id: "reviews", label: "Reviews" },
  { id: "booking", label: "Before you pay" },
  { id: "reporting", label: "Reporting" },
];

const bookingChecks = [
  "Confirm the date, venue and who will be there.",
  "Agree on the work, delivery date and any extras.",
  "Check the total price, travel costs and advance.",
  "Get the cancellation and refund terms in writing.",
];

export default function TrustPage() {
  return (
    <>
      <SearchProvider>
        <Header />
        <main className="trust-guide">
          <header className="guide-opening">
            <div>
              <h1>Trust &amp; <em>verification</em></h1>
              <p>What FrameSetu checks, what a Verified badge means and what to agree with your creator before you book.</p>
            </div>
            <figure>
              <Image src="/media/menu/trust-15598211.webp" width={640} height={427} unoptimized
                loading="eager" alt="A photographer and a model reviewing a photograph together on a camera" />
              <figcaption>
                <a href="https://www.pexels.com/photo/young-indian-photographer-holding-a-professional-dslr-camera-and-showing-the-pictures-to-the-model-he-took-during-the-photoshoot-15598211/"
                  target="_blank" rel="noopener noreferrer">
                  Photo by Sanket Mishra <ArrowUpRightIcon width={15} height={15} />
                </a>
              </figcaption>
            </figure>
          </header>
          <div className="guide-body">
            <nav aria-label="Trust guide">
              {chapters.map(({ id, label }) => (
                <a key={id} href={`#${id}`}>{label}<ArrowRightIcon width={16} height={16} /></a>
              ))}
            </nav>
            <div className="guide-chapters">
              <section id="verification" aria-labelledby="verification-title">
                <h2 id="verification-title">What we check</h2>
                <p>A reviewer checks the business identity and contact details, looks at evidence of the creator’s work and confirms they have permission to show it.</p>
                <p>A founder’s profile needs two independent approvals. The founder takes no part in either decision.</p>
                <div className="guide-badge">
                  <VerifiedIcon width={26} height={26} />
                  <div>
                    <h3>What a Verified badge means</h3>
                    <p>The creator passed those checks. The badge doesn’t guarantee quality, availability or a booking. Sample profiles are unverified.</p>
                  </div>
                </div>
              </section>
              <section id="reviews" aria-labelledby="reviews-title">
                <h2 id="reviews-title">Who can leave a review?</h2>
                <p>Customers must confirm the booking and that the work is complete. FrameSetu moderates each review before publication and allows one review per booking. A withdrawn review stops counting towards the rating.</p>
              </section>
              <section id="booking" aria-labelledby="booking-title">
                <h2 id="booking-title">Before you pay</h2>
                <p>Prices on profiles are estimates. Agree on a final quote and pay the creator directly. Keep a written copy of what you agreed.</p>
                <fieldset>
                  <legend>Questions to settle with your creator</legend>
                  {bookingChecks.map((item) => (
                    <label key={item}><input type="checkbox" />{item}</label>
                  ))}
                </fieldset>
                <p>Calls and WhatsApp conversations happen outside FrameSetu. Never share a sign-in code. Tracked enquiries are still in preview.</p>
              </section>
              <section id="reporting" aria-labelledby="reporting-title">
                <h2 id="reporting-title">When something looks wrong</h2>
                <p>Identify the profile, photo or review you’re concerned about. If a photo shows you without permission, include its location and ask for removal. Guests can report concerns without an account.</p>
                <Link href={routes.report}>Preview a report <ArrowRightIcon width={16} height={16} /></Link>
              </section>
              <div className="guide-links">
                <Link href={routes.creators}>Explore creators <ArrowRightIcon width={18} height={18} /></Link>
                <Link href="/#trust">Before you enquire <ArrowUpRightIcon width={16} height={16} /></Link>
              </div>
            </div>
          </div>
        </main>
      </SearchProvider>
      <Footer />
    </>
  );
}
