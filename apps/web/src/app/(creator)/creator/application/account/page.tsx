import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { Header } from "../../../../../features/header/Header";
import { Footer } from "../../../../../features/footer/Footer";
import { SearchProvider } from "../../../../../features/header/SearchProvider";
import { creatorMode, creatorSessionName, creatorAuth } from "../../../../../server/creator-auth";
import { digest, keyed } from "../../../../../server/customer-auth";
import { AccountForm } from "./AccountForm";

export const metadata: Metadata = { title: "Account & terms | My Application | FrameSetu" };

export default async function CreatorAccountPage() {
  const session = (await cookies()).get(creatorSessionName)?.value;
  if (!session || creatorMode === "closed") notFound();
  const { db, creatorSecurity } = await creatorAuth();
  const result = await creatorSecurity(db, digest(session), { action: "readAccount" }, keyed).catch(() => null);
  if (result && !result.draft) notFound();
  // Only feeds the step list and the lock notice, so the form still opens without it.
  const overview = await creatorSecurity(db, digest(session), { action: "dashboard" }, keyed).catch(() => null);
  return (
    <>
      <SearchProvider>
        <Header />
        <AccountForm initial={result?.draft} scope={digest("creator-account:" + session)}
          prepared={overview?.prepared} locked={!!overview?.submitted} />
      </SearchProvider>
      <Footer />
    </>
  );
}
