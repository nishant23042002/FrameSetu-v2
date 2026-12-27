// Makes the picture that WhatsApp and other apps show under a shared profile link: one JPEG per creator,
// drawn by a browser from that creator's own page, so it has the same photographs, crops and fonts.
//
//   pnpm share:cards                          with the site running on http://localhost:3000
//   pnpm share:cards http://localhost:3417    or on another address
//
// Run it after adding a creator or changing cover photographs. When Creator Studio exists, its publishing
// step should produce this file instead: the website only expects it at /media/share/<slug>.jpg.
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const site = process.argv[2] ?? "http://localhost:3000";
const folder = new URL("../apps/web/public/media/share/", import.meta.url);

/** Runs in the creator's page: lays a 1200 by 630 card over it, using what the page already shows. */
async function drawCard() {
  const text = (selector) => document.querySelector(selector)?.textContent.trim() ?? "";
  const add = (parent, tag, css, content) => {
    const element = parent.appendChild(document.createElement(tag));
    element.style.cssText = css;
    if (content) element.textContent = content;
    return element;
  };

  const name = text("main h1");
  const photos = [...document.querySelectorAll(".cover-frame img")];
  const card = add(document.body, "div", "position:fixed;inset:0;z-index:2147483647;display:flex;gap:6px;overflow:hidden;background:#0e0e10;color:#fff;font-family:var(--font-sans)");
  const drawn = photos.map((photo) => {
    const copy = add(card, "img", `flex:1;width:0;height:100%;object-fit:cover;object-position:${photo.style.objectPosition}`);
    copy.src = photo.src;
    return copy;
  });
  add(card, "div", "position:absolute;inset:0;background:linear-gradient(180deg,rgb(8 8 10/.55),transparent 26%,transparent 46%,rgb(8 8 10/.93))");

  const logo = add(card, "img", "position:absolute;top:42px;left:52px;width:auto;height:40px");
  logo.src = "/brand/framesetu-wordmark-dark.svg";

  const words = add(card, "div", "position:absolute;right:52px;bottom:46px;left:52px;display:grid;justify-items:start");
  if (document.querySelector(".profile-sample")) {
    add(words, "p", "margin:0 0 20px;padding:9px 20px;border:1px solid rgb(255 255 255/.3);border-radius:999px;background:rgb(8 8 10/.7);font-size:21px;font-weight:600", "Sample profile · Stock photos");
  }
  add(words, "p", `margin:0;font:600 ${name.length > 30 ? 60 : 88}px/1.04 var(--font-display);letter-spacing:-.035em;text-wrap:balance`, name);
  add(words, "p", "margin:16px 0 0;font-size:32px;color:rgb(255 255 255/.86)", text(".cover-craft"));

  await Promise.all([...drawn, logo].map((image) => image.decode()));
  await document.fonts.ready;
}

await mkdir(folder, { recursive: true });
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto(`${site}/creators`, { waitUntil: "networkidle" });
  const paths = await page.locator('main a[href^="/creators/"]').evaluateAll((links) =>
    [...new Set(links.map((link) => new URL(link.href).pathname))]);
  if (!paths.length) throw new Error(`No creators found at ${site}/creators`);

  for (const path of paths) {
    await page.goto(`${site}${path}`, { waitUntil: "networkidle" });
    await page.evaluate(drawCard);
    const file = `${path.split("/").pop()}.jpg`;
    await page.screenshot({ path: fileURLToPath(new URL(file, folder)), type: "jpeg", quality: 80 });
    console.log(`share card: ${file}`);
  }
} finally {
  await browser.close();
}
