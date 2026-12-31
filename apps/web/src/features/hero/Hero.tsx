import { connection } from "next/server";
import { PinIcon } from "../header/icons";
import { HeroGallery } from "./HeroControls";
import { shuffledRound } from "./frames";

export async function Hero() {
  // Choose the opening image once, so the server and the hydrated gallery agree.
  await connection();
  return (
    <section className="home-hero" aria-labelledby="hero-title">
      <HeroGallery initial={shuffledRound()}>
        <p className="hero-location"><PinIcon width={18} height={18} />Mumbai, Raigad &amp; beyond</p>
        <h1 id="hero-title">Find your <br />creative <em>team.</em></h1>
        <p className="hero-lead">Photography, films, makeup and art for your next occasion.</p>

      </HeroGallery>
    </section>
  );
}
