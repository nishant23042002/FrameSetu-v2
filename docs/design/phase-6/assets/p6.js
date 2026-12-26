// Design review only. Every person, request, price, date and payment here is fictional.
(() => {
  const F = window.FS;
  const S = window.FS5;
  const { esc } = F;

  // the walkthroughs on the index start from a clean tab
  if (F.params.get('reset') === '1') {
    ['me', 'paid', 'draft', 'live', 'lead', 'change', 'removed', 'devices', 'invite', 'factor'].forEach((key) => S.store.drop(`fs-p6-${key}`));
    const clean = new URL(location.href);
    clean.searchParams.delete('reset');
    history.replaceState(null, '', clean.href);
  }

  const biz = {
    id: 'ganesh', name: 'Shree Ganesh Digital Photo Studio & Wedding Films', short: 'Shree Ganesh', mono: 'SG', owner: 'Nitin Kadam', phone: '+91 ••••• ••210', town: 'Mangaon', since: 2009,
    intro: 'A family studio covering weddings, engagements and birthdays around Mangaon.',
    introMr: 'लग्न, साखरपुडा आणि वाढदिवसाचे फोटो व व्हिडिओ.',
    offers: [
      { service: 'photo.wedding', min: 5000, max: 25000, unit: 'per event', towns: ['Mangaon', 'Roha'] },
      { service: 'film.event', min: 5000, max: 25000, unit: 'per event', towns: ['Mangaon', 'Roha'] },
    ],
  };

  /* ---------- who is signed in ---------- */
  // With nothing stored, the pages show a studio that has been live since 1 December.
  // A studio created in this tab has no history, so none of the sample history is shown for it.
  const SAMPLE = { fresh: false, stage: 'live', published: '1 December 2026, 10:00 IST', ends: '1 January 2027, 10:00 IST', left: '6 days left' };
  const NEW_LIVE = { fresh: true, stage: 'live', published: '26 December 2026, 14:10 IST', ends: '26 January 2027, 14:10 IST', left: '31 days left' };
  const me = () => S.store.get('fs-p6-me', SAMPLE);
  const setMe = (value) => S.store.set('fs-p6-me', value);
  const paid = () => S.store.get('fs-p6-paid', null);

  const note = (key) => S.store.get(`fs-p6-${key}`, {});
  const setNote = (key, id, value) => S.store.set(`fs-p6-${key}`, { ...note(key), [id]: value });

  /* ---------- leads: only this studio's own assignments ---------- */
  const TONE = { New: 'act', Contacted: '', 'In discussion': '', Quoted: 'good', Booked: 'good', Completed: 'good', Declined: '', Lost: '', Withdrawn: '', Cancelled: '' };
  const tag = (label, tone = TONE[label] ?? '') => `<span class="status ${tone}">${label}</span>`;

  const leads = [
    { ref: 'FS-DEMO-1121', service: 'film.event', occasion: 'Birthday', town: 'Mangaon', date: '9 January 2027', received: '26 December, 09:40', status: 'New', customer: 'Rahul Sawant', budget: 'Not shared', message: 'A short highlight video for our daughter’s first birthday.' },
    { ref: 'FS-DEMO-1042', service: 'photo.wedding', occasion: 'Wedding', town: 'Roha', date: '14 February 2027', received: '22 December, 18:05', status: 'Quoted', customer: 'Asha Patil', budget: 'Up to ₹30,000', message: 'Haldi on the morning before, if you can cover it.', quote: { version: 1, total: 19000, advance: 5000, until: '2 January 2027', sent: '23 December' } },
    { ref: 'FS-DEMO-1088', service: 'photo.wedding', occasion: 'Engagement', town: 'Mangaon', date: '17 January 2027', received: '19 December, 11:20', status: 'Booked', customer: 'Sneha More', budget: 'Not shared', message: 'Engagement at the community hall, evening.', booking: { total: 16000, advance: null, reported: '24 December', customer: 'Awaiting response' } },
    { ref: 'FS-DEMO-0930', service: 'photo.wedding', occasion: 'Wedding', town: 'Roha', date: '5 January 2027', received: '8 December, 16:45', status: 'Booked', customer: 'Kiran Jadhav', budget: 'Up to ₹15,000', message: 'Morning ceremony only.', booking: { total: 12000, advance: 2000, reported: '14 December', customer: 'Disputed' } },
    { ref: 'FS-DEMO-0860', service: 'film.event', occasion: 'Birthday', town: 'Mangaon', date: '13 December 2026', received: '2 December, 10:10', status: 'Booked', customer: 'Meera Pawar', budget: 'Not shared', message: 'Birthday party at home.', eventPassed: true, booking: { total: 8000, advance: 2000, reported: '4 December', customer: 'Confirmed' } },
    { ref: 'FS-DEMO-0912', service: 'photo.wedding', occasion: 'Wedding', town: 'Mangaon', date: '28 February 2027', received: '6 December, 08:30', status: 'Lost', customer: 'Vikas Gharat', budget: 'Not shared', message: 'Two day wedding.', reason: 'Chose another studio' },
    { ref: 'FS-DEMO-0901', service: 'photo.wedding', occasion: 'Wedding', town: 'Roha', date: 'February 2027', received: '4 December', status: 'Withdrawn', withdrawn: '10 December' },
  ];
  const mine = () => (me().fresh ? [] : leads.map((l) => ({ ...l, ...note('lead')[l.ref] })));
  const lead = (ref) => mine().find((l) => l.ref === ref);
  const update = (ref, changes) => setNote('lead', ref, { ...note('lead')[ref], ...changes });
  const serviceName = (code) => F.service(code).name;
  const title = (l) => `${serviceName(l.service).charAt(0)}${serviceName(l.service).slice(1).toLowerCase()} in ${l.town}`;

  /* ---------- money ---------- */
  const money = (n) => `₹${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  // The tax rate is an example only. The accountant has not confirmed it.
  const plan = { base: 999, tax: 179.82, fee: 0, total: 1178.82 };
  const breakdown = () => `<dl class="spec money">
    <div><dt>One month, one business</dt><dd>${money(plan.base)}</dd></div>
    <div><dt>Tax (example rate 18%, not yet confirmed)</dt><dd>${money(plan.tax)}</dd></div>
    <div><dt>Payment fee</dt><dd>${money(plan.fee)}</dd></div>
    <div><dt><strong>Total you pay</strong></dt><dd><strong>${money(plan.total)}</strong></dd></div></dl>`;

  /* ---------- page frame ---------- */
  const LINKS = [['dashboard.html', 'Dashboard'], ['leads.html', 'Leads'], ['listing.html', 'Listing'], ['billing.html', 'Billing']];
  const boot = ({ area = 'studio', active = '' } = {}) => {
    F.boot({});
    const head = document.querySelector('.site-head');
    const brand = head.querySelector('.brand');
    const full = head.querySelector('.nav-full');
    const menu = head.querySelector('.menu nav');
    const join = head.querySelector('.join');
    const link = ([href, label]) => `<a href="${href}" ${href === active ? 'aria-current="page"' : ''}>${label}</a>`;
    if (area === 'join') {
      full.innerHTML = '<a href="../phase-4/discover.html">Discover</a><a href="signin.html?returning=1">Creator sign in</a>';
      menu.innerHTML = '<a href="../phase-4/discover.html">Discover</a><a href="signin.html?returning=1">Creator sign in</a><button type="button" data-help>Help</button>';
      join.href = 'signin.html';
      join.removeAttribute('data-demo');
    } else {
      head.classList.add('creator-head');
      brand.href = area === 'studio' ? 'dashboard.html' : 'join.html';
      brand.insertAdjacentHTML('afterend', '<span class="creator-tag">Creator</span>');
      join.outerHTML = '<button type="button" class="btn btn-quiet help" data-help>Help</button>';
      const helpLink = '<button type="button" data-help>Help</button>';
      if (area === 'studio') {
        full.innerHTML = LINKS.map(link).join('');
        menu.innerHTML = [...LINKS, ['account.html', 'Security and devices'], ['coverage.html', 'Coverage invitations']].map(link).join('') + `${helpLink}<a href="signin.html?state=signedout">Sign out</a>`;
      } else {
        full.innerHTML = '';
        menu.innerHTML = [['dashboard.html', 'Dashboard'], ['join.html', 'Pricing and terms']].map(link).join('') + helpLink;
      }
    }
    document.querySelector('.foot-links').innerHTML = '<a href="join.html">Pricing and terms</a><a href="../phase-3/homepage.html">Public site</a><button type="button" data-help>Help</button>';
    document.querySelector('.foot p').textContent = 'Design review preview. The studio, customers, requests, prices, dates and payments are fictional. Nothing is sent, charged or stored.';
  };

  const help = () => F.dialog('help', 'Creator help', `
    <p>Ask about your application, a lead, a booking or a payment. Include your reference if you have one.</p>
    <p class="note-box">Support never asks for your one-time code or your card or bank details.</p>
    <a class="btn btn-gold" href="../phase-8/guide.html?page=contact&topic=${location.pathname.endsWith("billing.html") || location.pathname.endsWith("payments.html") ? "billing" : "application"}">Open a support case</a>`);
  document.addEventListener('click', (e) => { if (e.target.closest('[data-help]')) { e.preventDefault(); help(); } });

  // customer details stay hidden on a device that has not passed the second check
  const locked = () => F.params.get('state') === 'newdevice';
  const wall = (heading) => `<header class="page-head"><h1>${heading}</h1><p>Confirm this device before any customer details are shown.</p></header>
    <div class="empty"><h2>This device is new to us</h2><p>A text message code is not enough on its own. Use your passkey or authenticator app.</p><div class="btn-row"><a class="btn btn-gold" href="signin.html?state=newdevice">Confirm this device</a><button type="button" class="btn" data-help>Get help</button></div></div>`;

  window.FS6 = { biz, me, setMe, SAMPLE, NEW_LIVE, paid, note, setNote, leads, mine, lead, update, title, serviceName, tag, money, plan, breakdown, boot, help, locked, wall, esc };
})();
