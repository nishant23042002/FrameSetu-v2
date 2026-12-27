import type { Metadata } from "next";
import { ConfirmationPage } from "../../../../features/enquiry/EnquirySession";

export const metadata: Metadata = { title: "Enquiry confirmation | FrameSetu" };

export default function Page() {
  return <ConfirmationPage />;
}
