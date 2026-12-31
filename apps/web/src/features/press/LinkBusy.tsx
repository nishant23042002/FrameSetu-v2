"use client";

import { useLinkStatus } from "next/link";
import type { ReactNode } from "react";

/** Goes around a link's arrow, which gives way to the loader while the next page is still on its way. */
export function LinkBusy({ children }: { children: ReactNode }) {
  const { pending } = useLinkStatus();
  return <span className="press-icon" data-pending={pending || undefined}>{children}</span>;
}
