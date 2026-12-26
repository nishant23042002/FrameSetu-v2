// Design review helper: re-exports home-1440.png and home-390.png and checks
// every review width for sideways scrolling. Run from the repository root:
//   node docs/design/phase-3/render-previews.cjs
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium } = require('@playwright/test');

(async () => {
  const url = pathToFileURL(path.join(__dirname, 'homepage.html')).href;
  const browser = await chromium.launch();
  for (const width of [1440, 1280, 910, 768, 390, 320]) {
    const mobile = width < 500;
    const context = await browser.newContext({
      viewport: { width, height: mobile ? 844 : 900 },
      isMobile: mobile,
      hasTouch: mobile,
    });
    const page = await context.newPage();
    await page.goto(url, { waitUntil: 'load' });
    await page.evaluate(() => Promise.all([...document.images].map((image) => image.decode())));
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    console.log(`${width}px: ${overflow ? `scrolls sideways by ${overflow}px` : 'ok'}`);
    if (width === 1440 || width === 390) {
      await page.screenshot({ path: path.join(__dirname, `home-${width}.png`), fullPage: true });
    }
    await context.close();
  }
  await browser.close();
})();
