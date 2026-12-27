import Image from "next/image";
import Link from "next/link";
import { routes } from "../header/content";
import { ArrowUpRightIcon, CheckCircleIcon, ShieldCheckIcon, UserIcon } from "../header/icons";
import "./trust.css";

const topics = [
  {
    title: "No account needed",
    Icon: UserIcon,
    text: "You can contact creators directly if they share a number. When enquiries open, verify your mobile number to send one tracked request to up to three creators.",
  },
  {
    title: "Prices are estimates",
    Icon: PriceIcon,
    text: "Check whether the price covers one event, a day or a single look. Ask for a private quote for your date and confirm what’s included, especially travel costs.",
  },
  {
    title: "What Verified means",
    Icon: ShieldCheckIcon,
    text: "A Verified badge means FrameSetu checked the business identity, contact details and evidence of work. It doesn’t guarantee quality, availability or a booking. Sample profiles are unverified.",
    more: "Reviewers check who owns the work and whether the creator has permission to show it. A founder’s profile needs two independent approvals, with the founder excluded from both decisions.",
  },
  {
    title: "Reviews follow real work",
    Icon: CheckCircleIcon,
    text: "Customers must confirm the booking and completion of the work before leaving a review. FrameSetu moderates each review before publication and allows one per booking.",
  },
] as const;

function PriceIcon({ width, height }: { width: number; height: number }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 5h14M5 9h14M9 5a4 4 0 0 1 0 8H6l9 7" />
    </svg>
  );
}

export function BeforeYouEnquire() {
  return (
    <section id="trust" className="trust" aria-labelledby="trust-title">
      <div className="trust-intro">
        <h2 id="trust-title">Before you <em>enquire</em></h2>
        <figure className="trust-photo">
          <Image
            src="/media/trust/camera-review.webp"
            alt="A photographer checking a couple’s portrait on the camera screen"
            fill
            unoptimized
          />
          <figcaption>
            <a
              href="https://www.pexels.com/photo/photographer-reviewing-couple-s-portrait-on-camera-32054998/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Photo by Caio Mantovani <ArrowUpRightIcon width={15} height={15} />
            </a>
          </figcaption>
        </figure>
      </div>
      <div className="trust-topics">
        {topics.map(({ title, Icon, text, ...topic }, index) => (
          <details key={title} name="trust-topic" className="trust-topic" open={index === 0}>
            <summary>
              <Icon width={22} height={22} />
              {title}
              <span className="trust-toggle" aria-hidden="true" />
            </summary>
            <div className="trust-answer">
              <p>{text}</p>
              {"more" in topic && (
                <details className="trust-verification">
                  <summary>How verification works</summary>
                  <p>{topic.more}</p>
                  <Link href={routes.trust} className="trust-guide-link">
                    Read the trust guide <ArrowUpRightIcon width={16} height={16} />
                  </Link>
                </details>
              )}
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
