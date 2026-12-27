import type { Metadata } from "next";
import { Header } from "../../../features/header/Header";
import { Footer } from "../../../features/footer/Footer";
import { SearchProvider } from "../../../features/header/SearchProvider";
import { CompareCreators } from "../../../features/creators/CompareCreators";

export const metadata: Metadata = {
  title: "Compare creators | FrameSetu",
  description: "Compare portfolios, service estimates and travel coverage for your shortlisted creators.",
};

export default function ComparePage() {
  return (
    <>
      <SearchProvider>
        <Header />
        <CompareCreators />
      </SearchProvider>
      <Footer />
    </>
  );
}
