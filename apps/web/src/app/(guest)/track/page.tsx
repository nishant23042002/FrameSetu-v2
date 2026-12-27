import type { Metadata } from "next";
import { Header } from "../../../features/header/Header";
import { Footer } from "../../../features/footer/Footer";
import { SearchProvider } from "../../../features/header/SearchProvider";
import { TrackEnquiry } from "./TrackEnquiry";
import "./track.css";

export const metadata: Metadata = {
  title: "Track enquiry | FrameSetu",
  description: "Use your enquiry reference and verified mobile number to access your request as a guest.",
};

export default function TrackPage() {
  return (
    <>
      <SearchProvider>
        <Header />
        <TrackEnquiry />
      </SearchProvider>
      <Footer />
    </>
  );
}
