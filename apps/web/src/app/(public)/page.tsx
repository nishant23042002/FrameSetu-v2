import { Header } from "../../features/header/Header";
import { SearchProvider } from "../../features/header/SearchProvider";
import { Hero } from "../../features/hero/Hero";
import { Inspiration } from "../../features/inspiration/Inspiration";
import { CreatorLens } from "../../features/creators/CreatorLens";
import { Locations } from "../../features/locations/Locations";
import { BeforeYouEnquire } from "../../features/trust/BeforeYouEnquire";
import { CreatorInvitation } from "../../features/invitation/CreatorInvitation";
import { Footer } from "../../features/footer/Footer";

export default function Home() {
  return (
    <>
      <SearchProvider>
        <Header />
        <main className="home-page">
          <Hero />
          <Inspiration />
          <CreatorLens />
          <Locations />
          <BeforeYouEnquire />
          <CreatorInvitation />
        </main>
      </SearchProvider>
      <Footer />
    </>
  );
}
