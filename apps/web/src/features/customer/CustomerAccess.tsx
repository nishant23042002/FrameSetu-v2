"use client";

import { createContext, lazy, Suspense, useContext, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { routes } from "../header/content";
import type { Booking } from "../../app/(guest)/track/booking";
import { ArrowUpRightIcon } from "../header/icons";
import { useCreatorSession } from "../creators/CreatorSession";

const SignIn = lazy(() => import("./CustomerSignIn"));
type Result = { status: string; devCode?: string; retryAfter?: number };
type Action =
  | { action: "status" | "logout" }
  | { action: "start"; mobile: string }
  | { action: "verify"; code: string }
  | { action: "register"; name: string; terms: true };

export async function customerRequest(body: Action): Promise<Result> {
  try {
    const response = await fetch("/api/v1/customer/auth", {
      method: "POST", cache: "no-store", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body), signal: AbortSignal.timeout(30000),
    });
    return await response.json() as Result;
  } catch {
    return { status: "unavailable" };
  }
}

export type LinkedPreview = { booking: Booking; withdrawn: string[] };

const Customer = createContext<{
  signedIn: boolean;
  pending: boolean;
  setPending: (value: boolean) => void;
  sessionReady: boolean;
  linked?: LinkedPreview;
  setLinked: (value?: LinkedPreview) => void;
  open: (enquiries?: boolean) => void;
  close: () => void;
  setSignedIn: (value: boolean) => void;
} | null>(null);

export function CustomerAccess({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [sessionReady, setSessionReady] = useState(false);
  const [signedIn, setSession] = useState(false);
  const [pending, setPending] = useState(false);
  const [linked, setLinked] = useState<LinkedPreview>();
  function setSignedIn(value: boolean) {
    setPending(false);
    setSession(value);
    setSessionReady(true);
    if (!value) setLinked(undefined);
  }
  const [dialog, setDialog] = useState<"account" | "enquiries">();
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("dialog") === "sign-in") {
      url.searchParams.delete("dialog");
      window.history.replaceState(null, "", url);
      setDialog("account");
    }
    const refresh = () => {
      if (document.hidden) return;
      void customerRequest({ action: "status" }).then(({ status }) => {
        setSignedIn(status === "signedIn");
        setPending(status === "pending" || status === "approved");
      });
    };
    refresh();
    window.addEventListener("pageshow", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.removeEventListener("pageshow", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  const open = (enquiries = false) => {
    if (enquiries && signedIn) router.push(routes.enquiries);
    else setDialog(enquiries ? "enquiries" : "account");
  };
  return (
    <Customer.Provider value={{ signedIn, pending, setPending, sessionReady, linked, setLinked, open, close: () => setDialog(undefined), setSignedIn }}>
      {children}
      {dialog && <Suspense fallback={null}><SignIn enquiries={dialog === "enquiries"} /></Suspense>}
    </Customer.Provider>
  );
}

export function useCustomer() {
  const customer = useContext(Customer);
  if (!customer) throw new Error("Missing customer provider");
  return customer;
}

export function SignInButton({ children, className, enquiries, onClick }: {
  children?: ReactNode;
  className?: string;
  enquiries?: boolean;
  onClick?: () => void;
}) {
  const { signedIn, pending, open } = useCustomer();
  const creator = useCreatorSession();
  const label = enquiries ? "My enquiries" : signedIn || pending ? "My account" : creator.signedIn ? "Customer sign-in" : "Sign in";
  return (
    <button className={className} type="button" aria-haspopup="dialog" aria-label={label} data-in={signedIn ? "" : undefined}
      onClick={() => { if (onClick) onClick(); else open(enquiries); }}>
      {children}
      <span className="lbl">{label}</span>
      {!className && <ArrowUpRightIcon width={16} height={16} />}
    </button>
  );
}
