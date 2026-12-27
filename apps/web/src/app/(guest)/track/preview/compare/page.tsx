import type { Metadata } from "next";
import { CompareQuotes } from "./CompareQuotes";
import "../private.css";
import "./compare.css";

export const metadata: Metadata = { title: "Compare quotes | FrameSetu" };

export default function Page() {
  return <CompareQuotes />;
}
