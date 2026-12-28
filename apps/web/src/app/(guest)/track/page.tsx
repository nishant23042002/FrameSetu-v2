import type { Metadata } from "next";
import { TrackEnquiry } from "./TrackEnquiry";
import { showcase } from "../../../showcase";
import { routes } from "../../../features/header/content";
import { ArrowRightIcon } from "../../../features/header/icons";
import Link from "next/link";
import "../../../features/entry/entry.css";
import "./track.css";

export const metadata: Metadata = {
  title: "Track enquiry | FrameSetu",
  description: "Use your enquiry reference and verified mobile number to access your request as a guest.",
};

export default function TrackPage() {
  if (showcase) return (
    <main className="entry-page">
      <div className="entry-card">
        <h1>Tracking opens <em>soon</em></h1>
        <p className="entry-lead">Enquiry tracking will be available when bookings open. For questions about the preview, contact FrameSetu.</p>
        <div className="entry-actions">
          <Link href={routes.creators}>Explore creators <ArrowRightIcon /></Link>
          <Link href={routes.contact}>Contact support <ArrowRightIcon /></Link>
        </div>
      </div>
    </main>
  );
  return <TrackEnquiry />;
}
