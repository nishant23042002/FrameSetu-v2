import type { Metadata } from "next";
import { Header } from "../../../features/header/Header";
import { SearchProvider } from "../../../features/header/SearchProvider";
import { Footer } from "../../../features/footer/Footer";
import { Shortlist } from "../../../features/creators/Shortlist";

export const metadata: Metadata = {
  title: "Saved creators | FrameSetu",
  description: "Revisit your saved creators and select up to three for your shortlist.",
};

export default function ShortlistPage() {
  return (
    <>
      <SearchProvider>
        <Header />
        <Shortlist />
      </SearchProvider>
      <Footer />
    </>
  );
}
