import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { Header } from "../../../../../features/header/Header";
import { Footer } from "../../../../../features/footer/Footer";
import { SearchProvider } from "../../../../../features/header/SearchProvider";
import { creatorMode, creatorSessionName, creatorAuth } from "../../../../../server/creator-auth";
import { digest, keyed } from "../../../../../server/customer-auth";
import { BusinessForm } from "./BusinessForm";
import "./identity.css";

export const metadata: Metadata = { title: "Business identity | My Application | FrameSetu" };

export default async function CreatorBusinessPage() {
  const session = (await cookies()).get(creatorSessionName)?.value;
  if (!session || creatorMode === "closed") notFound();
  const { db, creatorSecurity } = await creatorAuth();
  const result = await creatorSecurity(db, digest(session), { action: "readBusiness" }, keyed).catch(() => null);
  if (result && !result.business) notFound();
  // Only feeds the step list and the locked notice, so the form still opens without it.
  const overview = await creatorSecurity(db, digest(session), { action: "dashboard" }, keyed).catch(() => null);
  return (
    <>
      <SearchProvider>
        <Header />
        <BusinessForm prepared={overview?.prepared} locked={!!overview?.submitted} initial={result?.business} scope={digest("creator-business:" + session)} />
      </SearchProvider>
      <Footer />
    </>
  );
}
