import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { Header } from "../../../../features/header/Header";
import { SearchProvider } from "../../../../features/header/SearchProvider";
import { Footer } from "../../../../features/footer/Footer";
import { Shortlist } from "../../../../features/creators/Shortlist";
import { digest, operation, sessionName } from "../../../../server/customer-auth";

export const metadata: Metadata = { title: "Saved creators | FrameSetu" };

export default async function SavedPage() {
  const session = (await cookies()).get(sessionName)?.value;
  if (!session) notFound();
  const result = await operation({ operation: "status", token: digest(session) }).catch(() => null);
  if (result?.status !== "signedIn") notFound();

  return (
    <>
      <SearchProvider>
        <Header />
        <Shortlist account />
      </SearchProvider>
      <Footer />
    </>
  );
}
