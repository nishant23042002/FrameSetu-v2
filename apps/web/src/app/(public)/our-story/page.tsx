import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Header } from "../../../features/header/Header";
import { SearchProvider } from "../../../features/header/SearchProvider";
import { Wordmark } from "../../../features/header/Wordmark";
import { routes } from "../../../features/header/content";
import { ArrowRightIcon } from "../../../features/header/icons";
import { Footer } from "../../../features/footer/Footer";
import { VisionGallery } from "./VisionGallery";
import "./story.css";

export const metadata: Metadata = {
  title: "Our Story | FrameSetu",
  description: "How three friends began building FrameSetu to connect customers with creative professionals across Raigad.",
  alternates: { canonical: routes.story },
};

const founders = [
  {
    id: "bharat-thakre",
    name: "Bharat Thakre",
    role: "Co-Founder",
    focus: "Photography & Creator Partnerships",
    bio: "Driving photographer relationships, creator onboarding and photography industry partnerships.",
    portrait: "/media/story/bharat-thakre.webp",
    alt: "Bharat Thakre holding a camera",
    instagram: "bharat_thakre_",
  },
  {
    id: "vijay-more",
    name: "Vijay More",
    role: "Founder & CEO",
    bio: "Leading the vision, business strategy, brand development and overall growth of FRAMESETU.",
    portrait: "/media/story/vijay-more.webp",
    alt: "Black and white portrait of Vijay More",
    instagram: "i_viijaymore",
  },
  {
    id: "nishant-sapkal",
    name: "Nishant Sapkal",
    role: "CTO",
    bio: "Leading technology, platform development and digital innovation at FRAMESETU.",
    instagram: "nishant.sapkal",
  },
];

export default function OurStory() {
  return (
    <>
      <SearchProvider>
        <Header />
        <main className="story">
          <section className="story-opening" aria-labelledby="story-title">
            <div className="story-intro">
              <h1 id="story-title">Our <em>Story</em></h1>
              <p className="story-lead">
                FRAMESETU started with a simple thought — finding the right creative professional should not be difficult.
              </p>
            </div>
            <section className="story-founders" aria-labelledby="founders-title">
              <h2 id="founders-title" className="sr-only">The Founders</h2>
              {founders.map(({ id, name, role, focus, bio, portrait, alt, instagram }) => (
                <article key={id} id={id} aria-labelledby={`${id}-name`} tabIndex={-1}>
                  {portrait && (
                    <div className="founder-portrait">
                      <Image src={portrait} alt={alt} width={880} height={1323} unoptimized loading="eager" />
                    </div>
                  )}
                  <div>
                    <h3 id={`${id}-name`}>{name}</h3>
                    <div className="founder-role">
                      <strong>{role}</strong>
                      {focus && <span>{focus}</span>}
                    </div>
                    <p>{bio}</p>
                    <a className="founder-instagram" href={`https://www.instagram.com/${instagram}/`} target="_blank" rel="noopener noreferrer"
                      aria-label={`@${instagram}, ${name} on Instagram (opens in a new tab)`}>
                      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                        <rect x="3" y="3" width="18" height="18" rx="5.5" />
                        <circle cx="12" cy="12" r="4.2" />
                        <circle cx="17.1" cy="6.9" r="1.2" fill="currentColor" stroke="none" />
                      </svg>
                      @{instagram}
                    </a>
                  </div>
                </article>
              ))}
            </section>
            <div className="story-context">
              <p>
                We noticed that talented photographers, videographers, makeup artists, beauty professionals and other creative service providers often struggle to reach the right customers. At the same time, customers find it difficult to discover the right professionals for their needs.
              </p>
              <p className="story-thought">We wanted to make this easier.</p>
            </div>
          </section>

          <section className="story-origin" aria-label="How FrameSetu began">
            <p className="story-origin-line">
              That’s how FRAMESETU began - an idea among <em>three friends</em> who wanted to bring customers and creative professionals together on one platform.
            </p>
            <div>
              <p>
                We are building FRAMESETU as a place where people can discover professionals across different creative services, whether it’s photography, videography, cinematography, drone shoots, makeup, beauty services or filmmaking.
              </p>
              <p>
                For us, it’s not just about listing services. It’s about making it easier for customers to find the right people and giving talented professionals more opportunities to showcase their work and connect with potential customers.
              </p>
              <p>What started as a simple idea is now becoming something we genuinely want to build and grow.</p>
              <p className="story-thought">And this is just the beginning.</p>
            </div>
          </section>

          <section className="story-vision" aria-labelledby="vision-title">
            <div className="vision-intro">
              <div>
                <h2 id="vision-title">Our <em>Vision</em></h2>
                <p className="vision-line">More Than Just a Platform.</p>
              </div>
              <div>
                <p>Our vision is to build a platform that brings different creative services together and makes discovering the right professionals easier for everyone.</p>
                <p>We want to create more visibility for talented professionals, more choices for customers and meaningful connections that lead to new opportunities.</p>
              </div>
            </div>
            <VisionGallery />
          </section>

          <div className="story-signature">
            <Wordmark label="FRAMESETU" className="story-wordmark" />
            <p>Every Moment Deserves Its <em>Frame.</em></p>
            <Link href={routes.creators}>Discover creators <ArrowRightIcon width={18} height={18} /></Link>
          </div>
        </main>
      </SearchProvider>
      <Footer />
    </>
  );
}
