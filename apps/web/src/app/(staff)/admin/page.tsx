import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { staffCookie, staffHost, staffOperation } from "../../../server/staff-auth";
import { Workspace } from "./Workspace";
import "./workspace.css";

export const metadata: Metadata = {
  title: "Admin workspace | FrameSetu",
  robots: { index: false, follow: false },
  openGraph: null,
  twitter: null,
};

export default async function AdminPage() {
  if (!staffHost(await headers())) notFound();
  const credential = (await cookies()).get(staffCookie)?.value;
  if (!credential) redirect("/admin/sign-in");

  const { state } = await staffOperation({ action: "workspace" }, credential).catch(() => ({
    state: { status: "unavailable" as const },
  }));
  if (state.status !== "signedIn") redirect("/admin/sign-in");
  if (state.role !== "owner" && state.role !== "reviewer") notFound();

  return <Workspace staff={state} />;
}
