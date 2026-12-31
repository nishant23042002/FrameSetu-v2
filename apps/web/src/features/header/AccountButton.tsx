"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { customerRequest, useCustomer } from "../customer/CustomerAccess";
import { useCreatorSession } from "../creators/CreatorSession";
import { creatorRequest } from "../creators/creatorRequest";
import { routes } from "./content";
import { ArrowRightIcon, CameraIcon, CloseIcon, UserIcon } from "./icons";
import { LinkBusy } from "../press/LinkBusy";
import "./account.css";

type Role = "Customer" | "Creator";

export function AccountButton({ onOpen, dock = false }: { onOpen?: () => void; dock?: boolean }) {
  const customer = useCustomer();
  const creator = useCreatorSession();
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  const [busy, setBusy] = useState<Role>();
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState("");
  const hasCustomer = customer.signedIn || customer.pending;
  const anyone = hasCustomer || creator.signedIn;
  const desktopLabel = hasCustomer ? "My account" : creator.signedIn ? "Customer sign-in" : "Sign in";

  useEffect(() => {
    if (visible) dialog.current?.showModal();
  }, [visible]);

  function open() {
    onOpen?.();
    // With nobody signed in there is nothing to choose between: most people are here to book, and the
    // sign-in window has a clearly marked way through for creators.
    if (!anyone) {
      customer.open();
      return;
    }
    setMessage("");
    setVisible(true);
  }

  function close() {
    dialog.current?.close();
  }

  async function signOut(role: Role) {
    if (busy) return;
    setBusy(role);
    setMessage("");
    const result = role === "Customer" ? await customerRequest({ action: "logout" }) : await creatorRequest({ action: "logout" });
    setBusy(undefined);
    if (result.status !== "guest") {
      setMessage("Couldn’t sign out. Please try again.");
      return;
    }
    if (role === "Customer") customer.setSignedIn(false);
    else creator.setSignedIn(false);
    const path = window.location.pathname;
    if (role === "Customer" && path.startsWith("/account/")) {
      close();
      router.replace(routes.home);
    } else if (role === "Creator" && (path === routes.creatorSignIn || path === routes.creatorDashboard || path.startsWith(routes.join + "/"))) {
      window.location.replace(routes.creatorSignIn);
    } else {
      setMessage(role + " signed out.");
      dialog.current?.querySelector("button")?.focus();
    }
  }

  return (
    <>
      <button type="button" className={dock ? "dock-tab" : onOpen ? "hdr-sheet-signin" : "hdr-signin"} onClick={open}
        aria-label={dock ? (anyone ? "Open account" : "Open sign in") : undefined}
        aria-haspopup="dialog" data-in={anyone ? "" : undefined}>
        {dock ? (
          <>
            <UserIcon />
            <span>{anyone ? "Account" : "Sign in"}</span>
          </>
        ) : (
          <>
            <UserIcon />
            <span className="account-mobile-label">{anyone ? "Account" : "Sign in"}</span>
            <span className="account-desktop-label">{desktopLabel}</span>
          </>
        )}
      </button>
      {visible && createPortal(<dialog ref={dialog} className="account-panel" aria-labelledby={title} onClose={() => setVisible(false)}
        onCancel={(event) => { if (busy) event.preventDefault(); }}
        onClick={(event) => { if (event.target === event.currentTarget && !busy) close(); }}>
        <div className="account-content">
          <div className="account-heading">
            <h2 id={title}>Account</h2>
            <button type="button" aria-label="Close account" onClick={close} disabled={!!busy}><CloseIcon /></button>
          </div>
          {hasCustomer && <section aria-label="Customer">
            <div className="account-role">
              <UserIcon /><h3>Customer</h3>
              <span data-active={customer.signedIn}>{customer.pending ? "Approval needed" : customer.signedIn ? "Signed in" : "Signed out"}</span>
            </div>
            {customer.signedIn && <>
              <Link href={routes.enquiries} onClick={close}>My enquiries <ArrowRightIcon /></Link>
              <Link href={routes.saved} onClick={close}>Saved creators <ArrowRightIcon /></Link>
              <Link href={routes.settings} onClick={close}>Account settings <ArrowRightIcon /></Link>
            </>}
            <Link href={routes.devices} onClick={close}>{customer.pending ? "Approve this browser" : "Devices & recovery"} <ArrowRightIcon /></Link>
            <button type="button" className="account-logout" data-press aria-busy={busy === "Customer"} disabled={!!busy} onClick={() => void signOut("Customer")}>Sign out as customer</button>
          </section>}
          {creator.signedIn ? <section aria-label="Creator">
            <div className="account-role">
              <CameraIcon /><h3>Creator</h3>
              <span data-active="true">Signed in</span>
            </div>
            <Link className="account-primary" data-press href={creator.href} onClick={close}>{creator.label} <LinkBusy><ArrowRightIcon /></LinkBusy></Link>
            <Link href={routes.creatorSignIn} onClick={close}>Creator security <ArrowRightIcon /></Link>
            <button type="button" className="account-logout" data-press aria-busy={busy === "Creator"} disabled={!!busy} onClick={() => void signOut("Creator")}>Sign out as creator</button>
          </section> : <p className="account-note">
            Are you a creator? <Link href={routes.creatorSignIn} onClick={close}>Creator sign-in</Link>
          </p>}
          {!hasCustomer && <p className="account-note">
            Booking a creator? <button type="button" disabled={!!busy} onClick={() => { close(); customer.open(); }}>Customer sign-in</button>
          </p>}
          <p role="status">{busy ? "Signing out…" : message}</p>
        </div>
      </dialog>, document.body)}
    </>
  );
}
