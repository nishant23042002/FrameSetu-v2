import Link from "next/link";
import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { staffSignInPath } from "../../../destination";
import { verificationRequest } from "@framesetu/operations-contracts";
import { staffCookie, staffHost, staffOperation } from "../../../../../../server/staff-auth";
import { VerificationPage } from "./VerificationPage";
import "../../../workspace.css";
import "./verification.css";

export const metadata: Metadata = {
  title: "Creator verification | FrameSetu",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
  openGraph: null,
  twitter: null,
};

export default async function Verify({ params }: { params: Promise<{ account: string; revision: string }> }) {
  if (!staffHost(await headers())) notFound();
  const { account, revision } = await params;
  const signIn = staffSignInPath(`/admin/reviews/${account}/${revision}`);
  const credential = (await cookies()).get(staffCookie)?.value;
  if (!credential) redirect(signIn);
  const request = verificationRequest.safeParse({ action: "verification", account, revision: Number(revision) });
  if (!request.success) notFound();
  const { state } = await staffOperation(request.data, credential).catch(() => ({ state: { status: "unavailable" as const } }));
  if (state.status === "invalid") notFound();
  if (state.status === "unavailable") return <main className="staff-workspace ad-fallback">
    <div className="ad-panel">
      <h1>Submission unavailable</h1>
      <p>Check the local database and try again.</p>
      <Link prefetch={false} className="ad-btn ad-btn--primary" href="/admin/reviews">Return to queue</Link>
    </div>
  </main>;
  if (state.status !== "verification") redirect(signIn);
  return <VerificationPage initial={state} />;
}
