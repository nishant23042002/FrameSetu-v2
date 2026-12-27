import type { Metadata } from "next";
import { QuoteDetail } from "./QuoteDetail";
import "../../private.css";
import "./quote.css";

export const metadata: Metadata = { title: "Quote detail | FrameSetu" };

export default async function QuotePage({ params }: { params: Promise<{ version: string }> }) {
  const { version } = await params;
  return <QuoteDetail version={version} />;
}
