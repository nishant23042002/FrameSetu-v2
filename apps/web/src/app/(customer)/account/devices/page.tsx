import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { Header } from "../../../../features/header/Header";
import { Footer } from "../../../../features/footer/Footer";
import { SearchProvider } from "../../../../features/header/SearchProvider";
import { digest, operation, pairingCode, sessionName } from "../../../../server/customer-auth";
import { Devices } from "./Devices";
import "./devices.css";

export const metadata: Metadata = { title: "Devices & recovery | FrameSetu" };

export default async function DevicesPage() {
  const session = (await cookies()).get(sessionName)?.value;
  if (!session) notFound();
  const result = await operation({ operation: "devices", token: digest(session), request: { action: "list" } }).catch(() => null);
  if (result?.status === "guest") notFound();
  return (
    <>
      <SearchProvider>
        <Header />
        <Devices scope={digest("devices:" + session)} initial={result?.devices}
          code={result?.status === "pending" || result?.status === "approved" ? pairingCode(session) : undefined} />
      </SearchProvider>
      <Footer />
    </>
  );
}
