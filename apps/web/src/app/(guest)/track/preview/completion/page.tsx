import type { Metadata } from "next";
import { Completion } from "./Completion";
import "../private.css";
import "./completion.css";

export const metadata: Metadata = { title: "Completion and review | FrameSetu" };

export default function Page() {
  return <Completion />;
}
