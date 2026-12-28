import type { Metadata } from "next";
import Image from "next/image";
import { Header } from "../../../../features/header/Header";
import { Footer } from "../../../../features/footer/Footer";
import { SearchProvider } from "../../../../features/header/SearchProvider";
import { works } from "../../../../features/inspiration/works";
import { creatorMode } from "../../../../server/creator-auth";
import { CreatorAccess } from "./CreatorAccess";
import "./security.css";

export const metadata: Metadata = { title: "Creator sign-in | FrameSetu" };

export default function CreatorSignInPage() {
  const photo = works[6];
  return (
    <>
      <SearchProvider>
        <Header />
        <main className="creator-access">
          <figure>
            <Image src={photo.src} alt={photo.alt} fill unoptimized fetchPriority="high" />
            <span className="creator-corners" aria-hidden="true" />
            <figcaption>
              <strong>Your application, enquiries and renewal in one place.</strong>
              <span>Photo by {photo.creator}</span>
            </figcaption>
          </figure>
          <CreatorAccess mode={creatorMode} />
        </main>
      </SearchProvider>
      <Footer />
    </>
  );
}
