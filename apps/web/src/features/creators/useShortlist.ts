import { useEffect, useState } from "react";
import { creators } from "./creators";

const key = "framesetu:shortlist";

function readSaved() {
  const value: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
  return Array.isArray(value) ? creators.filter(({ slug }) => value.includes(slug)).map(({ slug }) => slug) : [];
}

/** Guest saves belong to this browser. Only public profile IDs are stored. */
export function useShortlist() {
  const [saved, setSaved] = useState<string[]>([]);
  const [error, setError] = useState(false);

  useEffect(() => {
    function refresh() {
      try {
        setSaved(readSaved());
        setError(false);
      } catch {
        setError(true);
      }
    }
    refresh();
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);

  function toggle(slug: string) {
    try {
      const current = readSaved();
      const next = current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug];
      localStorage.setItem(key, JSON.stringify(next));
      setSaved(next);
      setError(false);
    } catch {
      setError(true);
    }
  }

  return { saved, toggle, error };
}
