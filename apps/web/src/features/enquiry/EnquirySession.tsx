"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { routes } from "../header/content";
import { Enquiry, type EnquiryProps } from "./Enquiry";
import { Confirmation, type Preview } from "./Confirmation";
import { BackLink } from "../back-link/BackLink";

// The shared layout holds only the preview summary while navigating between these two pages.
const Session = createContext<{
  preview?: Preview;
  confirm: (preview: Preview) => void;
} | null>(null);

export function EnquirySession({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [preview, setPreview] = useState<Preview>();

  function confirm(next: Preview) {
    setPreview(next);
    router.push(routes.confirmation);
  }

  return <Session.Provider value={{ preview, confirm }}>{children}</Session.Provider>;
}

export function EnquiryPageForm(props: EnquiryProps) {
  const session = useContext(Session);
  if (!session) throw new Error("Missing enquiry layout");
  return <Enquiry {...props} onConfirm={session.confirm} />;
}

export function ConfirmationPage() {
  const session = useContext(Session);
  return (
    <main className="enquiry-page">
      <BackLink href={routes.creators}>All creators</BackLink>
      <Confirmation preview={session?.preview} />
    </main>
  );
}
