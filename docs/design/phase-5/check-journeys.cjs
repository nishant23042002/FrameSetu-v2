// Walks the Phase 5 journeys in a real browser. Nothing is sent anywhere.
// Run from the repository root:  node docs/design/phase-5/check-journeys.cjs
const { chromium } = require('@playwright/test');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const url = (rel) => {
  const [file, query] = rel.split('?');
  return pathToFileURL(path.join(__dirname, file)).href + (query ? `?${query}` : '');
};
const results = [];
const errors = [];
const visited = [];
const check = (name, ok, detail = '') => results.push({ name, ok: Boolean(ok), detail });

(async () => {
  const browser = await chromium.launch();
  const open = async (rel, width = 390, height = 844) => {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('framenavigated', (f) => { if (f === page.mainFrame()) visited.push(f.url()); });
    await page.goto(url(rel));
    return page;
  };
  const main = (page) => page.locator('#main').innerText();
  const h1 = (page) => page.locator('h1').innerText();
  const stored = (page, key) => page.evaluate((k) => JSON.parse(sessionStorage.getItem(k)), key);
  const button = (page, name) => page.getByRole('button', { name, exact: true });
  const otp = async (page, code = '123456') => {
    await page.locator('input[name=code]:visible').fill(code);
    await page.locator('form:has(input[name=code]) [type=submit]:visible').click();
  };

  // 1. guest: three creators, details, sharing preview, code, receipt
  const changed = await open('enquire.html?fill=1&step=review');
  await changed.locator('#consent').check();
  await changed.locator('#name').fill('Asha P');
  check('editing shared details clears visible consent', !(await changed.locator('#consent').isChecked()));
  await changed.locator('#consent').check();
  await changed.goto(url('enquire.html?creator=katha&service=film.wedding'));
  const fresh = await stored(changed, 'fs-p5-draft');
  check('a new recipient starts with a clean draft', fresh.ids.join() === 'katha' && !fresh.consent && !fresh.share && !fresh.name && !fresh.phone && !fresh.message);
  let page = await open('enquire.html?ids=mira,ganesh,saanjh');
  check('three chosen creators arrive', (await page.locator('.pickrow').count()) === 3);
  check('a fourth cannot be added', (await page.locator('[data-add]').count()) === 0);
  await page.getByRole('button', { name: 'Remove Saanjh Studio' }).click();
  check('removing one brings back the add list', (await page.locator('[data-add]').count()) === 1);
  await page.locator('[data-add]').selectOption('saanjh');
  await button(page, 'Continue to details').click();
  await button(page, 'Review what is shared').click();
  check('missing details are listed and focused', (await page.locator('.errors li').count()) === 3 && (await page.evaluate(() => document.activeElement.className)) === 'errors');
  await page.locator('#occasion').selectOption('Wedding');
  await page.locator('#town').fill('Roha');
  await page.locator('#date').fill('2027-02-14');
  await page.locator('#budget').fill('30000');
  check('budget sharing starts unticked', !(await page.locator('[data-key=share]').isChecked()));
  await button(page, 'Review what is shared').click();
  check('one preview per creator', (await page.locator('.see').count()) === 3);
  check('unshared budget is not shown to anyone', (await page.locator('.see', { hasText: 'Not shared' }).count()) === 3 && !/30,000/.test((await page.locator('.see').allInnerTexts()).join()));
  check('consent and reminders start unticked', !(await page.locator('#consent').isChecked()) && !(await page.locator('[data-key=reminders]').isChecked()));
  check('consent names every recipient', /Mira & Co\..*Shree Ganesh.*Saanjh Studio/.test(await page.locator('label.consent').first().innerText()));
  await page.locator('#name').fill('Asha Patil');
  await page.locator('#phone').fill('9000000000');
  await button(page, 'Send me a code').click();
  check('nothing moves without consent', /nothing can be sent/.test(await main(page)));

  await page.getByRole('link', { name: 'Sign in instead' }).click();
  await page.getByRole('link', { name: 'Continue as a guest' }).click();
  check('sign-in detour keeps what was typed', (await page.locator('#name').inputValue()) === 'Asha Patil' && (await page.locator('#phone').inputValue()) === '9000000000');

  await page.locator('#consent').check();
  await page.locator('[data-key=reminders]').check();
  await button(page, 'Send me a code').click();
  check('personal details stay out of long-term storage', !/Asha|9000000000/.test(await page.evaluate(() => JSON.stringify(localStorage))));
  await otp(page, '000000');
  check('wrong code counts down the tries', /4 tries left/.test(await main(page)));
  await otp(page);
  await page.waitForURL(/receipt\.html/);
  check('receipt shows one reference and three creators', (await page.locator('.ref').innerText()) === 'FS-DEMO-1104' && (await page.locator('.reply').count()) === 3);
  check('receipt says no date is reserved', /No date is reserved/.test(await main(page)));
  check('draft is cleared after sending', (await stored(page, 'fs-p5-draft')) === null);
  check('no account is made by verifying', (await stored(page, 'fs-p5-account')) === null);

  // 2. save that one request to a new account
  await page.getByRole('link', { name: 'Save this request to an account' }).click();
  await page.locator('input[name=phone]').fill('9000000000');
  await button(page, 'Send code').click();
  await otp(page);
  check('verifying still creates nothing', (await stored(page, 'fs-p5-account')) === null && (await h1(page)) === 'Create your account?');
  await button(page, 'Create account').click();
  check('terms are needed to create', /Accept the terms/.test(await main(page)));
  await page.locator('[name=terms]').check();
  await button(page, 'Create account').click();
  check('saving is asked, with recipients shown', (await h1(page)) === 'Save this request to My enquiries?' && /Mira & Co\./.test(await main(page)));
  await button(page, 'Verify and save').click();
  await otp(page);
  await page.getByRole('link', { name: 'Open My enquiries' }).click();
  check('only the saved request is in the new account', (await page.locator('.reply').count()) === 1 && /FS-DEMO-1104/.test(await main(page)));
  // the other account pages must show this account only, not the sample history
  await page.goto(url('settings.html'));
  check('settings lists only this account’s request', (await page.locator('.rows li').count()) === 1 && /FS-DEMO-1104/.test(await page.locator('.rows a').getAttribute('href')));
  await page.goto(url('security.html'));
  check('a new account has one device and no recovery email', (await page.locator('[data-device]').count()) === 0 && /Not set up\. Lets you back in/.test(await main(page)));
  await page.goto(url('my-enquiries.html'));
  await button(page, 'Remove from My enquiries').click();
  await button(page, 'Remove').click();
  check('it can be removed from the account', /No requests here yet/.test(await main(page)));
  await page.goto(url('enquiry.html?ref=FS-DEMO-1104'));
  check('a reminder ticked before sending stays ticked', await page.locator('[data-reminders]').isChecked());
  check('and the request itself is still there', /FS-DEMO-1104/.test(await main(page)) && (await page.locator('.reply').count()) === 3);

  // 3. refusals that must not drop anyone silently
  page = await open('enquire.html?fill=1&step=review&state=unavailable');
  await page.locator('#consent').check();
  await button(page, 'Send me a code').click();
  await otp(page);
  check('unavailable creator stops the send and stays listed', /Nothing was sent/.test(await main(page)) && (await page.locator('.pickrow').count()) === 3);
  await button(page, 'Continue to details').click();
  check('the customer has to remove them', /Remove Saanjh Studio to continue/.test(await main(page)));
  await page.getByRole('button', { name: 'Remove Saanjh Studio', exact: true }).click();
  await button(page, 'Continue to details').click();
  check('then the request can go on', (await h1(page)) === 'Tell them about the work');
  page = await open('enquire.html?creator=katha&service=film.wedding&step=details');
  await page.locator('#occasion').selectOption('Wedding');
  await page.locator('#town').fill('Karjat');
  await page.locator('#date').fill('2027-02-14');
  await button(page, 'Review what is shared').click();
  check('a town they do not serve is caught', /has not listed Karjat/.test(await main(page)));

  page = await open('enquire.html?fill=1&step=verify');
  for (let i = 0; i < 5; i += 1) await otp(page, '000000');
  await page.waitForTimeout(1300);
  check('five wrong codes lock it, with no early resend', await page.locator('[data-resend]').isDisabled() && await page.locator('input[name=code]').isDisabled());
  page = await open('enquire.html?fill=1&step=verify&state=limit');
  await page.waitForTimeout(1300);
  check('the hourly code limit stays in force', await page.locator('[data-resend]').isDisabled() && await page.locator('input[name=code]').isDisabled());

  // 4. forwarded link and tracking
  page = await open('track.html?link=1');
  check('a private link shows nothing by itself', !/Mira|Roha|FS-DEMO/.test(await main(page)));
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.locator('input[name=ref]').fill('fs-demo-9999');
  await page.locator('input[name=phone]').fill('9000000000');
  await button(page, 'Send code').click();
  check('tracking does not reveal whether a request exists', /If those details match/.test(await main(page)));

  // 5. reply, withdraw one, compare and prefer
  page = await open('enquiry.html?ref=FS-DEMO-1042');
  await button(page, 'Send answer').click();
  check('an empty answer is not sent', /Write an answer first/.test(await main(page)));
  await page.locator('textarea[name=text]').fill('Yes, both at the same hall.');
  await button(page, 'Send answer').click();
  check('an answer goes to that creator only', /Shown to this creator only/.test(await main(page)));
  await page.getByRole('link', { name: 'Compare 2 quotes' }).click();
  check('quotes compare side by side', (await page.locator('.cmp-head h3').count()) === 2);
  await page.goto(url('quote.html?id=mira-2'));
  check('above-range price is explained', /Above the/.test(await main(page)));
  await button(page, 'Mark as my preferred quote').click();
  check('preferring says what it does not do', /Nothing is booked/.test(await page.locator('#prefer').innerText()));
  await page.locator('#prefer [data-confirm]').click();
  check('preference is recorded', /Your preferred quote/.test(await main(page)));
  await page.goto(url('enquiry.html?ref=FS-DEMO-1042'));
  check('preferring does not book', !/Booking confirmed/.test(await main(page)));
  await page.locator('[data-withdraw=mira]').click();
  await page.locator('#withdraw [data-confirm]').click();
  check('withdrawing one leaves the others', (await page.locator('#r-mira').innerText()).includes('cannot be recalled') && (await page.locator('[data-withdraw]').count()) === 3);
  await page.goto(url('compare-quotes.html?ref=FS-DEMO-1042'));
  check('a withdrawn quote leaves the comparison', (await page.locator('.cmp-head h3').count()) === 1);
  page = await open('quote.html?id=mira-1');
  check('a replaced quote cannot be chosen', await button(page, 'Mark as my preferred quote').isDisabled());
  page = await open('quote.html?id=ganesh-1&state=expired');
  check('an expired quote cannot be chosen', await button(page, 'Mark as my preferred quote').isDisabled());
  page = await open('compare-quotes.html?ref=FS-DEMO-0977');
  check('different services are kept apart', (await page.locator('.cmp').count()) === 3);

  // 6. booking response
  page = await open('booking.html?ref=FS-DEMO-0977&creator=aabha');
  check('opening the page confirms nothing', (await stored(page, 'fs-p5-booking')) === null && (await page.locator('input:checked').count()) === 0);
  await button(page, 'Send my answer').click();
  check('an answer is required', /Choose Yes, No or Not yet/.test(await main(page)));
  await page.locator('[name=booked][value=yes]').check();
  await button(page, 'Send my answer').click();
  check('date and total are asked separately', /Answer the date and total/.test(await main(page)));
  await page.locator('[name=date][value=correct]').check();
  await page.locator('[name=total][value=skip]').check();
  await button(page, 'Send my answer').click();
  check('booking confirmed without the total', (await h1(page)) === 'Booking confirmed' && /The total is not confirmed/.test(await main(page)));
  await page.getByRole('link', { name: 'Back to your request' }).last().click();
  check('request page shows the confirmation', /Booking confirmed by you/i.test(await page.locator('#r-aabha').innerText()));
  page = await open('booking.html?ref=FS-DEMO-0977&creator=aabha');
  await page.locator('[name=booked][value=no]').check();
  await button(page, 'Send my answer').click();
  check('No records a dispute', (await h1(page)) === 'Recorded as disputed');
  page = await open('booking.html?ref=FS-DEMO-0977&creator=aabha&state=corrected');
  check('a corrected total needs a fresh answer', /please answer again/.test(await main(page)) && /12,500/.test(await main(page)));

  // 7. completion and review
  page = await open('review.html');
  await page.locator('[name=done][value=yes]').check();
  check('no rating or consent is preselected', (await page.locator('[name=rating]:checked, [name=publish]:checked').count()) === 0);
  await page.locator('[name=rating][value="4"]').check();
  await button(page, 'Send').click();
  check('nothing is published without permission', /without your permission/.test(await main(page)));
  await page.locator('[name=publish]').check();
  await button(page, 'Send').click();
  check('a review waits for a check', (await h1(page)) === 'Your review is being checked');
  await button(page, 'Withdraw review').click();
  await page.locator('#pull [data-confirm]').click();
  check('a review can be withdrawn', (await h1(page)) === 'Your review is withdrawn');
  page = await open('review.html');
  await page.locator('[name=done][value=yes]').check();
  await button(page, 'Send').click();
  check('work can be confirmed with no review', (await h1(page)) === 'Thank you' && /nothing will be published/.test(await main(page)));

  // 8. account controls
  page = await open('signin.html');
  await page.locator('input[name=phone]').fill('9000000000');
  await button(page, 'Send code').click();
  await otp(page);
  await button(page, 'Not now').click();
  await page.waitForLoadState();
  check('"Not now" leaves no account', (await stored(page, 'fs-p5-account')) === null);
  page = await open('my-enquiries.html');
  check('signed out sees no requests', (await page.locator('.reply').count()) === 0);
  page = await open('saved.html?signed=1&demo=1');
  const before = await page.locator('ul.picks li').count();
  check('device saves are not uploaded by themselves', before === 2 && /saved on this device/.test(await main(page)));
  await button(page, 'Add to my account').click();
  check('they are added when asked', (await page.locator('ul.picks li').count()) > before);
  page = await open('security.html?signed=1&state=newdevice');
  await button(page, 'Continue without my history').click();
  check('a new device can continue without history', /Earlier requests stay hidden/.test(await main(page)));

  // 9. nothing covers the form, and addresses carry no personal details
  page = await open('enquire.html?fill=1&step=details', 320, 640);
  check('nothing is pinned over the enquiry form on a phone', await page.evaluate(() => [...document.querySelectorAll('body *')]
    .every((el) => !['fixed', 'sticky'].includes(getComputedStyle(el).position) || el.matches('.toast,.skip,.menu *') || !el.getBoundingClientRect().height)));
  check('no phone number appears in any address', !visited.some((u) => /\d{10}/.test(u)));

  await browser.close();
  for (const r of results) console.log(`${r.ok ? 'pass' : 'FAIL'}  ${r.name}${!r.ok && r.detail ? `  (${r.detail})` : ''}`);
  console.log(`\n${results.filter((r) => r.ok).length}/${results.length} passed`);
  console.log(errors.length ? `page errors:\n${errors.join('\n')}` : 'no page errors');
  process.exitCode = results.every((r) => r.ok) && !errors.length ? 0 : 1;
})().catch((e) => {
  for (const r of results) console.log(`${r.ok ? 'pass' : 'FAIL'}  ${r.name}`);
  console.log(`\nstopped: ${e.message.split('\n').slice(0, 6).join('\n')}`);
  process.exit(1);
});
