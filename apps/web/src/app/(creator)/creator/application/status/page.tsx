import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { Header } from "../../../../../features/header/Header";
import { Footer } from "../../../../../features/footer/Footer";
import { SearchProvider } from "../../../../../features/header/SearchProvider";
import { creatorMode, creatorSessionName, creatorAuth } from "../../../../../server/creator-auth";
import { digest, keyed } from "../../../../../server/customer-auth";
import { ApplicationStatus } from "./ApplicationStatus";
import "../account/account.css";
import "./status.css";

export const metadata: Metadata = { title: "Application status | My Application | FrameSetu" };

export default async function ApplicationStatusPage() {
  const session = (await cookies()).get(creatorSessionName)?.value;
  if (!session || creatorMode === "closed") notFound();
  const { db, creatorSecurity } = await creatorAuth();
  const result = await creatorSecurity(db, digest(session), { action: "readApplicationStatus" }, keyed).catch(() => null);
  if (result && result.status !== "signedIn") notFound();
  return (
    <>
      <SearchProvider>
        <Header />
        <ApplicationStatus prepared={result?.prepared} history={result?.history} />
      </SearchProvider>
      <Footer />
    </>
  );
}
