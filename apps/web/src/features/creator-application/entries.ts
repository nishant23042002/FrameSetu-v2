function calm() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

/** Focuses a field and brings it to the middle. A card is only scrolled to, so a phone keeps its keyboard down. */
export function goTo(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  const card = target.classList.contains("apply-entry");
  if (!card) target.focus({ preventScroll: true });
  target.scrollIntoView({ block: card ? "start" : "center", behavior: calm() });
}

/** With a mouse the cursor goes straight to a new card's first field. By touch the card is only brought into view. */
export function firstStop(field: string, card: string) {
  return window.matchMedia("(pointer: fine)").matches ? field : card;
}
