"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { copy, routes } from "../header/content";

const CreatorSession = createContext<{
  signedIn: boolean;
  setSignedIn: (value: boolean) => void;
} | null>(null);

export function CreatorProvider({ children, enabled }: { children: ReactNode; enabled: boolean }) {
  const [signedIn, update] = useState(false);
  const pathname = usePathname();
  const pending = useRef<AbortController | null>(null);
  const setSignedIn = useCallback((value: boolean) => {
    pending.current?.abort();
    update(value);
  }, []);
  useEffect(() => {
    if (!enabled) return;
    const refresh = () => {
      if (document.hidden) return;
      pending.current?.abort();
      const current = new AbortController();
      pending.current = current;
      void fetch("/api/v1/creator/auth", {
        method: "POST", cache: "no-store", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "navigation" }), signal: AbortSignal.any([current.signal, AbortSignal.timeout(12000)]),
      }).then((response) => response.json()).then(({ status }) => {
        if (!current.signal.aborted) update(status === "signedIn");
      }).catch(() => {
        if (!current.signal.aborted) update(false);
      });
    };
    refresh();
    window.addEventListener("pageshow", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      pending.current?.abort();
      window.removeEventListener("pageshow", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [enabled, pathname]);
  return <CreatorSession.Provider value={{ signedIn, setSignedIn }}>{children}</CreatorSession.Provider>;
}

export function useCreatorSession() {
  const session = useContext(CreatorSession);
  if (!session) throw new Error("Missing creator provider");
  return {
    ...session,
    href: session.signedIn ? routes.creatorDashboard : routes.join,
    label: session.signedIn ? "My Application" : copy.join,
  };
}
