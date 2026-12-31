import { cookies, headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { staffCookie, staffHost, staffOperation } from "../../../../server/staff-auth";
import { staffSignInPath } from "../destination";
import { StaffDesk } from "./StaffDesk";
import "../workspace.css";

export const metadata = { title: "Staff & access | FrameSetu", robots: { index: false, follow: false } };

export default async function StaffPage() {
  if (!staffHost(await headers())) notFound();
  const credential = (await cookies()).get(staffCookie)?.value;
  const { state } = await staffOperation({ action: "team" }, credential);
  if (state.status === "guest" || state.status === "expired") redirect(staffSignInPath("/admin/staff"));
  if (state.status !== "team") notFound();
  return <StaffDesk team={state} />;
}
