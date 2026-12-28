"use client";

import { createContext, createElement, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useCustomer } from "../customer/CustomerAccess";
import { creators } from "./creators";

import { selectionLimit } from "./limits";

const key = "framesetu:shortlist";
export { selectionLimit };
type Shortlist = { saved: string[]; selected: string[] };

function readSaved(): Shortlist {
  const value: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
  // Older bookmarks were stored as a plain array of slugs.
  const data = Array.isArray(value) ? { saved: value, selected: [] } : value as Partial<Shortlist>;
  if (!Array.isArray(data?.saved)) throw new Error("Invalid saved list");
  const saved = [...new Set(data.saved.filter((slug) => typeof slug === "string" && slug.length > 0))];
  const selected = Array.isArray(data.selected)
    ? [...new Set(data.selected.filter((slug) => saved.includes(slug) && creators.some((creator) => creator.slug === slug)))]
      .slice(0, selectionLimit)
    : [];
  return { saved, selected };
}

const empty: Shortlist = { saved: [], selected: [] };
type Change = { action: "save"; profiles: string[] } | { action: "remove"; profile: string };
type Account = Shortlist & { scope: string };

async function sync(body: { action: "list" } | (Change & { scope: string }), signal?: AbortSignal) {
  const response = await fetch("/api/v1/customer/saved", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body), cache: "no-store", signal,
  });
  if (!response.ok) throw new Error("Saved creators unavailable");
  return await response.json() as Pick<Account, "saved" | "scope">;
}

function useSavedLists() {
  const { signedIn, sessionReady } = useCustomer();
  const [guest, setGuest] = useState<Shortlist>();
  const [account, setAccount] = useState<Account>();
  const [guestError, setGuestError] = useState(false);
  const [accountError, setAccountError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [reload, setReload] = useState(0);
  const pending = useRef<AbortController | null>(null);

  useEffect(() => {
    function refresh() {
      try {
        setGuest(readSaved());
        setGuestError(false);
      } catch {
        setGuestError(true);
      }
    }
    refresh();
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);

  useEffect(() => {
    setAccount(undefined);
    setAccountError(false);
    setBusy(false);
    if (!signedIn) return;
    const controller = new AbortController();
    let revision = 0;
    const refresh = () => {
      if (pending.current) return;
      const current = ++revision;
      void sync({ action: "list" }, controller.signal).then((next) => {
        if (controller.signal.aborted || current !== revision || pending.current) return;
        setAccount((old) => ({
          ...next, selected: old?.scope === next.scope ? old.selected.filter((slug) => next.saved.includes(slug)) : [],
        }));
        setAccountError(false);
      }).catch(() => {
        if (!controller.signal.aborted && current === revision && !pending.current) {
          setAccount(undefined);
          setAccountError(true);
        }
      });
    };
    refresh();
    window.addEventListener("focus", refresh);
    return () => {
      window.removeEventListener("focus", refresh);
      controller.abort();
      pending.current?.abort();
      pending.current = null;
    };
  }, [signedIn, reload]);

  const list = signedIn ? account : guest;
  const ready = sessionReady && !!list;
  const error = signedIn ? accountError : guestError;
  const importable = signedIn && account ? (guest?.saved ?? []).filter((slug) =>
    !account.saved.includes(slug) && creators.some((creator) => creator.slug === slug)) : [];

  async function change(action: Change) {
    if (!account || pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    try {
      const result = await sync({ ...action, scope: account.scope }, controller.signal);
      if (controller.signal.aborted) return;
      setAccount((old) => old?.scope === result.scope
        ? { ...result, selected: old.selected.filter((slug) => result.saved.includes(slug)) } : old);
      setAccountError(false);
    } catch {
      if (!controller.signal.aborted) setAccountError(true);
    } finally {
      if (pending.current === controller) {
        pending.current = null;
        setBusy(false);
      }
    }
  }

  function updateGuest(update: (current: Shortlist) => Shortlist) {
    try {
      const next = update(readSaved());
      localStorage.setItem(key, JSON.stringify(next));
      setGuest(next);
      setGuestError(false);
    } catch {
      setGuestError(true);
    }
  }

  function toggle(slug: string) {
    if (!ready) return;
    if (signedIn) {
      void change(account?.saved.includes(slug) ? { action: "remove", profile: slug } : { action: "save", profiles: [slug] });
      return;
    }
    updateGuest(({ saved, selected }) => saved.includes(slug)
      ? { saved: saved.filter((item) => item !== slug), selected: selected.filter((item) => item !== slug) }
      : { saved: [...saved, slug], selected });
  }

  function select(slug?: string) {
    if (!ready) return;
    function update(current: Shortlist) {
      if (!slug) return [];
      if (current.selected.includes(slug)) return current.selected.filter((id) => id !== slug);
      if (!current.saved.includes(slug) || current.selected.length >= selectionLimit) return current.selected;
      return [...current.selected, slug];
    }
    if (signedIn) setAccount((old) => old && { ...old, selected: update(old) });
    else updateGuest((old) => ({ ...old, selected: update(old) }));
  }

  return {
    ...(ready && list ? list : empty), toggle, select, clearSelection: () => select(), ready, error, busy, signedIn, importable,
    retry: () => setReload((value) => value + 1),
    importGuest: () => change({ action: "save", profiles: importable }),
  };
}

const Saved = createContext<ReturnType<typeof useSavedLists> | null>(null);

export function ShortlistProvider({ children }: { children: ReactNode }) {
  return createElement(Saved.Provider, { value: useSavedLists() }, children);
}

export function useShortlist() {
  const list = useContext(Saved);
  if (!list) throw new Error("Missing shortlist provider");
  return list;
}
