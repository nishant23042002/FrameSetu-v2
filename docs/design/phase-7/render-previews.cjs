// Exports 1440 and 390 previews of every Phase 7 screen. Checks layout at six widths,
// and again at 320 with all text one and a half times larger.
// Run from the repository root:  node docs/design/phase-7/render-previews.cjs
const { chromium } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { pathToFileURL } = require('node:url');


const fileURL = (directory, rel) => {
  const [file, query] = rel.split('?');
  return pathToFileURL(path.join(directory, file)).href + (query ? `?${query}` : '');
};
const sizes = [[1440, 900], [1280, 800], [910, 800], [768, 1024], [390, 844], [320, 700]];

const inspect = () => {
  const vw = document.documentElement.clientWidth;
  const skip = '.sr,.skip,.who-name,.menu nav,.toast,.join,.stage';
  const name = (el) => `${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]} "${(el.textContent || '').trim().slice(0, 40)}"`;
  const problems = [];
  if (document.documentElement.scrollWidth > vw + 1) problems.push(`sideways scroll ${document.documentElement.scrollWidth} > ${vw}`);
  for (const el of document.querySelectorAll('body *')) {
    if (el.closest(skip) || el.closest('dialog:not([open])')) continue;
    // on narrow screens the column headings are kept for screen readers only
    if (el.closest('thead') && getComputedStyle(el.closest('thead')).position === 'absolute') continue;
    const box = el.getBoundingClientRect();
    if (!box.width || !box.height) continue;
    if (box.right > vw + 1 || box.left < -1) problems.push(`outside viewport: ${name(el)}`);
    const style = getComputedStyle(el);
    const ownText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (ownText && style.display !== 'inline' && !['SELECT', 'OPTION', 'INPUT'].includes(el.tagName) && el.scrollWidth > el.clientWidth + 1) problems.push(`text wider than box: ${name(el)}`);
  }
  for (const img of document.images) if (img.getAttribute('src') && (!img.complete || !img.naturalWidth)) problems.push(`broken image: ${img.getAttribute('src')}`);
  return [...new Set(problems)].slice(0, 8);
};

// text-only enlargement, the way a phone's font size setting behaves
const enlarge = (factor) => {
  const all = [...document.querySelectorAll('body, body *')];
  const before = all.map((el) => parseFloat(getComputedStyle(el).fontSize));
  all.forEach((el, i) => { el.style.fontSize = `${before[i] * factor}px`; });
};

async function render(directory = __dirname) {
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(directory, 'screens.js'), 'utf8'), sandbox);
  const screens = sandbox.window.FS_SCREENS.flatMap((g) => g.screens);
  const out = path.join(directory, 'previews');
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const report = [];
  for (const screen of screens) {
    const variants = screen.text ? [[screen.width, 700, screen.text]] : [...sizes, [320, 700, 1.5], [320, 700, 2]];
    for (const [width, height, text] of variants) {
      const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
      await page.goto(fileURL(directory, screen.url), { waitUntil: 'load' });
      await page.waitForTimeout(80);
      for (const selector of screen.click || []) await page.click(selector);
      if (text) await page.evaluate(enlarge, text);
      const problems = [...await page.evaluate(inspect), ...errors.map((e) => `error: ${e}`)];
      if (problems.length) report.push({ screen: screen.id, width: text ? `${width} large text` : width, problems });

      if (screen.text || (!text && (width === 1440 || width === 390))) {
        const file = path.join(out, `${screen.id}-${width}.jpg`);
        const options = { path: file, type: 'jpeg', quality: 82 };
        if (!screen.shot || screen.shot === 'page') {
          await page.evaluate(() => {
            for (const el of document.querySelectorAll('.pick-bar')) el.style.position = 'static';
            for (const el of document.querySelectorAll('.tray,.action-bar')) {
              if (getComputedStyle(el).display === 'none') continue;
              el.style.position = 'absolute';
              el.style.bottom = 'auto';
              el.style.top = `${document.documentElement.scrollHeight - el.offsetHeight}px`;
            }
          });
          await page.screenshot({ ...options, fullPage: true });
        }
        else if (screen.shot === 'view') await page.screenshot(options);
        else await page.locator(screen.shot).screenshot(options);
      }
      await context.close();
    }
  }
  await browser.close();
  console.log(`${screens.length} screens checked`);
  console.log(report.length ? JSON.stringify(report, null, 1) : 'No layout, image or script problems found.');
}

module.exports = render;
if (require.main === module) module.exports();
