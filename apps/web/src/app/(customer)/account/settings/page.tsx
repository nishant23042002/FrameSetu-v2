import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { Header } from "../../../../features/header/Header";
import { Footer } from "../../../../features/footer/Footer";
import { SearchProvider } from "../../../../features/header/SearchProvider";
import { digest, operation, sessionName } from "../../../../server/customer-auth";
import { AccountSettings } from "./AccountSettings";
import "./settings.css";

export const metadata: Metadata = { title: "Account settings | FrameSetu" };

export default async function SettingsPage() {
  const session = (await cookies()).get(sessionName)?.value;
  if (!session) notFound();
  const result = await operation({ operation: "settings", token: digest(session), request: { action: "read" } }).catch(() => null);
  if (result && !result.settings) notFound();

  return (
    <>
      <SearchProvider>
        <Header />
        <AccountSettings initial={result?.settings} scope={digest("settings:" + session)} />
      </SearchProvider>
      <Footer />
    </>
  );
}
