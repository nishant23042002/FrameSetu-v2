import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { Header } from "../../../../../features/header/Header";
import { Footer } from "../../../../../features/footer/Footer";
import { SearchProvider } from "../../../../../features/header/SearchProvider";
import { creatorMode, creatorSessionName, creatorAuth } from "../../../../../server/creator-auth";
import { digest, keyed } from "../../../../../server/customer-auth";
import { PackagesForm } from "./PackagesForm";
import "./packages.css";

export const metadata: Metadata = { title: "Packages | My Application | FrameSetu" };

export default async function CreatorPackagesPage() {
  const session = (await cookies()).get(creatorSessionName)?.value;
  if (!session || creatorMode === "closed") notFound();
  const { db, creatorSecurity } = await creatorAuth();
  const result = await creatorSecurity(db, digest(session), { action: "readPackages" }, keyed).catch(() => null);
  if (result && !result.packages) notFound();
  // Only feeds the step list and the locked notice, so the form still opens without it.
  const overview = await creatorSecurity(db, digest(session), { action: "dashboard" }, keyed).catch(() => null);
  return (
    <>
      <SearchProvider>
        <Header />
        <PackagesForm prepared={overview?.prepared} locked={!!overview?.submitted} offers={result?.services?.offers ?? []} initial={result?.packages}
          scope={digest("creator-packages:" + session)} />
      </SearchProvider>
      <Footer />
    </>
  );
}
