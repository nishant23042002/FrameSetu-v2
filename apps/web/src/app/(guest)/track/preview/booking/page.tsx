import type { Metadata } from "next";
import { BookingResponse } from "./BookingResponse";
import "../private.css";
import "./booking.css";

export const metadata: Metadata = { title: "Booking response | FrameSetu" };

export default function Page() {
  return <BookingResponse />;
}
