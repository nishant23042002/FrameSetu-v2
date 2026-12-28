import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { Header } from "../../../../../features/header/Header";
import { Footer } from "../../../../../features/footer/Footer";
import { SearchProvider } from "../../../../../features/header/SearchProvider";
import { creatorMode, creatorSessionName, localCreatorAuth } from "../../../../../server/creator-auth";
import { digest, keyed } from "../../../../../server/customer-auth";
import { AccountForm } from "./AccountForm";
import "./account.css";

export const metadata: Metadata = { title: "Account & terms | Creator Studio | FrameSetu" };

export default async function CreatorAccountPage() {
  const session = (await cookies()).get(creatorSessionName)?.value;
  if (!session || creatorMode === "closed") notFound();
  const { db, creatorSecurity } = await localCreatorAuth();
  const result = await creatorSecurity(db, digest(session), { action: "readAccount" }, keyed).catch(() => null);
  if (result && !result.draft) notFound();
  return (
    <>
      <SearchProvider>
        <Header />
        <AccountForm initial={result?.draft} scope={digest("creator-account:" + session)} />
      </SearchProvider>
      <Footer />
    </>
  );
}
