import Link from "next/link";
import type { Metadata } from "next";
import { headers, cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { staffSignInPath } from "../destination";
import { staffCookie, staffHost, staffOperation } from "../../../../server/staff-auth";
import { Queue } from "./Queue";
import { readEnvironment } from "../../../../server/environment";
import "../workspace.css";
import "./queue.css";

export const metadata: Metadata = {
  title: "Review queue | FrameSetu",
  robots: { index: false, follow: false },
  openGraph: null,
  twitter: null,
};

export default async function Reviews() {
  if (!staffHost(await headers())) notFound();
  const signIn = staffSignInPath("/admin/reviews");
  const credential = (await cookies()).get(staffCookie)?.value;
  if (!credential) redirect(signIn);
  const { state } = await staffOperation({ action: "queue" }, credential).catch(() => ({
    state: { status: "unavailable" as const },
  }));
  if (state.status === "invalid") notFound();
  if (state.status === "unavailable") return <main className="staff-workspace ad-fallback">
    <div className="ad-panel">
      <h1>Review queue unavailable</h1>
      <p>Check the local database and try again.</p>
      <Link prefetch={false} className="ad-btn ad-btn--primary" href="/admin/reviews">Retry</Link>
    </div>
  </main>;
  if (state.status !== "queue") redirect(signIn);
  return <Queue initial={state} publicOrigin={readEnvironment(process.env).publicOrigin} />;
}
