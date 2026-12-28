import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "../../../features/footer/Footer";
import { Header } from "../../../features/header/Header";
import { SearchProvider } from "../../../features/header/SearchProvider";
import { routes } from "../../../features/header/content";
import { ArrowRightIcon, ShieldCheckIcon } from "../../../features/header/icons";
import { SupportForm } from "./SupportForm";
import { showcase } from "../../../showcase";
import { SupportChannels } from "../../../features/footer/SupportChannels";
import "./contact.css";
import { BackLink } from "../../../features/back-link/BackLink";

export const metadata: Metadata = {
  title: "Contact support | FrameSetu",
  description: "Prepare a support request about an enquiry, creator application, payment or account.",
};

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const { topic } = await searchParams;
  const initialTopic = topic === "recovery" ? "Account recovery" : topic === "privacy" ? "Privacy request" : topic === "appeal" ? "Appeal a decision" : "";
  return (
    <>
      <SearchProvider>
        <Header />
        <main className="contact-page">
          <BackLink href={routes.help}>Help &amp; support</BackLink>
          <div className="contact-intro">
            <h1>Contact <em>support</em></h1>
            <p>{showcase ? "Ask the FrameSetu team about the preview, creator listings or joining the platform." : "You can ask for help without an account. Tell us what happened and include a reference if you have one."}</p>
            <Link href={routes.help}>Browse help questions <ArrowRightIcon width={18} height={18} /></Link>
            <aside>
              <ShieldCheckIcon />
              <p>Keep passwords, sign-in codes, private links and payment details out of your message.</p>
            </aside>
          </div>
          {showcase ? <section className="contact-form contact-channels">
            <h2>Reach FrameSetu</h2>
            <SupportChannels />
          </section> : <SupportForm initialTopic={initialTopic} />}
        </main>
      </SearchProvider>
      <Footer />
    </>
  );
}
