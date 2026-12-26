import type { ReactNode } from "react";
import { Footer } from "../../../features/footer/Footer";
import { Header } from "../../../features/header/Header";
import { SearchProvider } from "../../../features/header/SearchProvider";

export default function CreatorsLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SearchProvider>
        <Header />
        {children}
      </SearchProvider>
      <Footer />
    </>
  );
}
