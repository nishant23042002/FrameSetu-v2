"use client";

import { useLayoutEffect, useSyncExternalStore, type MouseEvent } from "react";
import { paintBrowserBar, PALETTE_STORAGE_KEY, THEME_STORAGE_KEY, TYPE_PAIRINGS, TYPE_STORAGE_KEY, type Palette, type Theme } from "../header/theme";
import { spreadFrom } from "../header/ThemeToggle";

type TypeChoice = "current" | (typeof TYPE_PAIRINGS)[number];

const root = () => document.documentElement;

function setTheme(theme: Theme) {
  root().setAttribute("data-theme", theme);
  paintBrowserBar();
}

function setPalette(palette: Palette) {
  if (palette === "classic") root().setAttribute("data-palette", palette);
  else root().removeAttribute("data-palette");
  paintBrowserBar();
}

function setType(type: TypeChoice) {
  if (type === "current") root().removeAttribute("data-type");
  else root().setAttribute("data-type", type);
  // Lay the page out so the new faces start loading, then wait for them (briefly) so the change reveals the
  // finished type rather than a fallback.
  void document.body.offsetHeight;
  return Promise.race([document.fonts.ready, new Promise((done) => setTimeout(done, 1500))]);
}

function remember(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* private mode: the choice lasts for this visit only */
  }
}

/** The attributes on <html> are the truth: the header menu's switch changes them too. */
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(root(), { attributes: true, attributeFilter: ["data-theme", "data-palette", "data-type"] });
  return () => observer.disconnect();
}

const read = () =>
  `${root().getAttribute("data-theme") === "dark" ? "dark" : "light"} ${root().getAttribute("data-palette") === "classic" ? "classic" : "silver"} ${root().getAttribute("data-type") ?? "current"}`;

const palettes = [
  { value: "silver", label: "Silver Print", dots: ["#0e0e10", "#a1201c"] },
  { value: "classic", label: "Classic", dots: ["#80532d", "#f2a65e"] },
] as const;

/** Each name is written in its own headline face. */
const types: ReadonlyArray<{ value: TypeChoice; label: string; face: string }> = [
  { value: "current", label: "Current", face: "var(--font-bricolage)" },
  { value: "anek", label: "Anek", face: "var(--font-anek)" },
];

const modes = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
] as const;

/** A button in the bottom-left corner that switches fonts, colours and light or dark, on every page and screen size. */
export function AppearanceSwitcher() {
  const [theme, palette, type] = useSyncExternalStore(subscribe, read, () => "light silver current").split(" ");

  // In development React's Strict Mode remount clears attributes the inline script set; put them back.
  useLayoutEffect(() => {
    try {
      const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === "dark" || savedTheme === "light") setTheme(savedTheme);
      if (localStorage.getItem(PALETTE_STORAGE_KEY) === "classic") setPalette("classic");
      const savedType = TYPE_PAIRINGS.find((name) => name === localStorage.getItem(TYPE_STORAGE_KEY));
      if (savedType) void setType(savedType);
    } catch {
      /* storage blocked: the defaults stand */
    }
  }, []);

  function choose(event: MouseEvent<HTMLButtonElement>, key: string, value: string, apply: () => unknown) {
    remember(key, value);
    spreadFrom(event.currentTarget, apply);
  }

  return (
    <>
      <button type="button" className="appearance-trigger" popoverTarget="appearance" aria-label="Appearance">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" stroke="none" />
        </svg>
      </button>
      <div id="appearance" popover="auto" className="appearance-panel" role="dialog" aria-label="Appearance">
        <p>Fonts</p>
        <div className="appearance-row" role="group" aria-label="Fonts">
          {types.map(({ value, label, face }) => (
            <button
              key={value}
              type="button"
              aria-pressed={type === value}
              style={{ fontFamily: face }}
              onClick={(event) => choose(event, TYPE_STORAGE_KEY, value, () => setType(value))}
            >
              {label}
            </button>
          ))}
        </div>
        <p>Colours</p>
        <div className="appearance-row" role="group" aria-label="Colours">
          {palettes.map(({ value, label, dots }) => (
            <button
              key={value}
              type="button"
              aria-pressed={palette === value}
              onClick={(event) => choose(event, PALETTE_STORAGE_KEY, value, () => setPalette(value))}
            >
              <span aria-hidden="true">
                {dots.map((dot) => (
                  <i key={dot} style={{ background: dot }} />
                ))}
              </span>
              {label}
            </button>
          ))}
        </div>
        <p>Mode</p>
        <div className="appearance-row" role="group" aria-label="Mode">
          {modes.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={theme === value}
              onClick={(event) => choose(event, THEME_STORAGE_KEY, value, () => setTheme(value))}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
