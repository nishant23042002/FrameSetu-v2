import { Header } from "../../features/header/Header";
import { SearchProvider } from "../../features/header/SearchProvider";
import { Hero } from "../../features/hero/Hero";
import { Inspiration } from "../../features/inspiration/Inspiration";
import { FeaturedCreators } from "../../features/creators/FeaturedCreators";
import { Footer } from "../../features/footer/Footer";

export default function Home() {
  return (
    <>
      <SearchProvider>
        <Header />
        <main className="home-page">
          <Hero />
          <Inspiration />
          <FeaturedCreators />
        </main>
      </SearchProvider>
      <Footer />
    </>
  );
}
