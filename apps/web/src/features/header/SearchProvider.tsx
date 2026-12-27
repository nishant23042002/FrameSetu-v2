"use client";

import { createContext, lazy, startTransition, Suspense, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { copy, links, popular, routes, suggestions } from "./content";

export const loadPalette = () => import("./SearchPalette");
const SearchPalette = lazy(() => loadPalette().then((module) => ({ default: module.SearchPalette })));

type OpenSearch = (instant: boolean, from?: HTMLElement | null, query?: string) => void;
const SearchContext = createContext<OpenSearch | null>(null);

export function useSearch() {
  const open = useContext(SearchContext);
  if (!open) throw new Error("Search controls require a SearchProvider.");
  return open;
}

export function SearchProvider({ children }: { children: ReactNode }) {
  const [palette, setPalette] = useState<{ instant: boolean; query: string } | null>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  const open = useCallback<OpenSearch>((instant, from, query = "") => {
    lastFocus.current = from ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    startTransition(() => setPalette({ instant, query }));
  }, []);

  const close = useCallback(() => {
    // Release the native modal's focus trap before returning focus to its opener.
    flushSync(() => setPalette(null));
    if (lastFocus.current?.isConnected) lastFocus.current.focus({ preventScroll: true });
  }, []);

  return (
    <SearchContext.Provider value={open}>
      {children}
      {palette && (
        <Suspense fallback={null}>
          <SearchPalette
            instant={palette.instant}
            initialQuery={palette.query}
            copy={copy}
            suggestions={suggestions}
            popular={popular}
            jump={links}
            searchHref={routes.creators}
            onClose={close}
          />
        </Suspense>
      )}
    </SearchContext.Provider>
  );
}
