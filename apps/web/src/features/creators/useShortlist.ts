import { useEffect, useState } from "react";
import { creators } from "./creators";

const key = "framesetu:shortlist";

import { selectionLimit } from "./limits";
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

/** Guest saves belong to this browser. Only public profile IDs are stored. */
export function useShortlist() {
  const [list, setList] = useState<Shortlist>({ saved: [], selected: [] });
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    function refresh() {
      try {
        setList(readSaved());
        setError(false);
      } catch {
        setError(true);
      }
      setReady(true);
    }
    refresh();
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);

  function update(change: (current: Shortlist) => Shortlist) {
    try {
      const next = change(readSaved());
      localStorage.setItem(key, JSON.stringify(next));
      setList(next);
      setError(false);
    } catch {
      setError(true);
    }
  }

  function toggle(slug: string) {
    update(({ saved, selected }) => saved.includes(slug)
      ? { saved: saved.filter((item) => item !== slug), selected: selected.filter((item) => item !== slug) }
      : { saved: [...saved, slug], selected });
  }

  function select(slug: string) {
    update(({ saved, selected }) => {
      if (selected.includes(slug)) return { saved, selected: selected.filter((id) => id !== slug) };
      if (!saved.includes(slug) || selected.length >= selectionLimit) return { saved, selected };
      return { saved, selected: [...selected, slug] };
    });
  }

  return { ...list, toggle, select, clearSelection: () => update((current) => ({ ...current, selected: [] })), error, ready };
}
