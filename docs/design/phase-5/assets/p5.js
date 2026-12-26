// Design review only. Enquiry and account behaviour on top of the approved Phase 4 kit.
// Nothing is sent or stored anywhere except this browser tab's session.
(() => {
  const F = window.FS;
  const { D, esc, inr } = F;
  const P4 = /^(discover|shortlist|compare|creator|category|service|style|salon|location|package|project|request)\.html/;

  const store = {
    get(key, fallback) { try { return JSON.parse(sessionStorage.getItem(key)) ?? fallback; } catch { return fallback; } },
    set(key, value) { try { sessionStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode */ } },
    drop(key) { try { sessionStorage.removeItem(key); } catch { /* private mode */ } },
  };
  const mask = (phone) => `+91 ••••• ••${String(phone || '000').replace(/\D/g, '').slice(-3)}`;

  /* ---------- demo account ---------- */
  const account = () => store.get('fs-p5-account', null);
  // extra marks an account made in this tab, which has none of the sample history
  const signIn = (name, phone = '000', extra = {}) => store.set('fs-p5-account', { name, phone: mask(phone), ...extra });
  const signOut = () => store.drop('fs-p5-account');
  if (F.params.get('signed') === '1') signIn('Asha');
  if (F.params.get('signed') === '0') signOut();

  /* ---------- sample requests: every person, price and message here is fictional ---------- */
  const TODAY = '26 December';
  const enquiries = [
    {
      ref: 'FS-DEMO-1042', title: 'Wedding photography in Roha', occasion: 'Wedding', town: 'Roha', date: '14 February 2027', sent: '22 December 2026', budget: 'Up to ₹30,000, shared',
      recipients: [
        { id: 'mira', service: 'photo.wedding', status: 'quoted', quote: 'mira-2', message: 'We are free on 14 February. I have included the haldi morning, since you mentioned it.' },
        { id: 'ganesh', service: 'photo.wedding', status: 'quoted', quote: 'ganesh-1', message: 'आम्ही १४ फेब्रुवारीला उपलब्ध आहोत. The quote with album is attached.' },
        { id: 'saanjh', service: 'photo.wedding', status: 'question', message: 'Are the ceremony and reception at the same venue?' },
      ],
      history: [['24 December', 'Mira & Co. sent a revised quote'], ['23 December', 'Shree Ganesh sent a quote'], ['23 December', 'Saanjh Studio asked a question'], ['22 December', 'You sent this request to three creators']],
    },
    {
      ref: 'FS-DEMO-0977', title: 'Wedding in Roha: photography, film and makeup', occasion: 'Wedding', town: 'Roha', date: '21 January 2027', sent: '2 December 2026', budget: 'Not shared',
      recipients: [
        { id: 'mira', service: 'photo.wedding', status: 'booked', quote: 'mira-3', total: 28000, advance: 8000, answer: 'You confirmed the booking, the date and the total.' },
        { id: 'aabha', service: 'makeup.bridal', status: 'reported', quote: 'aabha-1', total: 11000, advance: null, message: 'Booked for the muhurta. Start time 5:30 am.' },
        { id: 'katha', service: 'film.wedding', status: 'quoted', quote: 'katha-1', message: 'Two camera operators confirmed. The quote is attached.' },
      ],
      history: [['23 December', 'Katha Films sent a quote'], ['22 December', 'Aabha Studio reported a booking'], ['12 December', 'You confirmed your booking with Mira & Co.'], ['10 December', 'Mira & Co. reported a booking'], ['2 December', 'You sent this request to three creators']],
    },
    {
      ref: 'FS-DEMO-0815', title: 'Engagement photography in Roha', occasion: 'Engagement', town: 'Roha', date: '6 December 2026', sent: '8 November 2026', budget: 'Not shared',
      recipients: [{ id: 'mira', service: 'photo.engagement', status: 'completed', total: 12000, advance: 3000, answer: 'You confirmed the booking and the date. You chose not to confirm the total.' }],
      history: [['8 December', 'Mira & Co. marked the work completed'], ['12 November', 'You confirmed the booking'], ['8 November', 'You sent this request to one creator']],
    },
  ];

  const quotes = {
    'mira-2': {
      id: 'mira-2', ref: 'FS-DEMO-1042', creator: 'mira', service: 'photo.wedding', version: 2, issued: '24 December 2026', expires: '5 January 2027', total: 32000, advance: 9600,
      items: [['Wedding day coverage, two photographers, up to 10 hours', 26000], ['Haldi morning, 3 hours', 4000], ['Printed album, 30 pages', 2000], ['Travel within Roha', 0]],
      includes: ['Two photographers', '300 edited photos', 'Haldi morning', 'Printed album of 30 pages', 'Private online gallery'], excludes: ['Drone photography', 'Video', 'Pre-wedding session'],
      delivery: 'Gallery in 4 to 6 weeks, album 3 weeks after you choose photos', cancellation: 'Advance returned if cancelled 30 days or more before the event.', travel: 'Included within Roha', extras: 'Extra hours are charged per hour',
      tax: 'No tax added by this creator', message: 'This is above our usual range because it adds the haldi morning and an album.', previous: 'mira-1',
    },
    'mira-1': {
      id: 'mira-1', ref: 'FS-DEMO-1042', creator: 'mira', service: 'photo.wedding', version: 1, issued: '23 December 2026', expires: '5 January 2027', total: 26000, advance: 7800, superseded: 'mira-2',
      items: [['Wedding day coverage, two photographers, up to 10 hours', 26000], ['Travel within Roha', 0]],
      includes: ['Two photographers', '300 edited photos', 'Private online gallery'], excludes: ['Haldi morning', 'Printed album', 'Drone photography'],
      delivery: 'Gallery in 4 to 6 weeks', cancellation: 'Advance returned if cancelled 30 days or more before the event.', travel: 'Included within Roha', extras: 'Extra hours are charged per hour', tax: 'No tax added by this creator', message: '',
    },
    'ganesh-1': {
      id: 'ganesh-1', ref: 'FS-DEMO-1042', creator: 'ganesh', service: 'photo.wedding', version: 1, issued: '23 December 2026', expires: '2 January 2027', total: 19000, advance: 5000,
      items: [['One photographer, one day', 13000], ['Printed album, 40 pages', 5000], ['Travel from Mangaon to Roha', 1000]],
      includes: ['One photographer', '200 edited photos', 'Printed album of 40 pages'], excludes: ['Haldi morning', 'Video', 'Drone photography'],
      delivery: 'Album in 8 weeks', cancellation: 'Advance is not returned within 15 days of the event.', travel: '₹1,000 from Mangaon', extras: 'Second album and extra pages on request', tax: 'No tax added by this creator', message: '',
    },
    'mira-3': {
      id: 'mira-3', ref: 'FS-DEMO-0977', creator: 'mira', service: 'photo.wedding', version: 1, issued: '4 December 2026', expires: '31 December 2026', total: 28000, advance: 8000,
      items: [['Wedding day coverage, two photographers, up to 10 hours', 28000], ['Travel within Roha', 0]],
      includes: ['Two photographers', '300 edited photos', 'Private online gallery'], excludes: ['Printed album', 'Drone photography'],
      delivery: 'Gallery in 4 to 6 weeks', cancellation: 'Advance returned if cancelled 30 days or more before the event.', travel: 'Included within Roha', extras: 'Extra hours are charged per hour', tax: 'No tax added by this creator', message: '',
    },
    'aabha-1': {
      id: 'aabha-1', ref: 'FS-DEMO-0977', creator: 'aabha', service: 'makeup.bridal', version: 1, issued: '6 December 2026', expires: '5 January 2027', total: 11000, advance: 2000,
      items: [['Bridal look with hair, draping and lashes', 9500], ['Early start before 6 am', 500], ['Travel from Pen to Roha', 1000]],
      includes: ['HD makeup', 'Hair styling', 'Saree draping', 'Lashes'], excludes: ['Trial session', 'Family makeup', 'Jewellery and flowers'],
      delivery: 'On the morning of 21 January 2027', cancellation: 'Advance returned if cancelled 15 days or more before the date.', travel: '₹1,000 from Pen', extras: 'Trial session on request', tax: 'No tax added by this creator', message: '',
    },
    'katha-1': {
      id: 'katha-1', ref: 'FS-DEMO-0977', creator: 'katha', service: 'film.wedding', version: 1, issued: '23 December 2026', expires: '10 January 2027', total: 36000, advance: 14400,
      items: [['Wedding film, two camera operators, up to 12 hours', 34000], ['Travel from Alibag to Roha', 2000]],
      includes: ['Highlight film of 4 to 6 minutes', 'Full ceremony edit', 'Two short reels'], excludes: ['Drone filming', 'Raw footage', 'Same-day edit'],
      delivery: '6 to 8 weeks', cancellation: 'Advance returned if cancelled 45 days or more before the event.', travel: '₹2,000 from Alibag', extras: 'A third camera on request', tax: 'No tax added by this creator', message: '',
    },
  };

  const statusLabel = {
    sent: ['Sent', ''], waiting: ['Waiting for a reply', ''], question: ['Asked you a question', 'act'], quoted: ['Quote received', 'good'], reported: ['Booking needs your answer', 'act'],
    booked: ['Booking confirmed by you', 'good'], completed: ['Completed', 'good'], withdrawn: ['Sharing withdrawn', ''], delayed: ['Saved, message delayed', ''], declined: ['Declined', ''],
  };
  const status = (key) => `<span class="status ${statusLabel[key][1]}">${statusLabel[key][0]}</span>`;

  // the request made in this tab, if any, joins the samples
  const sentRequest = () => {
    const sent = store.get('fs-p5-sent', null);
    if (!sent) return null;
    return {
      ref: 'FS-DEMO-1104', title: sent.title, occasion: sent.occasion, town: sent.town || 'Online', date: sent.dateText, sent: '26 December 2026', budget: sent.budgetText, reminders: sent.reminders,
      recipients: sent.recipients.map((r) => ({ id: r.id, service: r.service, status: 'waiting' })),
      history: [[TODAY, `You sent this request to ${['one creator', 'two creators', 'three creators'][sent.recipients.length - 1]}`]],
    };
  };
  const enquiry = (ref) => (ref === 'FS-DEMO-1104' ? sentRequest() : enquiries.find((e) => e.ref === ref)) || enquiries[0];

  // one answer to "what is in this account", used by every account page
  const linkedRefs = () => {
    const sent = store.get('fs-p5-sent', null);
    const refs = store.get('fs-p5-linked', ['FS-DEMO-1042', 'FS-DEMO-0977']);
    return [...new Set(sent && !sent.guest ? ['FS-DEMO-1104', ...refs] : refs)].filter((ref) => ref !== 'FS-DEMO-1104' || sent);
  };
  // linked requests where at least one creator still has the customer's details
  const sharing = () => linkedRefs().map(enquiry)
    .map((e) => ({ e, list: e.recipients.filter((r) => !(store.get('fs-p5-withdrawn', {}))[`${e.ref}:${r.id}`] && r.status !== 'completed') }))
    .filter(({ list }) => list.length);

  /* ---------- page frame ---------- */
  const boot = (opts = {}) => {
    F.boot(opts);
    // the shared header and footer point at pages that live in the Phase 4 folder
    document.querySelectorAll('.site-head a[href], .foot a[href]').forEach((a) => {
      const href = a.getAttribute('href');
      if (P4.test(href)) a.setAttribute('href', `../phase-4/${href}`);
    });
    document.querySelector('.foot-links').insertAdjacentHTML('afterbegin', '<a href="track.html">Track an enquiry</a>');
    document.querySelector('.foot p').textContent = 'Design review preview. People, requests, quotes, messages and numbers are fictional. Nothing is sent, charged or stored.';
  };

  const accountTabs = (current) => `<nav class="tabs" aria-label="Your account">${[['my-enquiries.html', 'My enquiries'], ['saved.html', 'Saved'], ['settings.html', 'Settings'], ['security.html', 'Devices']]
    .map(([href, label]) => `<a href="${href}" ${href === current ? 'aria-current="page"' : ''}>${label}</a>`).join('')}</nav>`;

  const signInWall = (back, what) => `<div class="empty"><h2>Sign in to see ${what}</h2><p>An account is optional. A request sent as a guest can always be opened with its reference and your number.</p><div class="btn-row"><a class="btn btn-gold" href="signin.html?return=${back}">Sign in</a><a class="btn" href="track.html">Track an enquiry</a></div></div>`;

  /* ---------- one-time code ---------- */
  // state: '', 'wrong', 'expired', 'locked' or 'limit'
  const otp = (host, { phone, purpose, action = 'Verify and continue', state = '', onDone, onChange }) => {
    let tries = 5;
    let wait = 60;
    host.innerHTML = `<form class="form" novalidate>
      <p>If ${mask(phone)} can receive messages, a six-digit code is on its way. It works for five minutes and only to ${purpose}.</p>
      <label class="field">Six-digit code<input class="otp" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-describedby="otp-msg"></label>
      <p class="msg" id="otp-msg" role="alert"></p>
      <button type="submit" class="btn btn-gold">${action}</button>
      <div class="btn-row"><button type="button" class="link" data-resend disabled></button>${onChange ? '<button type="button" class="link" data-change>Change number</button>' : ''}</div>
      <p class="small muted">Design preview: any six digits work, and 000000 shows the wrong-code message.</p>
    </form>`;
    const form = host.querySelector('form');
    const { code } = form.elements;
    const msg = form.querySelector('.msg');
    const resend = form.querySelector('[data-resend]');
    const submit = form.querySelector('[type=submit]');
    const tick = () => {
      resend.disabled = wait > 0;
      resend.textContent = wait > 0 ? `Send a new code in ${wait}s` : 'Send a new code';
      if (wait > 0) wait -= 1;
    };
    tick();
    const timer = setInterval(() => { if (!form.isConnected) clearInterval(timer); else tick(); }, 1000);
    const say = (text, lock) => {
      msg.textContent = text;
      code.setAttribute('aria-invalid', text ? 'true' : 'false');
      code.disabled = submit.disabled = Boolean(lock);
    };
    // once locked or limited, the countdown stops and no new code is offered
    const hold = (text) => { clearInterval(timer); resend.disabled = true; resend.textContent = text; };
    if (state === 'wrong') say('That code is not right. You have 4 tries left.');
    if (state === 'expired') { wait = 0; tick(); say('That code has expired. Send a new one.'); }
    if (state === 'locked') { say('Five wrong tries. Wait 10 minutes, then send a new code.', true); hold('New code in 10 minutes'); }
    if (state === 'limit') { say('Five codes have been sent to this number in the last hour. Try again later.', true); hold('No more codes for now'); }
    resend.addEventListener('click', () => { wait = 60; tick(); say(''); code.value = ''; code.focus(); F.toast('A new code would replace the old one.'); });
    form.querySelector('[data-change]')?.addEventListener('click', onChange);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!/^\d{6}$/.test(code.value)) return say('Enter all six digits.');
      if (code.value === '000000') {
        tries -= 1;
        if (tries <= 0) hold('New code in 10 minutes');
        return say(tries > 0 ? `That code is not right. You have ${tries} ${tries === 1 ? 'try' : 'tries'} left.` : 'Five wrong tries. Wait 10 minutes, then send a new code.', tries <= 0);
      }
      clearInterval(timer);
      return onDone();
    });
    return form;
  };

  /* ---------- what was decided in this tab ---------- */
  const note = (key) => store.get(`fs-p5-${key}`, {});
  const setNote = (key, id, value) => store.set(`fs-p5-${key}`, { ...note(key), [id]: value });
  const liveStatus = (ref, r) => {
    if (note('withdrawn')[`${ref}:${r.id}`]) return 'withdrawn';
    const answer = note('booking')[`${ref}:${r.id}`];
    if (answer?.outcome === 'yes') return 'booked';
    return r.status;
  };

  const openContact = (id) => {
    const c = F.creator(id);
    const buttons = [c.call && 'Call', c.whatsapp && 'WhatsApp'].filter(Boolean).map((label) => `<button type="button" class="btn" data-demo="${label} would open with the business number.">${label}</button>`).join('');
    F.dialog('contact', `Contact ${esc(c.name)}`, `<p>Calls and WhatsApp happen outside FrameSetu. We do not see them, so they do not change the status here.</p>
      ${buttons ? `<div class="btn-row">${buttons}</div>` : '<p class="note-box">This creator has not allowed direct contact. Reply to them on your private page.</p>'}
      <p class="small muted">Never send anyone your private link or one-time code.</p>`);
  };

  /* ---------- report and support ---------- */
  const openReport = (about) => {
    const el = F.dialog('report', 'Report a problem', `<p class="small muted">About: ${esc(about)}</p><a class="link" href="../phase-8/guide.html?page=report&kind=enquiry&creator=${F.D.creators.find(c => about.includes(c.name))?.id || ''}">Add evidence or request a follow-up</a><p>Your name is not shown to the creator.</p>
      <form class="dlg-body" style="padding:0">
        <label class="field">Reason<select name="reason" required><option value="">Choose a reason</option>${['Impersonation', 'Misleading price or quote', 'Misuse of images', 'Privacy', 'Unwanted messages', 'Abuse', 'Safety', 'Something else'].map((r) => `<option>${r}</option>`).join('')}</select></label>
        <label class="field"><span>What happened <span class="opt">(optional)</span></span><textarea name="detail"></textarea></label>
        <button type="submit" class="btn btn-gold">Send report</button>
        <p role="status"></p>
      </form>`);
    el.querySelector('form').addEventListener('submit', (e) => {
      e.preventDefault();
      el.querySelector('[role=status]').textContent = 'Report received. Reference RP-DEMO-31. Urgent safety and privacy reports are looked at first. (Design preview: nothing was sent.)';
    });
  };
  const openSupport = () => F.dialog('support', 'Ask for help', `
    <p>Support can help when you cannot reach your number, a booking is wrong or sharing needs to stop.</p>
    <p class="note-box">Support never asks for your one-time code. A screenshot or a creator’s word cannot give anyone access to your request.</p>
    <a class="btn btn-gold" href="../phase-8/guide.html?page=contact&topic=enquiry&ref=${encodeURIComponent(F.params.get("ref") || "")}">Open a support case</a>`);

  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-report],[data-support]');
    if (!t) return;
    if (t.dataset.report) openReport(t.dataset.report);
    else openSupport();
  });

  window.FS5 = { store, mask, account, signIn, signOut, linkedRefs, sharing, enquiries, enquiry, quotes, status, boot, accountTabs, signInWall, otp, openReport, openSupport, openContact, note, setNote, liveStatus, inr, D };
})();
