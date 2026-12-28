import type { ReactNode } from "react";
import { Header } from "../../../features/header/Header";
import { Footer } from "../../../features/footer/Footer";
import { SearchProvider } from "../../../features/header/SearchProvider";
import { TrackingPreview } from "./TrackingPreview";
import { showcase } from "../../../showcase";

export default function TrackingLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SearchProvider>
        <Header />
        {showcase ? children : <TrackingPreview>{children}</TrackingPreview>}
      </SearchProvider>
      <Footer />
    </>
  );
}
