import type { Metadata } from "next";
import { PrivateEnquiry } from "./PrivateEnquiry";
import "./private.css";

export const metadata: Metadata = { title: "Private enquiry preview | FrameSetu" };

export default function PreviewPage() {
  return <PrivateEnquiry />;
}
