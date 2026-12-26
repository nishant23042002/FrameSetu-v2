// Design review only. Every staff member, creator, customer, case, payment and number is fictional.
(() => {
  const F = window.FS;
  const S = window.FS5;
  const { esc } = F;

  const PEOPLE = {
    priya: { name: 'Priya Naik', roles: ['reviewer'] },
    sameer: { name: 'Sameer Desai', roles: ['reviewer'] },
    farah: { name: 'Farah Shaikh', roles: ['support'] },
    rohit: { name: 'Rohit Kulkarni', roles: ['finance'] },
    // a founder who also runs a studio, so the own-business rule can be seen
    anjali: { name: 'Anjali Rane', roles: ['owner', 'reviewer'], business: 'Rane Frames' },
  };
  const ROLES = { reviewer: 'Reviewer', support: 'Support', finance: 'Finance', owner: 'Platform owner' };
  const NAV = {
    reviewer: [['queue.html', 'Queue'], ['moderation.html', 'Moderation'], ['recovery.html', 'Recovery']],
    support: [['queue.html', 'Queue'], ['case.html', 'Cases'], ['recovery.html', 'Recovery'], ['history.html', 'Deliveries']],
    finance: [['queue.html', 'Queue'], ['finance.html', 'Payments'], ['reports.html', 'Revenue']],
    owner: [['queue.html', 'Overview'], ['reports.html', 'Reports'], ['expansion.html', 'Expansion'], ['catalogue.html', 'Catalogue'], ['staff.html', 'Staff'], ['history.html', 'History']],
  };

  // the walkthroughs on the index start from a clean tab
  const KEYS = ['me', 'out', 'apps', 'mod', 'case', 'recovery', 'finance', 'catalogue', 'expansion', 'exports', 'staff', 'history', 'audit'];
  if (F.params.get('reset') === '1') {
    KEYS.forEach((key) => S.store.drop(`fs-p7-${key}`));
    const clean = new URL(location.href);
    clean.searchParams.delete('reset');
    history.replaceState(null, '', clean.href);
  }
  const asked = F.params.get('as');
  if (PEOPLE[asked]) {
    const role = F.params.get('role');
    S.store.set('fs-p7-me', { id: asked, role: PEOPLE[asked].roles.includes(role) ? role : PEOPLE[asked].roles[0] });
    S.store.drop('fs-p7-out');
  }

  let me = S.store.get('fs-p7-me', null);
  const person = () => ({ ...PEOPLE[me.id], id: me.id, role: me.role });
  const signIn = (id, role) => { me = { id, role: role || PEOPLE[id].roles[0] }; S.store.set('fs-p7-me', me); S.store.drop('fs-p7-out'); };
  const signOut = () => { me = null; S.store.drop('fs-p7-me'); S.store.set('fs-p7-out', true); };

  const note = (key) => S.store.get(`fs-p7-${key}`, {});
  const setNote = (key, id, value) => S.store.set(`fs-p7-${key}`, { ...note(key), [id]: value });

  /* every decision leaves a line in the audit trail */
  const audit = (text) => {
    const list = S.store.get('fs-p7-audit', []);
    const minute = String(20 + list.length).padStart(2, '0');
    S.store.set('fs-p7-audit', [{ at: `26 December, 15:${minute}`, who: PEOPLE[me.id].name, role: ROLES[me.role], text }, ...list]);
  };

  const tag = (label, tone = '') => `<span class="status ${tone}">${label}</span>`;

  // a reference never breaks across lines; a name ending in a full stop does not get a second one
  const ref = (id) => `<span class="nowrap">${id}</span>`;
  const join = (a, b) => `${a.replace(/\.$/, '')}. ${b}`;

  // rows are arrays of cells; the first cell titles the row on a phone
  const table = (heads, rows, label) => `<table class="tbl" aria-label="${label}"><thead><tr>${heads.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead>
    <tbody>${rows.map((cells) => `<tr>${cells.map((c, i) => `<td ${i && heads[i] ? `data-label="${heads[i]}"` : ''}>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

  /* ---------- page frame ---------- */
  const frame = (active, signedIn) => {
    F.boot({});
    const head = document.querySelector('.site-head');
    const brand = head.querySelector('.brand');
    const full = head.querySelector('.nav-full');
    const menu = head.querySelector('.menu nav');
    head.classList.add('staff-head');
    brand.href = signedIn ? 'queue.html' : 'signin.html';
    brand.insertAdjacentHTML('afterend', '<span class="staff-tag">Staff</span>');
    head.querySelector('.join').remove();
    if (signedIn) {
      const links = NAV[me.role].map(([href, label]) => `<a href="${href}" ${href === active ? 'aria-current="page"' : ''}>${label}</a>`).join('');
      full.innerHTML = links;
      menu.innerHTML = `${links}<a href="signin.html?state=out">Sign out</a>`;
      head.insertAdjacentHTML('afterend', `<div class="wrap"><div class="role-strip"><p><strong>${PEOPLE[me.id].name}</strong>, acting as <strong>${ROLES[me.role]}</strong></p>
        <nav aria-label="Session"><a class="link" href="signin.html?state=role">Change role or person</a><a class="link" href="signin.html?state=out">Sign out</a></nav></div></div>`);
    } else {
      full.innerHTML = '';
      menu.innerHTML = '<a href="signin.html">Staff sign in</a>';
    }
    document.querySelector('.foot-links').innerHTML = '<a href="../phase-3/homepage.html">Public site</a>';
    document.querySelector('.foot p').textContent = 'Design review preview. Staff, creators, customers, cases, payments and numbers are fictional. Nothing is sent or stored outside this tab.';
  };

  // returns false when the page must not load: signed out, or the active role may not see it
  const boot = ({ roles, active = '', as = 'priya', title = 'This page' }) => {
    if (!me && S.store.get('fs-p7-out', false)) {
      frame('', false);
      document.getElementById('main').innerHTML = '<header class="page-head"><h1>Sign in to continue</h1><p>This browser has no staff session, so nothing has been loaded.</p></header><div class="btn-row"><a class="btn btn-gold" href="signin.html">Staff sign in</a></div>';
      return false;
    }
    // preview only: a screen opened on its own starts signed in as the person it is about
    if (!me) signIn(as);
    frame(active, true);
    if (roles.includes(me.role)) return true;
    const other = PEOPLE[me.id].roles.find((r) => roles.includes(r));
    document.getElementById('main').innerHTML = `<header class="page-head"><h1>${title} is not part of your role</h1><p>You are acting as ${ROLES[me.role]}. It belongs to ${roles.map((r) => ROLES[r]).join(' or ')}.</p></header>
      <div class="empty"><p>Nothing from it has been loaded. Each role sees only its own work, and a hidden menu is never the only control.</p>
      <div class="btn-row"><a class="btn btn-gold" href="queue.html">Back to your queue</a>${other ? `<a class="btn" href="signin.html?state=role">Switch to ${ROLES[other]}</a>` : ''}</div></div>`;
    return false;
  };

  /* ---------- decisions ---------- */
  // a second look before anything sensitive: the staff member proves it is still them
  const stepUp = ({ title, body, confirm, onDone }) => {
    const el = F.dialog('stepup', title, `${body}<p class="note-box">Confirm with your passkey. This is asked again for sensitive actions even while you are signed in.</p>`,
      `<button type="button" class="btn btn-quiet" data-close>Cancel</button><button type="button" class="btn btn-gold" data-yes>${confirm}</button>`);
    el.querySelector('[data-yes]').addEventListener('click', () => { el.close(); onDone(); });
    return el;
  };

  // every decision needs a reason from the person making it
  const decide = ({ title, intro = '', reasons, detail = 'Note for the record', need = true, confirm, onDone }) => {
    const el = F.dialog('decide', title, `<form class="form" id="decide-form" novalidate>${intro}
      ${reasons ? `<label class="field">Reason<select name="reason"><option value="">Choose a reason</option>${reasons.map((r) => `<option>${r}</option>`).join('')}</select></label>` : ''}
      <label class="field"><span>${detail}${need ? '' : ' <span class="opt">(optional)</span>'}</span><textarea name="detail"></textarea></label>
      <p class="msg" role="alert"></p></form>`,
    `<button type="button" class="btn btn-quiet" data-close>Cancel</button><button type="submit" form="decide-form" class="btn btn-gold">${confirm}</button>`);
    el.querySelector('form').addEventListener('submit', (e) => {
      e.preventDefault();
      const f = e.target.elements;
      const reason = f.reason?.value || '';
      const text = f.detail.value.trim();
      if ((reasons && !reason) || (need && !text)) { e.target.querySelector('.msg').textContent = reasons && !reason ? 'Choose a reason.' : 'Write the reason for the record.'; return; }
      el.close(); onDone(reason, text);
    });
    return el;
  };

  window.FS7 = { PEOPLE, ROLES, person, signIn, signOut, frame, boot, note, setNote, audit, tag, ref, join, table, stepUp, decide, esc, store: S.store };
})();
