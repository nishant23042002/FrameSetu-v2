import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "../../../features/header/Header";
import { Footer } from "../../../features/footer/Footer";
import { SearchProvider } from "../../../features/header/SearchProvider";
import { routes } from "../../../features/header/content";
import { ArrowRightIcon, ShieldCheckIcon } from "../../../features/header/icons";
import { ReportForm } from "./ReportForm";
import { showcase } from "../../../showcase";
import { SupportChannels } from "../../../features/footer/SupportChannels";
import "../contact/contact.css";
import "./report.css";
import { BackLink } from "../../../features/back-link/BackLink";

export const metadata: Metadata = {
  title: "Report a problem | FrameSetu",
  description: "Identify a profile, photograph or review and describe your concern.",
};

export default function ReportPage() {
  return (
    <>
      <SearchProvider>
        <Header />
        <main className="contact-page">
          <BackLink href={routes.help}>Help &amp; support</BackLink>
          <div className="contact-intro">
            <h1>Report a <em>problem</em></h1>
            <p>Anyone can report a profile, photo, film or review. If you appear in an image without permission, identify the exact image and ask for removal.</p>
            <Link href={routes.contact}>Contact support <ArrowRightIcon width={18} height={18} /></Link>
            <aside>
              <ShieldCheckIcon />
              <p>Keep private links, sign-in codes and other people’s contact details out of your report.</p>
            </aside>
          </div>
          {showcase ? <section className="contact-form contact-channels">
            <h2>Report to FrameSetu</h2>
            <p>Include the page link and a short description of the problem. For an image, mention the creator and collection.</p>
            <SupportChannels report />
          </section> : <ReportForm />}
        </main>
      </SearchProvider>
      <Footer />
    </>
  );
}
