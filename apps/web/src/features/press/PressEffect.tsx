"use client";

import { useEffect } from "react";

/** For a send that starts without a press, such as the last digit of a code: its button answers as if pressed. */
export function markPressed(target: Element | null | undefined) {
  document.querySelector("[data-pressed]")?.removeAttribute("data-pressed");
  target?.setAttribute("data-pressed", "");
}

/**
 * The one answer to a press: a champagne ring leaves the edge of anything marked `data-press`.
 * One element serves the whole site, only its transform and opacity move, and nothing runs between presses.
 */
export function PressEffect() {
  useEffect(() => {
    const ring = document.createElement("div");
    // As a popover it can be drawn over an open dialog too.
    ring.popover = "manual";
    ring.className = "press-ring";
    ring.setAttribute("aria-hidden", "true");
    document.body.append(ring);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let playing: Animation | undefined;

    function answer(event: MouseEvent) {
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-press]") : null;
      if (!target || target.matches(":disabled")) return;
      // A form marks all its buttons busy, and only the pressed one shows the loader.
      markPressed(target);
      if (still.matches || !ring.showPopover) return;
      const box = target.getBoundingClientRect();
      Object.assign(ring.style, {
        left: box.left + "px", top: box.top + "px", width: box.width + "px", height: box.height + "px",
        borderRadius: getComputedStyle(target).borderRadius,
      });
      playing?.cancel();
      // Shown again each time, so it sits above a dialog opened since the last press.
      ring.hidePopover();
      ring.showPopover();
      playing = ring.animate([
        { transform: "scale(1)", opacity: 0.95 },
        { transform: `scale(${(box.width + 16) / box.width}, ${(box.height + 16) / box.height})`, opacity: 0 },
      ], { duration: 480, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
      playing.onfinish = () => ring.hidePopover();
    }

    // Capture, so a handler that stops the click cannot swallow the answer to it.
    document.addEventListener("click", answer, true);
    return () => {
      document.removeEventListener("click", answer, true);
      ring.remove();
    };
  }, []);
  return null;
}
