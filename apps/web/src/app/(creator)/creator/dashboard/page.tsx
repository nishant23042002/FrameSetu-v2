import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { Header } from "../../../../features/header/Header";
import { Footer } from "../../../../features/footer/Footer";
import { SearchProvider } from "../../../../features/header/SearchProvider";
import { creatorMode, creatorSessionName, creatorAuth } from "../../../../server/creator-auth";
import { digest, keyed } from "../../../../server/customer-auth";
import { Dashboard } from "./Dashboard";
import "./dashboard.css";

export const metadata: Metadata = { title: "My Application | FrameSetu" };

export default async function CreatorDashboardPage() {
  const session = (await cookies()).get(creatorSessionName)?.value;
  if (!session || creatorMode === "closed") notFound();
  const { db, creatorSecurity } = await creatorAuth();
  const result = await creatorSecurity(db, digest(session), { action: "dashboard" }, keyed).catch(() => null);
  if (result && result.status !== "signedIn") notFound();
  return (
    <>
      <SearchProvider>
        <Header />
        <Dashboard prepared={result?.prepared} submitted={result?.submitted} />
      </SearchProvider>
      <Footer />
    </>
  );
}
