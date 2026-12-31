import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { ThemeToggle } from "../../../../features/header/ThemeToggle";
import { Wordmark } from "../../../../features/header/Wordmark";
import { ShieldCheckIcon } from "../../../../features/header/icons";
import { ClockIcon, NoteIcon } from "../icons";
import { staffCookie, staffHost, staffOperation } from "../../../../server/staff-auth";
import { StaffAccess } from "./StaffAccess";
import { staffDestination } from "../destination";
import "./staff.css";

export const metadata: Metadata = {
  title: "Staff sign-in | FrameSetu",
  robots: { index: false, follow: false },
  openGraph: null,
  twitter: null,
};

export default async function StaffSignIn({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const destination = staffDestination((await searchParams).next);
  if (!staffHost(await headers())) notFound();
  const credential = (await cookies()).get(staffCookie)?.value;
  const current = credential ? await staffOperation({ action: "status" }, credential).catch(() => null) : undefined;
  if (current?.state.status === "signedIn") redirect(destination);
  return (
    <main className="staff-page">
      <div className="staff-cover">
        <span className="staff-frame" aria-hidden="true" />
        <div className="staff-facts">
          <p>Staff console</p>
          <ul>
            <li><ShieldCheckIcon />A verified passkey at every sign-in</li>
            <li><ClockIcon />Signs out after 15 minutes without activity</li>
            <li><NoteIcon />Decisions are recorded with a written reason</li>
          </ul>
        </div>
      </div>
      <div className="staff-side">
        <header className="staff-header">
          <Wordmark label="FrameSetu" className="staff-logo" />
          <span className="staff-env">{process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ? "Staff access" : "Local staff access"}</span>
          <ThemeToggle toDarkLabel="Switch to dark theme" toLightLabel="Switch to light theme" className="staff-theme" />
        </header>
        <StaffAccess destination={destination} />
      </div>
    </main>
  );
}
