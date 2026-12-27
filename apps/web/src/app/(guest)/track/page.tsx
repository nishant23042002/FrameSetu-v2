import type { Metadata } from "next";
import { TrackEnquiry } from "./TrackEnquiry";
import "./track.css";

export const metadata: Metadata = {
  title: "Track enquiry | FrameSetu",
  description: "Use your enquiry reference and verified mobile number to access your request as a guest.",
};

export default function TrackPage() {
  return <TrackEnquiry />;
}
