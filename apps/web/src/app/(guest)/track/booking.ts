import { eventDate, recipients } from "./sample";

export const studio = recipients.find(({ slug }) => slug === "tamarind-lane-studio")!;
export const booking = { date: eventDate, total: 42000, advance: 12000 };

export type Check = "Correct" | "Different" | "Prefer not to say";
export type Response =
  | { outcome: "confirmed"; date: Check; total: Check }
  | { outcome: "disputed"; note: string }
  | { outcome: "pending" };

export type Booking = {
  completion?: "completed" | "disputed" | "pending";
  review?: { rating: number; text: string; name: string } | "withdrawn";
  previous: Response[];
  answer?: Response;
  cancellation?: { by: string; reason: string };
};

export function canReview(booking: Booking) {
  return booking.answer?.outcome === "confirmed" && !booking.cancellation;
}

export function completionStatus(booking: Booking) {
  if (booking.review === "withdrawn") return "Review withdrawn";
  if (booking.review) return "Review awaiting moderation";
  if (booking.completion === "completed") return "Work completed";
  if (booking.completion === "disputed") return "Completion disputed";
  return "Awaiting completion";
}

export function bookingStatus({ answer, cancellation }: Booking) {
  if (cancellation) return "Cancellation reported";
  if (answer?.outcome === "confirmed") return "Booking confirmed";
  if (answer?.outcome === "disputed") return "Booking disputed";
  return "Awaiting confirmation";
}
