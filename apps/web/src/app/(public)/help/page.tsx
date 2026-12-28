import type { Metadata } from "next";
import Link from "next/link";
import { routes } from "../../../features/header/content";
import { ArrowRightIcon } from "../../../features/header/icons";
import { Header } from "../../../features/header/Header";
import { SearchProvider } from "../../../features/header/SearchProvider";
import { Footer } from "../../../features/footer/Footer";
import { HelpQuestions } from "./HelpQuestions";
import "./help.css";
import { BackLink } from "../../../features/back-link/BackLink";

export const metadata: Metadata = {
  title: "Help & support | FrameSetu",
  description: "Find answers about guest enquiries, privacy, creator registration and billing.",
};

export default function HelpPage() {
  return (
    <>
      <SearchProvider>
        <Header />
        <main className="help-page">
          <BackLink href={routes.home}>Home</BackLink>
          <h1>Help &amp; <em>support</em></h1>
          <p>Browse answers for customers and creators. Enquiries, account recovery and billing are still in preview.</p>
          <HelpQuestions />
          <Link className="help-contact" href={routes.contact}>Contact support <ArrowRightIcon /></Link>
        </main>
      </SearchProvider>
      <Footer />
    </>
  );
}
