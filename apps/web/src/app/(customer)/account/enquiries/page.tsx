import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { Header } from "../../../../features/header/Header";
import { SearchProvider } from "../../../../features/header/SearchProvider";
import { Footer } from "../../../../features/footer/Footer";
import { digest, operation, sessionName } from "../../../../server/customer-auth";
import { pilot } from "../../../../showcase";
import { PilotEnquiries } from "./PilotEnquiries";
import { MyEnquiries } from "./MyEnquiries";
import "./enquiries.css";

export const metadata: Metadata = { title: "My Enquiries | FrameSetu" };

export default async function EnquiriesPage() {
  const session = (await cookies()).get(sessionName)?.value;
  if (!session) notFound();
  const result = await operation({ operation: "status", token: digest(session) }).catch(() => null);
  if (result && result.status !== "signedIn") notFound();

  return (
    <>
      <SearchProvider>
        <Header />
        {pilot ? <PilotEnquiries /> : <MyEnquiries unavailable={!result} />}
      </SearchProvider>
      <Footer />
    </>
  );
}
