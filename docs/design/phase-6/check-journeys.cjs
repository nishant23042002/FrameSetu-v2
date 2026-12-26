// Walks the Phase 6 journeys in a real browser. Nothing is sent, charged or stored outside the tab.
// Run from the repository root:  node docs/design/phase-6/check-journeys.cjs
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
  const main = (page) => page.locator('#main').innerText();
  const h1 = (page) => page.locator('h1').innerText();
  const button = (page, name) => page.getByRole('button', { name, exact: true });
  const link = (page, name) => page.getByRole('link', { name, exact: true });
  const otp = async (page) => {
    await page.locator('input[name=code]:visible').fill('123456');
    await page.locator('form:has(input[name=code]) [type=submit]:visible').click();
  };

  // 1. a mixed photo and film studio applies
  let page = await open('join.html');
  check('join shows the price, the tax and the total', /₹999\.00[\s\S]*₹179\.82[\s\S]*₹1,178\.82/.test(await main(page)));
  await link(page, 'Start your application').first().click();
  await page.locator('input[name=phone]').fill('123');
  await button(page, 'Send code').click();
  check('a short number is refused', /ten-digit/.test(await main(page)));
  await page.locator('input[name=phone]').fill('9800000210');
  await button(page, 'Send code').click();
  await otp(page);
  await page.waitForURL(/step=1/);
  check('terms start unticked', !(await page.locator('#terms').isChecked()) && !(await page.locator('#privacy').isChecked()));
  await button(page, 'Save and continue').click();
  check('cannot continue without accepting', (await page.locator('.errors li').count()) === 2);
  await page.locator('#terms').check();
  await page.locator('#privacy').check();
  await button(page, 'Save and continue').click();
  await page.waitForURL(/step=2/);
  for (let i = 0; i < 2; i += 1) await page.getByRole('button', { name: 'Add', exact: true }).first().click();
  await button(page, 'Save and continue').click();
  await page.waitForURL(/step=3/);
  await page.locator('#f-add').selectOption('film.wedding');
  await button(page, 'Add').click();
  check('a third service can be added', (await page.locator('.offer').count()) === 3);
  await button(page, 'Save and continue').click();
  check('a service without a price or town is refused', (await page.locator('.errors li').count()) === 2);
  await page.getByRole('button', { name: 'Remove service' }).last().click();
  await button(page, 'Save and continue').click();
  await page.waitForURL(/step=4/);
  await button(page, 'Add a package').click();
  await page.locator('dialog [name=title]').fill('Birthday film');
  await page.locator('dialog [name=service]').selectOption('film.event');
  await page.locator('dialog [name=pmin]').fill('8000');
  await page.locator('dialog [name=includes]').fill('One highlight video');
  await button(page, 'Save package').click();
  check('a package is added', (await page.locator('.rows li').count()) === 2);
  await button(page, 'Save and continue').click();
  await page.waitForURL(/step=5/);
  await button(page, 'Save and continue').click();
  check('films still needs a piece of work', /Films & Videography work/.test(await page.locator('.errors').innerText()));
  await button(page, 'Try again').click();
  check('the stopped upload finishes', /15 photos/.test(await main(page)));
  await button(page, 'Add a video link').click();
  await button(page, 'Add video').click();
  check('a video needs a link and permission', /confirm permission/.test(await page.locator('dialog .msg').innerText()));
  await page.getByRole('button', { name: 'Use a sample link' }).click();
  await page.locator('dialog [name=consent]').check();
  await button(page, 'Add video').click();
  check('both kinds now have work', (await page.locator('#needed li.done').count()) === 2);
  await button(page, 'Save and continue').click();
  await page.waitForURL(/step=6/);
  check('WhatsApp starts off', !(await page.locator('[name=whatsapp]').isChecked()));
  await button(page, 'Save and continue').click();
  await page.waitForURL(/step=7/);
  check('preview shows both services with units', /Wedding Photography[\s\S]*per event[\s\S]*Event Videography[\s\S]*per event/.test(await main(page)));
  check('preview keeps the private number out', !/210/.test(await page.locator('.offer').first().innerText()));
  await button(page, 'Send for review').click();
  check('declarations are required', /all four/.test(await page.locator('.errors').innerText()));
  for (const n of ['d1', 'd2', 'd3', 'd4']) await page.locator(`[name=${n}]`).check();
  await button(page, 'Send for review').click();
  await page.waitForURL(/state=submitted/);
  check('sent for review', (await h1(page)) === 'Sent for review');

  // 2. approval, second step, publication
  await page.goto(url('status.html?state=approved'));
  check('cannot publish without a second step', (await button(page, 'Publish my page').count()) === 0);
  await link(page, 'Add the second step').click();
  await button(page, 'Create a passkey').click();
  await page.waitForURL(/factor=1/);
  await button(page, 'Publish my page').click();
  await page.waitForURL(/state=published/);
  check('publishing starts the month with an exact end', /26 January 2027 at 14:10 IST/.test(await main(page)));
  await link(page, 'Open your dashboard').click();
  const fresh = await main(page);
  check('a new studio has no borrowed history', /No leads yet/.test(fresh) && !/Asha|Rahul|25 December/.test(fresh));

  // 3. lead, quote, booking
  page = await open('dashboard.html');
  check('dashboard lists what needs doing', (await page.locator('#main section').first().locator('.rows li').count()) === 4);
  await link(page, 'Open').first().click();
  await page.waitForURL(/FS-DEMO-1121/);
  await link(page, 'Write a quote').click();
  await page.locator('[name=advance]').fill('9000');
  await button(page, 'Check and send').click();
  check('an advance above the total is refused', /cannot be more than the total/.test(await page.locator('.errors').innerText()));
  await page.locator('[name=advance]').fill('2000');
  await page.locator('[data-amount="0"]').fill('30000');
  check('an out-of-range total asks why', await page.locator('[name=reason]').isVisible());
  await page.locator('[data-amount="0"]').fill('5000');
  check('the question goes away inside the range', !(await page.locator('[name=reason]').isVisible()));
  await button(page, 'Check and send').click();
  check('the preview shows the total', /₹7,500/.test(await page.locator('dialog').innerText()));
  await button(page, 'Send quote').click();
  await page.waitForURL(/sent=1/);
  check('the lead is now quoted', /Quoted/.test(await page.locator('aside').innerText()) && /Version 1/.test(await main(page)));
  await link(page, 'Send a new version').click();
  check('a revision replaces rather than edits', /New quote version 2/.test(await h1(page)));
  await page.goto(url('lead.html?ref=FS-DEMO-1121'));
  await link(page, 'Report a booking').click();
  await page.locator('[name=total]').fill('7500');
  await page.getByLabel('I need to check').check();
  check('the amount box hides when the advance is unknown', !(await page.locator('[name=advance]').isVisible()));
  await button(page, 'Send to the customer to confirm').click();
  const report = await main(page);
  check('the booking waits for the customer', /Waiting for the customer/.test(report) && /Not known/.test(report));
  check('it cannot be completed before the event', await page.getByRole('button', { name: 'Mark the work as completed' }).isDisabled());

  await page.goto(url('booking-report.html?ref=FS-DEMO-0860'));
  await button(page, 'Mark the work as completed').click();
  check('completion waits for the customer', /Waiting for the customer to confirm/.test(await main(page)));
  await page.goto(url('dashboard.html'));
  check('the finished task leaves the dashboard', !/13 December birthday/.test(await main(page)));

  page = await open('lead.html?ref=FS-DEMO-1042');
  await button(page, 'Decline this request').click();
  await button(page, 'Decline').click();
  check('declining needs a reason', /Choose a reason/.test(await page.locator('dialog .msg').innerText()));
  await page.locator('dialog select').selectOption('Too far to travel');
  await button(page, 'Decline').click();
  check('a declined lead is closed', (await link(page, 'Send a new version').count()) === 0 && /Declined/.test(await page.locator('aside').innerText()));
  await page.goto(url('lead.html?ref=FS-DEMO-0901'));
  const withdrawn = await main(page);
  check('withdrawn sharing hides name, number and message', /Stop contacting/.test(withdrawn) && !/Mobile|wrote/.test(withdrawn));
  await page.goto(url('lead.html?ref=FS-DEMO-9999'));
  check('another business’s lead is not shown', /not available/.test(await main(page)));

  // 4. a new device sees nothing private
  for (const file of ['dashboard', 'leads', 'lead', 'quote-edit', 'booking-report', 'billing', 'payments', 'listing']) {
    page = await open(`${file}.html?state=newdevice`);
    const text = await main(page);
    check(`new device: ${file} shows no customer`, /new to us/.test(text) && !/Asha|Rahul|Sneha|Kiran|Meera|₹/.test(text));
  }
  page = await open('signin.html?state=newdevice');
  check('remember device starts unticked', !(await page.locator('[name=remember]').isChecked()));
  await button(page, 'Confirm').click();
  check('an empty code is refused', /six digits/.test(await main(page)));
  await button(page, 'Use your passkey').click();
  await page.waitForURL(/dashboard/);
  check('the passkey opens the dashboard', /To do/.test(await main(page)));

  // 5. renewal and refund
  await link(page, 'Renew').first().click();
  check('the total is on the pay button', (await link(page, 'Pay ₹1,178.82').count()) === 1);
  check('coverage dates come before paying', /1 January 2027, 10:00 IST[\s\S]*1 February 2027, 10:00 IST/.test(await main(page)));
  await link(page, 'Pay ₹1,178.82').click();
  check('the stand-in asks for no card or bank details', (await page.locator('input').count()) === 0);
  await button(page, 'Close without paying').click();
  check('closing is not called a failure', /not a failed payment/.test(await main(page)));
  await link(page, 'Carry on paying ₹1,178.82').click();
  await button(page, 'Money leaves, not yet confirmed').click();
  check('a pending payment says not to pay again', /Do not pay again/.test(await main(page)) && (await link(page, 'Pay ₹1,178.82').count()) === 0);
  await page.goto(url('checkout.html'));
  await button(page, 'The bank declines it').click();
  check('a decline adds no month and allows a retry', /no month was added/.test(await main(page)));
  await link(page, 'Try again, ₹1,178.82').click();
  await button(page, 'The payment succeeds').click();
  check('the receipt has reference and dates', /pay_DEMO_7K2[\s\S]*1 February 2027/.test(await main(page)));
  await page.goto(url('billing.html'));
  check('a second future month is blocked', await page.getByRole('button', { name: 'Pay ₹1,178.82' }).isDisabled());
  await link(page, 'Payments and refunds').click();
  await button(page, 'Ask for the refund').click();
  check('a refund needs a reason', /Choose a reason/.test(await main(page)));
  await page.locator('[name=reason]').selectOption('I will not need the month');
  await button(page, 'Ask for the refund').click();
  check('the refund shows as requested, not received', /Requested[\s\S]*Now/.test(await main(page)) && /not promise a day/.test(await main(page)));
  await page.goto(url('billing.html'));
  check('billing remembers the refund', /Refund requested/.test(await main(page)));

  page = await open('billing.html?state=expired');
  await link(page, 'Pay ₹1,178.82').click();
  await button(page, 'The payment succeeds').click();
  check('paying after expiry starts the month now', /Your month has started/.test(await main(page)));
  await page.goto(url('payments.html'));
  check('a started month has no automatic refund', /no automatic refund/.test(await main(page)) && (await button(page, 'Ask for the refund').count()) === 0);

  page = await open('quote-edit.html?ref=FS-DEMO-1042');
  check('a revision starts from the quote the customer has', /₹19,000/.test(await main(page)) && /Haldi morning/.test(await page.locator('[name=excludes]').inputValue()));
  page = await open('billing.html?state=suspended');
  check('a suspended studio cannot pay', (await link(page, 'Pay ₹1,178.82').count()) === 0);

  // 6. changing a live page
  page = await open('listing.html');
  await button(page, 'Pause my page').click();
  await page.waitForLoadState('load');
  check('pausing keeps the month running', /still ends on 1 January/.test(await main(page)));
  await page.goto(url('dashboard.html'));
  await button(page, 'Show my page again').click();
  await page.waitForLoadState('load');
  check('the page comes back', /Your page is live/.test(await main(page)));
  await page.goto(url('listing.html'));
  await page.getByRole('button', { name: 'Remove First birthday highlights' }).click();
  await button(page, 'Remove now').click();
  check('a kind with no work hides its service', /Hidden until you add a piece of work/.test(await main(page)));
  await page.goto(url('apply.html?step=3&edit=1'));
  await page.locator('#f-max-0').fill('28000');
  await button(page, 'Send change for review').click();
  await page.waitForURL(/listing/);
  check('an edit waits for review', /Waiting for review/.test(await main(page)) && /approved version|earlier version/.test(await main(page)));
  await page.goto(url('coverage.html'));
  await button(page, 'Add Pali and send for review').click();
  check('accepting needs a confirmation', /Confirm that you can/.test(await main(page)));
  await page.locator('[name=sure]').check();
  await button(page, 'Add Pali and send for review').click();
  await page.waitForLoadState('load');
  check('an accepted invitation goes to review', /Sent for review/.test(await main(page)));

  // 7. the less travelled paths
  page = await open('apply.html?step=3');
  await page.locator('#f-factors-0').fill('Number of cameras');
  await button(page, 'Save and finish later').click();
  await page.waitForURL(/dashboard/);
  check('leaving keeps the place', /You stopped at step 3 of 7/.test(await main(page)));
  await link(page, 'Continue').click();
  check('and what was typed', (await page.locator('#f-factors-0').inputValue()) === 'Number of cameras');

  page = await open('status.html?state=submitted');
  await button(page, 'Withdraw to make changes').click();
  await button(page, 'Withdraw').click();
  await page.waitForURL(/state=draft/);
  check('a withdrawn application becomes a draft', (await h1(page)) === 'Not sent yet');

  page = await open('booking-report.html?ref=FS-DEMO-1088');
  await button(page, 'Correct the details').click();
  await page.locator('[name=total]').fill('17000');
  await button(page, 'Send the correction').click();
  check('a correction needs a reason', /why you are correcting/.test(await page.locator('.errors').innerText()));
  await page.locator('[name=why]').fill('Added one hour');
  await button(page, 'Send the correction').click();
  const corrected = await main(page);
  check('a correction is a new version to confirm again', /₹17,000/.test(corrected) && /version 2/.test(corrected) && /Waiting for the customer/.test(corrected));
  await button(page, 'The booking was cancelled').click();
  await button(page, 'Record cancellation').click();
  check('a cancellation needs who and why', /who cancelled/.test(await page.locator('dialog .msg').innerText()));
  await page.locator('dialog select').selectOption('The customer');
  await page.locator('dialog textarea').fill('Date moved');
  await button(page, 'Record cancellation').click();
  check('a cancelled booking is kept as history', /no longer counts/.test(await main(page)));

  page = await open('account.html');
  await page.getByRole('button', { name: 'Remove Older phone' }).click();
  check('a device can be removed', !/Older phone/.test(await main(page)));
  await button(page, 'Change the sign-in number').click();
  await button(page, 'Use passkey').click();
  check('changing the number needs the passkey, then a code', (await page.locator('dialog input[name=code]').count()) === 1);

  page = await open('coverage.html');
  await button(page, 'Decline').click();
  await page.waitForLoadState('load');
  check('declining changes nothing', /Your towns stay as they are/.test(await main(page)));
  await button(page, 'Stop sending me coverage invitations').click();
  await page.waitForLoadState('load');
  check('invitations can be switched off', /Invitations are off/.test(await main(page)));

  page = await open('apply.html?step=5');
  await button(page, 'Permissions').click();
  await page.locator('dialog [name=children]').check();
  await button(page, 'Save permissions').click();
  check('children need a guardian before it counts', /Guardian permission needed/.test(await main(page)) && (await page.locator('#needed li.done').count()) === 0);

  page = await open('account.html');
  await link(page, 'Hand the business to someone else').click();
  await button(page, 'Confirm with passkey and ask').click();
  check('a transfer only raises a request', /Nothing changes until a reviewer decides/.test(await main(page)));
  await button(page, 'Cancel the request').click();
  check('and can be cancelled', /Nothing changed/.test(await main(page)));

  page = await open('apply.html?step=5&state=beauty');
  check('a pair without side-by-side permission does not count', (await page.locator('#needed li.done').count()) === 0);
  await button(page, 'Permissions').click();
  await page.locator('dialog [name=compare]').check();
  await button(page, 'Save permissions').click();
  check('with permission it does', (await page.locator('#needed li.done').count()) === 1);

  page = await open('apply.html?step=4');
  await button(page, 'Add a package').click();
  check('photo packages ask photo details', (await page.locator('dialog [data-detail="Edited photos"]').count()) === 1);
  await page.locator('dialog [name=service]').selectOption('film.event');
  check('film packages ask film details', (await page.locator('dialog [data-detail="Edit length"]').count()) === 1 && (await page.locator('dialog [data-detail="Album"]').count()) === 0);

  // the walkthroughs on the index, start to finish
  page = await open('join.html?reset=1');
  await page.evaluate(() => sessionStorage.setItem('fs-p6-me', JSON.stringify({ stage: 'draft', fresh: true })));
  await page.goto(url('dashboard.html?reset=1'));
  check('a walkthrough starts from the sample studio', /New enquiry/.test(await main(page)) && !/reset/.test(page.url()));
  page = await open('status.html?state=submitted');
  await page.getByRole('link', { name: 'play the reviewer and approve it' }).click();
  check('the preview can stand in for the reviewer', (await h1(page)) === 'Approved');

  // no dead links between the screens
  const missing = new Set();
  const fs = require('node:fs');
  for (const file of fs.readdirSync(__dirname).filter((f) => f.endsWith('.html'))) {
    const context = await browser.newContext();
    const p = await context.newPage();
    await p.goto(url(file));
    for (const href of await p.$$eval('a[href]', (all) => all.map((a) => a.getAttribute('href')))) {
      if (href === '#' || href.startsWith('#') || href.startsWith('http')) continue;
      if (!fs.existsSync(path.join(__dirname, href.split(/[?#]/)[0]))) missing.add(`${file} -> ${href}`);
    }
    await context.close();
  }
  check('every link leads to a file that exists', !missing.size, [...missing].join(', '));

  await browser.close();
  const failed = results.filter((r) => !r.ok);
  console.log(`${results.length - failed.length}/${results.length} passed`);
  failed.forEach((r) => console.log('FAILED:', r.name, r.detail));
  console.log(errors.length ? `Page errors: ${[...new Set(errors)].join(' | ')}` : 'No page errors.');
  if (failed.length || errors.length) process.exitCode = 1;
})();
