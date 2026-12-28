"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { routes } from "../../../features/header/content";

import { recipients } from "./sample";
import type { Booking } from "./booking";

const PreviewContext = createContext<{
  active: boolean;
  booking: Booking;
  setBooking: (booking: Booking) => void;
  withdrawn: string[];
  withdraw: (slugs: string[]) => void;
  preferred: string | null;
  setPreferred: (id: string | null) => void;
  open: () => void;
  close: () => void;
} | null>(null);

// Only controls the sample UI. Real enquiries require a server-authorised request session.
export function TrackingPreview({ children }: { children: ReactNode }) {
  const [active, setActive] = useState(false);
  const [booking, setBooking] = useState<Booking>({ previous: [] });
  const [withdrawn, setWithdrawn] = useState<string[]>([]);
  const [preferred, setPreferred] = useState<string | null>(null);
  const router = useRouter();
  const path = usePathname();

  useEffect(() => {
    if (path === routes.privatePreview || path.startsWith(routes.privatePreview + "/")) return;
    setActive(false);
    setBooking({ previous: [] });
    setWithdrawn([]);
    setPreferred(null);
  }, [path]);

  function withdraw(slugs: string[]) {
    setWithdrawn(slugs);
    if (recipients.some(({ slug, quotes }) => slugs.includes(slug) && quotes.some(({ id }) => id === preferred))) setPreferred(null);
  }

  function open() {
    setActive(true);
    router.push(routes.privatePreview);
  }

  function close() {
    setActive(false);
    router.replace(routes.track);
  }

  return (
    <PreviewContext.Provider value={{ active, open, close, withdrawn, withdraw, preferred, setPreferred, booking, setBooking }}>
      {children}
    </PreviewContext.Provider>
  );
}

export function useTrackingPreview() {
  const preview = useContext(PreviewContext);
  if (!preview) throw new Error("Missing tracking layout");
  return preview;
}
