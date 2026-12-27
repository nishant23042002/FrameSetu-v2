import type { Metadata } from "next";
import { creators } from "../../../features/creators/creators";
import { selectionLimit } from "../../../features/creators/limits";
import { EnquiryPageForm } from "../../../features/enquiry/EnquirySession";

export const metadata: Metadata = { title: "Enquiry | FrameSetu" };

export default async function EnquirePage({ searchParams }: {
  searchParams: Promise<{ creator?: string | string[]; service?: string | string[] }>;
}) {
  const { creator, service } = await searchParams;
  const slugs = [...new Set([creator ?? []].flat())];
  const recipients = slugs.flatMap((slug) => creators.filter((item) => item.slug === slug));
  const valid = recipients.length === slugs.length && recipients.length <= selectionLimit;
  return (
    <EnquiryPageForm key={JSON.stringify([slugs, service])} recipients={valid ? recipients : []}
      unavailable={!valid} initialService={typeof service === "string" ? service : undefined} />
  );
}
