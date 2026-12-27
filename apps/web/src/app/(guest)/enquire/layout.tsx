import type { ReactNode } from "react";
import { Header } from "../../../features/header/Header";
import { Footer } from "../../../features/footer/Footer";
import { SearchProvider } from "../../../features/header/SearchProvider";
import { EnquirySession } from "../../../features/enquiry/EnquirySession";

export default function EnquiryLayout({ children }: { children: ReactNode }) {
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
