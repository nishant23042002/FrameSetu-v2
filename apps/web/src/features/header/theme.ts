import { showcase } from "../../showcase";

/**
 * Theme handling shared by the inline head script and the toggle button.
 * Light Editorial is the default (owner's decision 2026-12-20: always start light, remember the
 * visitor's choice). The choice is stored in localStorage, not a cookie, so every page stays
 * cacheable. The inline script sets data-theme before the first paint, so there is no flash.
 */
export const THEME_STORAGE_KEY = "fs-theme";
/** Silver Print is the default; "classic" is the palette it replaced (features/appearance). */
export const PALETTE_STORAGE_KEY = "fs-palette";
/** The shortlisted alternative fonts (features/appearance); without a choice the site keeps its current ones. */
export const TYPE_STORAGE_KEY = "fs-type";
export const TYPE_PAIRINGS = ["anek"] as const;
export const THEME_COLOR = { light: "#F7F7F6", dark: "#151619" } as const;
const CLASSIC_LIGHT_COLOR = "#FAF9F6";

export type Theme = "light" | "dark";
export type Palette = "silver" | "classic";

/** Keeps the phone's browser bar in step with the attributes on <html>. */
export function paintBrowserBar() {
  const root = document.documentElement;
  const light = root.getAttribute("data-palette") === "classic" ? CLASSIC_LIGHT_COLOR : THEME_COLOR.light;
  const color = root.getAttribute("data-theme") === "dark" ? THEME_COLOR.dark : light;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", color);
}

/** Runs in <head> while the HTML is parsed. Must stay tiny and dependency free. */
export const THEME_SCRIPT = `(function(){try{var d=document.documentElement,t=localStorage.getItem("${THEME_STORAGE_KEY}"),p=${showcase ? "null" : 'localStorage.getItem("' + PALETTE_STORAGE_KEY + '")'},f=${showcase ? "null" : 'localStorage.getItem("' + TYPE_STORAGE_KEY + '")'};if(t==="dark"||t==="light")d.setAttribute("data-theme",t);if(p==="classic")d.setAttribute("data-palette",p);if(${JSON.stringify(TYPE_PAIRINGS)}.indexOf(f)>-1)d.setAttribute("data-type",f);if(t||p)document.addEventListener("DOMContentLoaded",function(){var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content",t==="dark"?"${THEME_COLOR.dark}":p==="classic"?"${CLASSIC_LIGHT_COLOR}":"${THEME_COLOR.light}")})}catch(e){}})();`;
