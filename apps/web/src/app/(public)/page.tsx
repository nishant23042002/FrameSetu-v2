import { Header } from "../../features/header/Header";
import { SearchProvider } from "../../features/header/SearchProvider";
import { Hero } from "../../features/hero/Hero";
import { Inspiration } from "../../features/inspiration/Inspiration";
import { CreatorLens } from "../../features/creators/CreatorLens";
import { Locations } from "../../features/locations/Locations";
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
        </main>
      </SearchProvider>
      <Footer />
    </>
  );
}
