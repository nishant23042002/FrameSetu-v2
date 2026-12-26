// Walks the Phase 4 review journeys in a real browser. Nothing is sent anywhere.
// Run from the repository root:  node docs/design/phase-4/check-journeys.cjs
const { chromium } = require('@playwright/test');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const url = (rel) => {
  const [file, query] = rel.split('?');
  return pathToFileURL(path.join(__dirname, file)).href + (query ? `?${query}` : '');
};
const results = [];
const errors = [];
const check = (name, ok, detail = '') => results.push({ name, ok: Boolean(ok), detail });

(async () => {
  const browser = await chromium.launch();
  const open = async (rel, width = 390, height = 844) => {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(url(rel));
    return page;
  };
  const title = (page) => page.locator('[data-title]').first().innerText();
  const names = (page) => page.locator('[data-results] .ccard h3').allInnerTexts();

  // 1. typed search
  const home = await open('../phase-3/homepage.html');
  await home.locator('input[name=q]').fill('Candid wedding photography');
  await home.locator('select[name=town]').selectOption('Roha');
  await home.locator('.search button').click();
  check('home search finds the right creator in Roha', (await names(home)).join() === 'Mira & Co.');
  await home.locator('.ccard h3 a').first().click();
  await home.locator('.action-bar [data-quote]').click();
  await home.getByRole('button', { name: 'Continue to details' }).click();
  check('profile enquiry keeps the searched town', await home.locator('#town').inputValue() === 'Roha');
  await home.goto(url('../phase-3/homepage.html'));
  await home.locator('[data-save=saanjh]').click();
  await home.locator('.menu summary').click();
  await home.locator('.menu a[href$="shortlist.html"]').click();
  check('home saves appear in the shortlist', /Saanjh Studio/.test(await home.locator('main').innerText()));
  await home.goto(url('../phase-3/homepage.html'));
  await home.locator('.work h3 a').first().click();
  check('gallery opens the corresponding photograph', (await title(home)) === 'Laughter on the shoreline');
  await home.locator('[data-back]').click();
  await home.locator('#join a.btn-gold').click();
  check('creator invitation opens the joining page', /phase-6\/join\.html/.test(home.url()));
  let page = await open('discover.html');
  await page.locator('input[name=q]').fill('candid wedding photographer in roha');
  await page.locator('input[name=q]').press('Enter');
  check('typed search keeps service, style and town', /service=photo\.wedding/.test(page.url()) && /style=Candid/.test(page.url()) && /town=Roha/.test(page.url()), page.url().split('?')[1]);
  check('style match needs linked work', (await names(page)).join() === 'Mira & Co.', (await names(page)).join(', '));

  await page.locator('input[name=q]').fill('makeup classes');
  await page.locator('input[name=q]').press('Enter');
  check('"makeup classes" means training', /service=makeup\.training/.test(page.url()));

  await page.locator('input[name=q]').fill('salon');
  await page.locator('input[name=q]').press('Enter');
  check('salon search shows Coming Soon', /Coming Soon/.test(await page.locator('[data-results]').innerText()));

  await page.locator('input[name=q]').fill('brid');
  await page.locator('input[name=q]').press('ArrowDown');
  await page.locator('input[name=q]').press('Enter');
  await page.waitForLoadState();
  check('suggestion works from the keyboard', /service=makeup\.bridal/.test(page.url()), page.url().split('?')[1]);

  // 2. town picker aliases
  page = await open('discover.html?open=town');
  const pick = async (text) => { await page.locator('#town input').fill(text); return (await page.locator('#town [data-choose]').allInnerTexts()).join(' | ').replace(/\n/g, ' '); };
  check('Alibaug finds Alibag', /^Alibag/.test(await pick('alibaug')));
  check('रोहा finds Roha', /^Roha/.test(await pick('रोहा')));
  check('Khed asks for the district', /Khed, Raigad.*Khed, Ratnagiri/.test(await pick('khed')));

  // 3. work sample to creator to package
  page = await open('style.html?style=Candid');
  await page.locator('.tile h3 a', { hasText: 'Green bangles' }).click();
  check('work sample opens that image', (await title(page)) === 'Green bangles, red silk', await title(page));
  await page.getByRole('link', { name: 'View profile and packages' }).click();
  check('project leads to its creator', (await page.locator('h1').innerText()) === 'Mira & Co.');
  await page.getByRole('link', { name: 'Wedding day coverage' }).click();
  check('creator leads to a package', (await page.locator('h1').innerText()) === 'Wedding day coverage');
  await page.locator('.action-bar a.btn-gold').click();
  check('package enquiry keeps creator, service and package', await page.locator('#svc-mira').inputValue() === 'photo.wedding' && /Wedding day coverage/.test(await page.locator('main').innerText()));

  // 4. return to the same place in the results
  page = await open('discover.html?town=Raigad', 390, 700);
  await page.locator('.ccard h3 a', { hasText: 'Katha Films' }).scrollIntoViewIfNeeded();
  await page.locator('.ccard h3 a', { hasText: 'Katha Films' }).click();
  await page.locator('.tile h3 a').first().click();
  await page.getByRole('link', { name: 'Back to the profile' }).click();
  await page.waitForLoadState('load');
  check('project goes back to the profile', /creator\.html\?id=katha/.test(page.url()));
  const y = await page.evaluate(() => window.scrollY);
  check('and to the same scroll position', y > 200, `scrollY ${y}`);

  // 5. compare up to three, as a guest
  page = await open('discover.html?service=photo.wedding&town=Roha', 1280, 800);
  for (const id of ['mira', 'ganesh', 'saanjh']) await page.locator(`.ccard [data-pick="${id}"]`).click();
  check('tray counts three', /3 of 3/.test(await page.locator('.tray').innerText()));
  await page.goto(url('discover.html?service=makeup.bridal&town=Raigad'));
  await page.locator('.ccard [data-pick="aabha"]').click();
  check('a fourth is refused with a reason', /up to three/.test(await page.locator('.toast').innerText()) && /3 of 3/.test(await page.locator('.tray').innerText()));
  await page.locator('.tray a', { hasText: 'Compare' }).click();
  check('compare shows three creators', (await page.locator('.cmp-head h3').count()) === 3);
  check('compare groups the shared service', (await page.locator('[data-compare] h2', { hasText: 'Wedding Photography' }).count()) === 1);
  await page.locator('[data-drop="saanjh"]').click();
  check('removing keeps the other two', (await page.locator('.cmp-head h3').count()) === 2);

  page = await open('compare.html?ids=mira,katha,aabha');
  check('different services are not priced side by side', /No service in common/.test(await page.locator('[data-compare]').innerText()));

  // 6. save, then the saved list
  page = await open('discover.html');
  await page.locator('.ccard [data-save="katha"]').click();
  await page.goto(url('shortlist.html'));
  check('saved creator is listed', /Katha Films/.test(await page.locator('[data-list]').innerText()));
  check('one selected cannot be compared', await page.getByRole('button', { name: 'Compare selected' }).isDisabled());
  await page.locator('[data-remove="katha"]').click();
  check('remove leaves the empty state', /Nothing saved yet/.test(await page.locator('[data-list]').innerText()));

  // 7. filter mismatch is different from a missing service
  const kind = async (rel) => { const p = await open(rel); return p.locator('[data-empty]').getAttribute('data-empty'); };
  check('filters: offers to relax', (await kind('discover.html?service=photo.wedding&town=Roha&style=Candid&max=10000')) === 'filtered');
  check('missing service: offers a request', (await kind('discover.html?service=film.wedding&town=Pen')) === 'service');
  check('missing town: offers a request', (await kind('discover.html?town=Karjat')) === 'town');
  check('failed search: retry only', (await kind('discover.html?state=error')) === 'error');

  page = await open('discover.html?service=photo.wedding&town=Roha&style=Candid&max=10000');
  await page.getByRole('button', { name: /Remove budget limit/ }).click();
  check('relaxing a filter brings results back', (await names(page)).length === 1);

  // 8. filters on a phone
  page = await open('discover.html?service=photo.wedding&town=Roha');
  await page.locator('[data-filter-open]').click();
  await page.locator('#filters input[data-key=style][value=Candid]').check();
  check('filter sheet previews the count', /Show 1 creator/.test(await page.locator('[data-draft-apply]').innerText()));
  await page.locator('[data-draft-apply]').click();
  check('filter sheet applies', (await names(page)).join() === 'Mira & Co.');

  // 9. area request
  page = await open('discover.html?service=film.wedding&town=Pen');
  const before = page.url();
  await page.getByRole('button', { name: 'Request this service in your area' }).click();
  const form = page.locator('#request');
  check('request is prefilled', (await form.locator('select[name=service]').inputValue()) === 'film.wedding' && (await form.locator('input[name=town]').inputValue()) === 'Pen');
  await form.locator('input[name=notify]').check();
  await form.locator('button[type=submit]').click();
  check('alert needs a mobile number', (await form.locator('[data-result]').innerText()) === '' && (await form.locator('input[name=mobile]').isVisible()));
  await form.locator('input[name=notify]').uncheck();
  await form.locator('button[type=submit]').click();
  check('request is confirmed without an alert', /Request recorded/.test(await form.locator('[data-result]').innerText()));
  await page.keyboard.press('Escape');
  const focused = await page.evaluate(() => document.activeElement.textContent.trim());
  check('closing returns focus and keeps the search', focused === 'Request this service in your area' && page.url() === before, focused);

  // 10. contact and profile tabs
  page = await open('creator.html?id=mira');
  await page.locator('.action-bar [data-open=contact]').click();
  await page.locator('#contact [data-demo]').first().click();
  check('message shows above the open panel', await page.locator('#contact .toast').isVisible());
  page = await open('creator.html?id=katha');
  check('contact offers only what the creator allowed', (await page.locator('.action-bar [data-open=contact]').innerText()) === 'WhatsApp');
  page = await open('creator.html?id=ganesh&service=photo.wedding');
  await page.getByRole('tab', { name: 'Films & Videography' }).click();
  check('category switcher changes the services', /Event Videography/.test(await page.locator('#panel').innerText()));
  page = await open('creator.html?id=aabha&service=makeup.bridal&town=Murud');
  check('an unlisted town is flagged, not swapped', /has not listed Murud/.test(await page.locator('.info').innerText()));

  // 11. keyboard entry point
  page = await open('discover.html', 1440, 900);
  await page.keyboard.press('Tab');
  check('first Tab reaches "Skip to content"', (await page.evaluate(() => document.activeElement.textContent)) === 'Skip to content');

  await browser.close();
  const failed = results.filter((r) => !r.ok);
  for (const r of results) console.log(`${r.ok ? 'pass' : 'FAIL'}  ${r.name}${r.ok || !r.detail ? '' : `  (${r.detail})`}`);
  console.log(`\n${results.length - failed.length} of ${results.length} passed. Page errors: ${errors.length ? errors.join(' | ') : 'none'}`);
  process.exit(failed.length || errors.length ? 1 : 0);
})();
