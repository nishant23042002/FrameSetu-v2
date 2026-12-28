import type { ReactNode } from "react";
import { Header } from "../../../features/header/Header";
import { Footer } from "../../../features/footer/Footer";
import { SearchProvider } from "../../../features/header/SearchProvider";
import { EnquirySession } from "../../../features/enquiry/EnquirySession";
import { showcase } from "../../../showcase";
import { NotOpenYet } from "../../../features/entry/NotOpenYet";
import { routes } from "../../../features/header/content";

export default function EnquiryLayout({ children }: { children: ReactNode }) {
  if (showcase) return <NotOpenYet title={<>Enquiries open <em>soon</em></>}
    lead="Browse sample portfolios and compare services in the preview. Save your favourites on this device for later."
    actions={[{ label: "Explore creators", href: routes.creators }, { label: "Contact support", href: routes.contact }]} />;
  return (
    <>
      <SearchProvider>
        <Header />
        <EnquirySession>{children}</EnquirySession>
      </SearchProvider>
      <Footer />
    </>
  );
}
