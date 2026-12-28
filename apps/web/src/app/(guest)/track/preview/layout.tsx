import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { showcase } from "../../../../showcase";

export default function PrivatePreviewLayout({ children }: { children: ReactNode }) {
  if (showcase) notFound();
  return children;
}
