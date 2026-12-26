// Run from the repository root with node docs/design/phase-8/check-journeys.cjs.
const { chromium } = require('@playwright/test');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const fs = require('node:fs');
const vm = require('node:vm');
const scope = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'screens.js'), 'utf8'), scope);
const base = pathToFileURL(__dirname + path.sep);
const url = rel => new URL(rel, base).href;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  page.setDefaultTimeout(4000);
  const errors = [];
  const failed = [];
  let checks = 0;
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  const check = (name, ok) => { checks++; if (!ok) failed.push(name); };
  const open = rel => page.goto(url(rel));
  const field = name => page.locator('[name=' + name + ']');
  const submit = () => page.locator('form [type=submit]').click();
  const text = () => page.locator('main').innerText();
  try {
    await open('../phase-3/homepage.html');
    await page.locator('.menu summary').click();
    await page.locator('.menu a[href$="page=story"]').click();
    check('the story includes the three founders', await page.locator('.founders li').count() === 3);
    check('no sample person is presented as a founder', await page.locator('.founders img').count() === 0);
    await page.locator('.guide-nav a[href$="page=trust"]').click();
    check('review eligibility includes completion', /completed/.test(await text()));
    await page.locator('.guide-nav a[href$="page=help"]').click();
    await page.locator('summary').first().focus();
    await page.keyboard.press('Enter');
    check('help works with a keyboard', await page.locator('details[open]').count() === 1);
    await page.locator('aside a[href$="page=contact"]').click();
    check('help leads to the support form', await field('topic').isVisible());
    await open('../phase-4/creator.html?id=ganesh');
    await page.locator('a[href*="kind=profile"]').click();
    check('profile report identifies the right studio', /Shree Ganesh/.test(await field('target').inputValue()));
    await open('../phase-4/project.html?id=shoreline&n=0');
    await page.locator('[data-go="1"]').click();
    await page.locator('[data-report-work]').click();
    check('the selected image is the report target', /Laughter on the shoreline/.test(await field('target').inputValue()));
    check('contact is optional', !(await field('phone').isVisible()) && !(await field('follow').isChecked()));
    await submit();
    check('missing reason gets focus', await field('reason').evaluate(el => el === document.activeElement));
    await field('reason').selectOption('Image used without permission');
    check('rights reports show urgent guidance', await page.locator('[data-urgent]').isVisible());
    await field('evidence').setInputFiles({ name: 'sample.txt', mimeType: 'text/plain', buffer: Buffer.from('sample') });
    await submit();
    check('invalid evidence stops submission', /JPG/.test(await text()));
    await field('evidence').setInputFiles([]);
    await field('follow').check();
    await field('phone').fill('123');
    await submit();
    check('callback needs a valid number', /10-digit/.test(await text()));
    await field('follow').uncheck();
    check('opting out clears the number', await field('phone').inputValue() === '');
    await submit();
    check('an anonymous report has a reference', /RP-DEMO-31/.test(await text()) && /without sharing/.test(await text()));
    check('confirmation gets focus', await page.locator('.case-result h2').evaluate(el => el === document.activeElement));
    await open('guide.html?page=contact&topic=privacy');
    await field('detail').fill('Sample request');
    await field('phone').fill('9000000000');
    await submit();
    check('a privacy request needs a specific action', await field('right').evaluate(el => el === document.activeElement));
    check('access, correction and deletion are offered', await field('right').locator('option').count() === 4);
    await field('right').selectOption({ label: 'Correct my information' });
    await submit();
    check('identity verification precedes a change', /verify your identity/.test(await text()));
    await open('guide.html?page=contact&topic=recovery&state=offline');
    await field('detail').fill('Sample recovery');
    await field('phone').fill('9000000000');
    await submit();
    check('offline failure preserves input', /offline/.test(await text()) && await field('detail').inputValue() === 'Sample recovery');
    await submit();
    check('retry creates one sample recovery case', /RC-DEMO-21/.test(await text()) && await page.locator('form').count() === 0);
    check('no number in the address', !page.url().includes('9000000000'));
    await open('../phase-5/enquiry.html?ref=FS-DEMO-1042&open=support');
    await page.locator('#support a.btn-gold').click();
    check('customer support keeps the enquiry reference', await field('reference').inputValue() === 'FS-DEMO-1042');
    await open('../phase-6/billing.html?state=checking');
    await page.locator('main [data-help]').first().click();
    await page.locator('#help a.btn-gold').click();
    check('billing help carries the topic', await field('topic').inputValue() === 'billing');
    await open('index.html');
    const links = await page.locator('a[href]').evaluateAll(els => els.map(el => el.href));
    check('all board and preview files exist', links.every(href => fs.existsSync(require('node:url').fileURLToPath(href))));
    const exceptions = scope.window.FS_EXCEPTIONS.flatMap(([, items]) => items);
    for (const [name, rel] of exceptions) {
      const fresh = await browser.newPage({ viewport: { width: 390, height: 844 } });
      fresh.on('pageerror', error => errors.push(error.message));
      await fresh.goto(url('../phase-' + rel));
      const state = await fresh.evaluate(() => ({
        loaded: Boolean(document.querySelector('main')?.innerText.trim()),
        actions: [...document.querySelectorAll('main a,main button,dialog[open] button,dialog[open] a')].some(el => el.getBoundingClientRect().width && !el.disabled),
        fits: document.documentElement.scrollWidth <= innerWidth + 1,
      }));
      check(name, state.loaded && state.fits && (state.actions || name === 'Results loading'));
      await fresh.close();
    }
  } finally {
    await browser.close();
  }
  console.log(checks - failed.length + '/' + checks + ' passed');
  console.log(failed.length ? failed : 'All journeys and exception links passed.');
  console.log(errors.length ? errors : 'No browser errors.');
  process.exitCode = failed.length || errors.length ? 1 : 0;
})();
