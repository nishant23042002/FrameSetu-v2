import type { Metadata } from "next";
import { headers, cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { staffSignInPath } from "../destination";
import { staffCookie, staffHost, staffOperation } from "../../../../server/staff-auth";
import { ModerationDesk } from "./ModerationDesk";
import "../workspace.css";
import "./moderation.css";

export const metadata: Metadata = {
  title: "Moderation & appeals | FrameSetu",
  robots: { index: false, follow: false },
  openGraph: null,
  twitter: null,
};

export default async function ModerationPage() {
  if (!staffHost(await headers())) notFound();
  const signIn = staffSignInPath("/admin/moderation");
  const credential = (await cookies()).get(staffCookie)?.value;
  if (!credential) redirect(signIn);
  const { state } = await staffOperation({ action: "moderation" }, credential).catch(() => ({
    state: { status: "unavailable" as const },
  }));
  if (state.status === "invalid") notFound();
  if (state.status === "unavailable") return <main className="staff-workspace ad-fallback">
    <div className="ad-panel"><h1>Moderation unavailable</h1><p>Check the local database and refresh this page.</p></div>
  </main>;
  if (state.status !== "moderation") redirect(signIn);
  return <ModerationDesk initial={state} />;
}
