// Flags text under 4.5:1 (3:1 for large text) on every screen, at 390 and 1440.
// Text laid over photographs is skipped. Run:  node docs/design/phase-7/check-contrast.cjs
const { chromium } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { pathToFileURL } = require('node:url');


const scan = () => {
  const rgb = (v) => { const m = v.match(/[\d.]+/g); return m ? m.map(Number) : [0, 0, 0, 0]; };
  const lum = ([r, g, b]) => [r, g, b].map((c) => { const x = c / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }).reduce((t, c, i) => t + c * [0.2126, 0.7152, 0.0722][i], 0);
  const background = (el) => {
    for (let n = el; n; n = n.parentElement) {
      const c = rgb(getComputedStyle(n).backgroundColor);
      if (c.length === 3 || c[3] > 0.6) return c.slice(0, 3);
    }
    return [17, 26, 26];
  };
  const low = [];
  for (const el of document.querySelectorAll('body *')) {
    if (el.closest('.sr,.skip,.stage,.still,[disabled],.skeleton,dialog:not([open])')) continue;
    if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    const box = el.getBoundingClientRect();
    if (!box.width || !box.height) continue;
    const s = getComputedStyle(el);
    const a = lum(rgb(s.color).slice(0, 3));
    const b = lum(background(el));
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    const large = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.66 && Number(s.fontWeight) >= 700);
    if (ratio < (large ? 3 : 4.5)) low.push(`${ratio.toFixed(2)} "${el.textContent.trim().slice(0, 40)}"`);
  }
  return [...new Set(low)];
};

async function checkContrast(directory = __dirname) {
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(directory, 'screens.js'), 'utf8'), sandbox);
  const screens = sandbox.window.FS_SCREENS.flatMap((g) => g.screens);
  const browser = await chromium.launch();
  let failures = 0;
  for (const screen of screens) {
    for (const width of [1440, 390]) {
      if (screen.only === 'mobile' && width >= 700) continue;
      const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
      const page = await context.newPage();
      const [file, query] = screen.url.split('?');
      await page.goto(pathToFileURL(path.join(directory, file)).href + (query ? `?${query}` : ''));
      for (const selector of screen.click || []) await page.click(selector);
      const low = await page.evaluate(scan);
      if (low.length) { failures += low.length; console.log(screen.id, width, low.slice(0, 6).join(' | ')); }
      await context.close();
    }
  }
  await browser.close();
  console.log(failures ? `${failures} low-contrast items` : 'No text below the contrast minimum.');
}

module.exports = checkContrast;
if (require.main === module) module.exports();
