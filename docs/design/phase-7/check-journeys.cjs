// Walks the Phase 7 staff journeys in a real browser. Nothing is sent, charged or stored outside the tab.
// Run from the repository root:  node docs/design/phase-7/check-journeys.cjs
const { chromium } = require('@playwright/test');
const fs = require('node:fs');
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
    page.setDefaultTimeout(8000);
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(url(rel));
    return page;
  };
  const main = (page) => page.locator('#main').innerText();
  const h1 = (page) => page.locator('h1').innerText();
  const button = (page, name) => page.getByRole('button', { name, exact: true });
  const link = (page, name) => page.getByRole('link', { name, exact: true });
  const pick = (page, name, value) => page.locator(`input[name="${name}"][value="${value}"]`).check();
  // fills the reason dialog and presses its button
  const decide = async (page, { reason, text = '' } = {}) => {
    if (reason !== undefined) await page.locator('#decide select').selectOption(reason);
    await page.locator('#decide textarea').fill(text);
    await page.locator('#decide [type=submit]').click();
  };
  const passkey = (page) => page.locator('#stepup [data-yes]').click();
  const passes = async (page, names) => { for (const n of names) await pick(page, n, 'pass'); };
  const NEW = ['authority', 'facts', 'work', 'price', 'links'];
  const FOUNDER = ['authority', 'facts', 'work', 'price'];

  /* ---------- signing in ---------- */
  let page = await open('signin.html');
  await button(page, 'Continue with passkey').click();
  check('sign-in asks for an email', /Enter your work email/.test(await main(page)));
  check('there is no password field', (await page.locator('input[type=password]').count()) === 0);
  await page.locator('[name=email]').fill('priya@example.com');
  await button(page, 'Continue with passkey').click();
  await page.locator('[name=code]').fill('12');
  await button(page, 'Sign in').click();
  check('a second step is needed', /all six digits/.test(await main(page)));
  await page.locator('[name=code]').fill('123456');
  await button(page, 'Sign in').click();
  await page.waitForURL(/queue/);
  check('a reviewer lands on the review queue', (await h1(page)) === 'Review queue');
  await page.locator('.role-strip').getByRole('link', { name: 'Sign out' }).click();
  await page.waitForURL(/state=out/, { waitUntil: 'load' });
  await page.goto(url('queue.html'));
  check('after signing out nothing loads', (await h1(page)) === 'Sign in to continue' && !/Komal/.test(await main(page)));
  await page.goto(url('finance.html'));
  check('on any staff page', (await h1(page)) === 'Sign in to continue');

  page = await open('signin.html?state=code&who=anjali');
  await page.locator('[name=code]').fill('123456');
  await button(page, 'Sign in').click();
  await page.waitForURL(/state=role/);
  await button(page, 'Switch').click();
  await page.waitForURL(/queue/);
  check('a person with two roles chooses one', (await h1(page)) === 'Review queue' && /acting as Reviewer/i.test(await page.locator('.role-strip').innerText()));
  check('their own business cannot be opened from the queue', /Your own business/.test(await main(page)) && (await page.locator('a[href*="AP-DEMO-311"]').count()) === 0);

  page = await open('signin.html?state=invite');
  check('the second factor waits for the passkey', await page.locator('[data-app]').isDisabled());
  await page.locator('[data-passkey]').click();
  await page.locator('[data-app]').click();
  check('an invitation ends with both steps set', /Both steps are set/.test(await main(page)));

  /* ---------- each role sees only its own work ---------- */
  for (const [file, who] of [['finance.html', 'farah'], ['case.html?id=SU-DEMO-51&state=open', 'rohit'], ['reports.html', 'priya'], ['moderation.html', 'rohit'], ['case.html?id=SU-DEMO-51&state=open', 'anjali'], ['staff.html', 'farah'], ['review.html?id=AP-DEMO-312', 'farah'], ['recovery.html?id=PR-DEMO-8', 'priya']]) {
    page = await open(`${file}${file.includes('?') ? '&' : '?'}as=${who}`);
    const text = await main(page);
    check(`${who} cannot open ${file.split('.')[0]}`, /not part of your role/.test(text) && !/Kiran|pay_DEMO|Komal/.test(text));
  }
  for (const file of ['finance.html', 'reports.html', 'queue.html', 'finance.html?id=RF-DEMO-12']) {
    page = await open(`${file}${file.includes('?') ? '&' : '?'}as=rohit`);
    check(`finance sees no enquiry details on ${file}`, !/FS-DEMO|Kiran|Asha|Booking value/.test(await main(page)));
  }
  page = await open('queue.html?as=anjali');
  check('the owner sees counts, not records', (await h1(page)) === 'Overview' && !/Komal|Kiran|pay_DEMO|FS-DEMO/.test(await main(page)));

  /* ---------- review a new creator ---------- */
  page = await open('queue.html?reset=1&as=priya');
  await link(page, 'Komal Bhoir Makeup').click();
  await button(page, 'Approve').click();
  check('approval waits for every check', /Before approving, settle/.test(await main(page)));
  await passes(page, NEW);
  await button(page, 'Approve').click();
  check('and for the duplicate to be settled', /possible duplicate/.test(await page.locator('[data-msg]').innerText()));
  await pick(page, 'duplicate', 'same');
  await button(page, 'Approve').click();
  check('approval asks for the passkey again', await page.locator('#stepup[open]').isVisible());
  await passkey(page);
  check('approval publishes nothing by itself', /Nothing is public yet[\s\S]*Publish my page/.test(await main(page)));
  await link(page, 'Back to the queue').first().click();
  check('the queue shows the outcome', /Approved/.test(await page.locator('tr', { hasText: 'Komal' }).innerText()));

  page = await open('review.html?id=AP-DEMO-312&as=priya');
  await button(page, 'Ask for changes').click();
  await decide(page);
  check('a decision needs a written reason', /Write the reason/.test(await page.locator('#decide .msg').innerText()));
  await decide(page, { text: 'Add the training sample.' });
  check('changes go back to the applicant', /Changes requested/.test(await main(page)));
  page = await open('review.html?id=AP-DEMO-312&as=priya');
  await button(page, 'Reject').click();
  await decide(page, { text: 'x' });
  check('a rejection needs a reason from the list', /Choose a reason/.test(await page.locator('#decide .msg').innerText()));
  await decide(page, { reason: 'Work is not theirs', text: 'The pictures belong to another studio.' });
  check('a rejected applicant can appeal', /appeal to a different reviewer/.test(await main(page)));

  /* ---------- founder listing: two independent reviewers ---------- */
  page = await open('review.html?id=AP-DEMO-311&as=priya');
  await passes(page, FOUNDER);
  await button(page, 'Approve').click();
  await passkey(page);
  check('one approval is not enough', /second, different reviewer must also approve/.test(await main(page)) && (await button(page, 'Approve').count()) === 0);
  await page.getByRole('link', { name: 'Preview: continue as Sameer Desai' }).click();
  check('the second reviewer starts with blank checks', (await page.locator('input[type=radio]:checked').count()) === 0);
  check('the second reviewer cannot see the first decision', !/Priya Naik|approved/i.test(await page.locator('aside[aria-label="Decision"]').innerText()));
  await button(page, 'Approve').click();
  check('and must record their own', /Before approving/.test(await main(page)));
  await passes(page, FOUNDER);
  await button(page, 'Approve').click();
  await passkey(page);
  check('two reviewers approve a founder', /Priya Naik and Sameer Desai/.test(await main(page)));
  page = await open('review.html?id=AP-DEMO-311&as=anjali&role=reviewer');
  check('a founder cannot review their own listing', /cannot review your own business/.test(await main(page)) && !/What will be public/.test(await main(page)));

  /* ---------- appeals and changes ---------- */
  page = await open('review.html?id=AP-DEMO-299&as=priya');
  check('the first decider cannot decide the appeal', (await page.locator('[data-appeal]').count()) === 0);
  page = await open('review.html?id=AP-DEMO-299&as=sameer');
  await button(page, 'Overturn and approve review').click();
  await decide(page, { text: 'The new documents match.' });
  check('another reviewer decides the appeal', /Rejection overturned/.test(await main(page)));
  page = await open('review.html?id=AP-DEMO-320&as=priya');
  check('a change shows old beside new', /Now public[\s\S]*Proposed/i.test(await main(page)));
  await passes(page, ['facts', 'price']);
  await button(page, 'Approve').click();
  await passkey(page);
  check('approving coverage makes no enquiry', /No enquiry is made/.test(await main(page)));

  /* ---------- moderation ---------- */
  page = await open('moderation.html?case=MOD-DEMO-31&as=priya');
  await button(page, 'Hide this picture now').click();
  await passkey(page);
  check('an urgent photo can be hidden first', /Picture hidden/.test(await main(page)));
  await button(page, 'Remove the picture').click();
  await decide(page, { reason: 'No permission to show it', text: 'No record was provided.' });
  check('removal is recorded with its reason', /Picture removed[\s\S]*No permission/.test(await main(page)));
  page = await open('moderation.html?case=MOD-DEMO-27&as=priya');
  check('you cannot decide an appeal against your own removal', (await page.locator('[data-appeal]').count()) === 0);
  page = await open('moderation.html?case=MOD-DEMO-27&as=sameer');
  await button(page, 'Restore the picture').click();
  await decide(page, { text: 'Written agreement attached.' });
  check('another reviewer can restore it', /Picture restored/.test(await main(page)));
  page = await open('moderation.html?case=MOD-DEMO-34&as=sameer');
  check('a customer’s words cannot be edited', (await page.locator('#main textarea, #main [contenteditable]').count()) === 0);
  await button(page, 'Publish as written').click();
  await passkey(page);
  check('a review can be published as written', /Published as written/.test(await main(page)));

  /* ---------- a disputed booking ---------- */
  page = await open('queue.html?reset=1&as=farah');
  await link(page, 'Booking disputed by the customer').click();
  check('nothing about the customer shows before opening', !/Kiran|377/.test(await main(page)));
  await button(page, 'Open for 60 minutes').click();
  await decide(page, { text: '' });
  check('opening needs a reason', /Choose a reason/.test(await page.locator('#decide .msg').innerText()));
  await decide(page, { reason: 'Resolving the dispute assigned to me' });
  check('both answers are shown side by side', /₹12,000[\s\S]*₹10,000/.test(await main(page)));
  check('staff have no way to confirm for the customer', (await page.getByRole('button', { name: /confirm (the )?booking/i }).count()) === 0 && /cannot confirm a booking/.test(await main(page)));
  await button(page, 'Add a callback note').click();
  await decide(page, { text: 'Customer says the morning only.' });
  check('a callback note is marked as not the customer’s answer', /not a customer answer/.test(await main(page)));
  await button(page, 'End access now').click();
  check('ending access hides the customer again', !/Kiran/.test(await main(page)));
  await button(page, 'Open for 60 minutes').click();
  await decide(page, { reason: 'The studio contacted us' });
  await button(page, 'Ask the studio to correct it').click();
  await page.getByRole('button', { name: 'play the studio correcting it and the customer confirming' }).click();
  check('the dispute closes on the customer’s own answer', /Resolved, customer confirmed/.test(await main(page)));
  page = await open('case.html?id=SU-DEMO-52&as=farah');
  check('withdrawn details are not shown to support', !/\+91|Name/.test(await main(page)));
  page = await open('case.html?id=SU-DEMO-53&as=farah');
  await button(page, 'Send the customer their link').click();
  check('only the customer adds a creator', /Link sent/.test(await main(page)));

  /* ---------- recovery: two people ---------- */
  page = await open('recovery.html?id=RC-DEMO-21&as=farah');
  check('support cannot send before every check', await page.locator('[data-recommend]').isDisabled());
  for (const box of await page.locator('[data-check]').all()) await box.check();
  await button(page, 'Send for a second decision').click();
  check('the person who checked cannot approve', /someone else decides/.test(await main(page)) && (await page.locator('[data-approve]').count()) === 0);
  await page.getByRole('link', { name: 'Preview: continue as Priya Naik' }).click();
  check('approval waits out the waiting period', await page.locator('[data-approve]').isDisabled());
  await button(page, 'skip to 27 December, 15:00').click();
  await button(page, 'Approve recovery').click();
  await decide(page, { text: 'All three checks match.' });
  await passkey(page);
  check('a second person approves recovery', /Recovery approved/.test(await main(page)));
  page = await open('recovery.html?id=TR-DEMO-4&as=farah');
  for (const box of await page.locator('[data-check]').all()) await box.check();
  check('a transfer waits for the new owner', await page.locator('[data-recommend]').isDisabled());
  await button(page, 'play the new owner verifying').click();
  check('then it can go for a second decision', await page.locator('[data-recommend]').isEnabled());
  page = await open('recovery.html?id=PR-DEMO-8&as=farah');
  await button(page, 'Record as completed').click();
  await passkey(page);
  check('a deletion request is recorded as done', /Completed/.test(await main(page)));

  /* ---------- money ---------- */
  page = await open('queue.html?reset=1&as=rohit');
  await link(page, 'Refund asked for a month not yet started').click();
  await button(page, 'Approve the full refund').click();
  await passkey(page);
  check('an approved refund is only sent, not done', /Sent is not the same as reaching the bank/.test(await main(page)));
  await button(page, 'Ask the provider for the result').click();
  check('it shows as refunded once the provider says so', /Refunded/.test(await main(page)));
  page = await open('finance.html?id=RF-DEMO-10&as=rohit');
  check('a failed refund is checked before resending', (await page.locator('[data-resend]').count()) === 0);
  await button(page, 'Check with the provider').click();
  await button(page, 'Send the refund again').click();
  await passkey(page);
  check('then sent again', /Sent again/.test(await main(page)));
  page = await open('finance.html?id=HD-DEMO-9&as=rohit');
  check('a mismatched amount cannot buy a month', (await page.getByRole('button', { name: /grant|approve|activate/i }).count()) === 0);
  await button(page, 'Check with the provider').click();
  await button(page, 'Return ₹1,000.00 to the source').click();
  await passkey(page);
  check('it can only be returned', /Return sent/.test(await main(page)));
  page = await open('finance.html?id=CB-DEMO-3&as=rohit');
  check('no refund while the bank dispute is open', await button(page, 'Refund blocked by the dispute').isDisabled());
  page = await open('finance.html?id=RF-DEMO-14&as=rohit');
  check('you cannot approve your own refund', await button(page, 'Approve').isDisabled());
  page = await open('finance.html?id=DP-DEMO-4&as=rohit');
  await button(page, 'Refund the second charge').click();
  await passkey(page);
  check('a double charge is returned', /Refund sent/.test(await main(page)));

  /* ---------- the owner ---------- */
  page = await open('queue.html?reset=1&as=anjali');
  await page.goto(url('expansion.html?area=mahad'));
  await button(page, 'Send private invitation').click();
  check('an invitation needs a creator', /Choose at least one/.test(await main(page)));
  await page.locator('[name=who][value="Shree Ganesh"]').check();
  await button(page, 'Send private invitation').click();
  check('and is recorded', /Invitation sent/.test(await main(page)));
  page = await open('expansion.html?area=shrivardhan&as=anjali');
  check('small demand is not put in numbers', /fewer than 5/.test(await main(page)));
  await page.locator('[name=who]:enabled').first().check();
  await button(page, 'Send private invitation').click();
  check('inviting early needs a reason', await page.locator('#decide[open]').isVisible());

  page = await open('catalogue.html?as=anjali');
  await button(page, 'Preview impact').first().click();
  check('a change shows what it affects', /Katha Films/.test(await page.locator('#impact').innerText()));
  await page.locator('[data-publish]').click();
  await passkey(page);
  check('then it can be published', /Published 26 December/.test(await main(page)));
  await button(page, 'Draft a change').first().click();
  await decide(page, { reason: 'Close it to new applications', text: 'Trial pause.' });
  check('a new change starts as a draft', (await button(page, 'Preview impact').count()) === 2);

  page = await open('reports.html?as=anjali');
  check('booking value and revenue are separate', /Booking value[\s\S]*Subscription money/.test(await main(page)) && /never FrameSetu revenue/.test(await main(page)));
  await button(page, 'Export').click();
  await decide(page, { reason: 'Demand', text: '' });
  check('an export needs a reason', /Write the reason/.test(await page.locator('#decide .msg').innerText()));
  await decide(page, { reason: 'Demand', text: 'Monthly planning' });
  check('the export is listed with an expiry', /Monthly planning[\s\S]*27 December/.test(await main(page)));
  await button(page, 'Remove link').first().click();
  check('and its link can be removed', /Link removed/.test(await main(page)));
  page = await open('reports.html?as=rohit');
  await button(page, 'Export').click();
  check('finance can export money only', (await page.locator('#decide option').count()) === 2);

  page = await open('staff.html?as=anjali');
  check('nobody changes their own access', (await page.locator('[data-remove="anjali"]').count()) === 0);
  await button(page, 'Invite someone').click();
  await page.locator('#invite [name=email]').fill('new@example.com');
  await page.locator('#invite [name=role]').selectOption('Finance');
  await page.locator('#invite [type=submit]').click();
  await passkey(page);
  check('a finance invitation needs a second owner', /Waiting for Kavya Joshi/.test(await main(page)));
  await page.locator('[data-remove="priya"]').click();
  await decide(page, { reason: 'Left the team', text: 'Last day today.' });
  await passkey(page);
  check('removal signs the person out', /Signed out/.test(await main(page)));
  await button(page, 'Approve until 10 January').click();
  await passkey(page);
  check('a temporary role has an end date', /Finance until 10 January/.test(await main(page)));
  await page.goto(url('history.html'));
  check('each decision is in the audit trail', /Approved a temporary Finance role[\s\S]*Removed access for Priya Naik[\s\S]*Invited new@example\.com/.test(await main(page)));
  check('the audit trail cannot be edited', (await page.locator('#main [data-remove], #main textarea, #main [data-delete]').count()) === 0);

  page = await open('history.html?as=farah');
  check('a withdrawn customer cannot be messaged', /Cannot be sent/.test(await main(page)) && (await button(page, 'Send again').count()) === 1);
  await button(page, 'Send again').click();
  check('a failed message can be queued again', /Queued again/.test(await main(page)));
  page = await open('history.html?tab=recovery&as=anjali');
  check('the restore drill is shown as not done', /Not practised yet/.test(await main(page)));

  // no dead links between the screens
  const missing = new Set();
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
