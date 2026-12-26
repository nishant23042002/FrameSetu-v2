// Design review only. Shared behaviour for the Phase 4 screens. Nothing is sent anywhere.
(() => {
  const D = window.FS_DATA;
  const params = new URLSearchParams(location.search);

  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const inr = (n) => '₹' + n.toLocaleString('en-IN');
  const range = (o) => `${inr(o.min)}–${inr(o.max)}`;
  const creator = (id) => D.creators.find((c) => c.id === id);
  const service = (code) => D.services.find((s) => s.code === code);
  const project = (id) => D.projects.find((p) => p.id === id);
  const projectsOf = (id) => D.projects.filter((p) => p.creator === id);
  const allTowns = [...D.raigadTowns, ...D.outsideTowns];
  const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

  const icons = {
    search: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/></svg>',
    pin: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 21s7-6.1 7-11a7 7 0 0 0-14 0c0 4.9 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    mark: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path class="mark" d="M6 3h12v18l-6-4.5L6 21z"/></svg>',
  };

  /* ---------- search rules ---------- */
  // A style only matches when a project linked to that service shows it.
  const stylesFor = (c, code) => new Set(projectsOf(c.id).filter((p) => p.service === code).flatMap((p) => p.images.flatMap((i) => i.styles)));
  const serves = (o, f) => {
    if (f.delivery === 'Remote') return o.delivery.includes('Remote');
    if (!f.town) return true;
    if (f.town === 'Raigad') return o.towns.some((t) => D.raigadTowns.includes(t));
    return o.towns.includes(f.town);
  };
  const offerMatches = (c, o, f) =>
    (!f.service || o.service === f.service) &&
    (!f.category || service(o.service).category === f.category) &&
    (!f.noTraining || o.service !== 'makeup.training') &&
    (!f.notBeauty || service(o.service).category !== 'beauty') &&
    serves(o, f) &&
    (!f.style || stylesFor(c, o.service).has(f.style)) &&
    (!f.technique || o.techniques.includes(f.technique)) &&
    (!f.occasion || o.occasions.includes(f.occasion)) &&
    (!f.delivery || o.delivery.includes(f.delivery)) &&
    (!f.max || o.min <= Number(f.max));
  const search = (f = {}) => D.creators
    .filter((c) => !f.text || c.name.toLowerCase().includes(f.text.toLowerCase()))
    .map((c) => ({ creator: c, offers: c.offers.filter((o) => offerMatches(c, o, f)) }))
    .filter((r) => r.offers.length);

  const rules = [
    [/(make.?up).*(class|course|training)|(class|course|training).*make.?up/, { service: 'makeup.training' }],
    [/pre.?wedding.*(film|video)/, { service: 'film.prewedding' }],
    [/pre.?wedding/, { service: 'photo.prewedding' }],
    [/wedding.*(film|video)|(film|video).*wedding/, { service: 'film.wedding' }],
    [/bridal|bride/, { service: 'makeup.bridal' }],
    [/engagement.*make.?up/, { service: 'makeup.engagement' }],
    [/engagement/, { service: 'photo.engagement' }],
    [/wedding/, { service: 'photo.wedding' }],
    [/newborn|baby shoot/, { service: 'photo.newborn' }],
    [/maternity.*make.?up/, { service: 'makeup.maternity' }],
    [/maternity/, { service: 'photo.maternity' }],
    [/portrait/, { service: 'photo.portrait' }],
    [/product/, { service: 'photo.product' }],
    [/\bfood\b/, { service: 'photo.food' }],
    [/drap/, { service: 'makeup.draping' }],
    [/hair/, { service: 'makeup.hair' }],
    [/\breels?\b/, { service: 'film.reels' }],
    [/birthday/, { occasion: 'Birthday' }],
    [/make.?up/, { category: 'beauty', noTraining: true }],
    [/video|film|cinematograph/, { category: 'films' }],
    [/photo/, { category: 'photography' }],
  ];
  const parse = (text) => {
    const raw = (text || '').trim();
    const q = raw.toLowerCase();
    if (!q) return {};
    if (/salon|parlou?r|\bspa\b|\bnail|skin ?care|facial/.test(q)) return { salon: '1', q: raw };
    const out = {};
    let rest = q;
    const towns = [...Object.entries(D.townAliases), ...['Raigad', ...allTowns].map((t) => [t.toLowerCase(), t])];
    towns.forEach(([alias, town]) => { if (rest.includes(alias)) { out.town = town; rest = rest.replace(alias, ' '); } });
    const exact = D.services.find((s) => q.startsWith(s.name.toLowerCase()));
    if (exact) out.service = exact.code;
    else Object.assign(out, (rules.find(([re]) => re.test(rest)) || [])[1]);
    Object.keys(D.styles).forEach((s) => { if (rest.includes(s.toLowerCase())) out.style = s; });
    if (/\bhd\b/.test(rest)) out.technique = 'HD';
    if (/airbrush/.test(rest)) out.technique = 'Airbrush';
    if (/pre.?pleat/.test(rest)) out.technique = 'Pre-pleating';
    if (/haldi/.test(rest)) out.occasion = 'Haldi';
    if (/mehe?ndi/.test(rest)) out.occasion = 'Mehendi';
    if (out.occasion === 'Birthday' && /shoot|photo|video/.test(rest)) { delete out.category; out.notBeauty = '1'; }
    if (out.technique && !out.service && !out.category) out.category = 'beauty';
    if (out.style === 'Cinematic' && !out.service && !out.category) out.category = 'films';
    const understood = out.service || out.category || out.style || out.occasion || out.technique;
    if (!understood && !out.town) out.text = raw;
    out.q = raw;
    return out;
  };

  const toQuery = (f) => new URLSearchParams(Object.entries(f).filter(([, v]) => v)).toString();
  const discoverURL = (f) => `discover.html?${toQuery(f)}`;
  const describe = (f) => {
    let what = f.service ? service(f.service).name : f.category ? D.categories[f.category].name : f.occasion ? `${f.occasion} coverage` : f.text ? `“${f.text}”` : 'Creators';
    if (f.style) what = `${f.style} ${what === 'Creators' ? 'work' : what.toLowerCase()}`;
    const where = f.delivery === 'Remote' ? ' online' : f.town ? ` in ${f.town}` : '';
    return { what, where };
  };

  /* ---------- saved and compare lists, on this device only ---------- */
  const KEY = 'fs-p4';
  let memory = { saved: [], picked: [] };
  const load = () => { try { memory = JSON.parse(localStorage.getItem(KEY)) || memory; } catch { /* private mode */ } return memory; };
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(memory)); } catch { /* private mode */ } };
  load();
  if (params.get('demo') === '1') { memory = { saved: ['ganesh', 'mira', 'saanjh', 'aabha'], picked: ['ganesh', 'mira', 'saanjh'] }; keep(); }
  if (params.get('demo') === '0') { memory = { saved: [], picked: [] }; keep(); }
  const isSaved = (id) => memory.saved.includes(id);
  const isPicked = (id) => memory.picked.includes(id);
  const toggleSave = (id) => {
    memory.saved = isSaved(id) ? memory.saved.filter((x) => x !== id) : [...memory.saved, id];
    keep(); sync();
  };
  const togglePick = (id) => {
    if (isPicked(id)) memory.picked = memory.picked.filter((x) => x !== id);
    else if (memory.picked.length >= 3) { toast('You can compare up to three. Remove one to add another.'); sync(); return false; }
    else memory.picked = [...memory.picked, id];
    keep(); sync();
    return true;
  };

  /* ---------- pieces ---------- */
  const placeholder = (c) => `<span class="ph"><b>${c.mono}</b><small>Sample image needed</small></span>`;
  const shot = (c, alt = '') => (c.cover ? `<img src="${c.cover}" alt="${esc(alt || `Sample work by ${c.name}`)}">` : placeholder(c));
  const saveButton = (c, cls = 'btn btn-quiet btn-sm') => `<button type="button" class="${cls}" data-save="${c.id}" aria-pressed="false" aria-label="Save ${esc(c.name)}">${icons.mark}<span>Save</span></button>`;
  const pickButton = (c, cls = 'btn btn-quiet btn-sm') => `<button type="button" class="${cls}" data-pick="${c.id}" aria-pressed="false" aria-label="Compare ${esc(c.name)}"><span>Compare</span></button>`;

  const card = ({ creator: c, offers }, f = {}) => {
    const o = offers[0];
    const town = f.town && f.town !== 'Raigad' ? f.town : '';
    const base = town && town !== c.base ? `Based in ${c.base}, serves ${town}` : `Based in ${c.base}`;
    const href = `creator.html?${toQuery({ id: c.id, service: o.service, town })}`;
    const more = offers.length - 1;
    return `<li class="ccard">
      <div class="shot">${shot(c)}</div>
      <div>
        <p class="svc">${service(o.service).name}</p>
        <h3><a href="${href}" data-keep>${esc(c.name)}</a></h3>
        <p class="base">${base}</p>
        <p class="price">${range(o)} <span>${o.unit}</span></p>
        <p class="new">${more ? `${plural(more, 'more service')}. ` : ''}New profile, no reviews yet</p>
      </div>
      <div class="acts">${saveButton(c)}${pickButton(c)}</div>
    </li>`;
  };

  const workTile = (p, image, index) => {
    const c = creator(p.creator);
    return `<figure class="tile">
      <div class="frame"><img src="${image.src}" alt="${esc(image.alt)}">${p.kind === 'film' ? '<span class="still">Film still</span>' : ''}</div>
      <figcaption>
        <h3><a href="project.html?id=${p.id}&n=${index}" data-keep>${esc(image.title)}</a></h3>
        <p>${esc(c.name)}, ${c.base}</p>
        <p>${service(p.service).name}</p>
      </figcaption>
    </figure>`;
  };
  const tilesFor = (test) => D.projects.flatMap((p) => p.images.map((image, i) => ({ p, image, i }))).filter(({ p, image }) => test(p, image));

  const crumbs = (items) => `<nav class="crumbs" aria-label="Breadcrumb">${items.map(([label, href], i) => `${i ? '<span aria-hidden="true">/</span>' : ''}${href ? `<a href="${href}">${esc(label)}</a>` : `<span aria-current="page">${esc(label)}</span>`}`).join('')}</nav>`;

  /* ---------- feedback ---------- */
  let timer;
  const toast = (text) => {
    const el = document.querySelector('.toast');
    // a modal dialog sits above the page, so the message has to live inside it
    (document.querySelector('dialog[open]') || document.body).append(el);
    el.textContent = text;
    clearTimeout(timer);
    timer = setTimeout(() => { el.textContent = ''; }, 3200);
  };

  const dialog = (id, title, body, foot = '') => {
    document.getElementById(id)?.remove();
    const el = document.createElement('dialog');
    el.id = id;
    el.setAttribute('aria-labelledby', `${id}-title`);
    el.innerHTML = `<div class="dlg-head"><h2 id="${id}-title" tabindex="-1" autofocus>${title}</h2><button type="button" class="dlg-close" data-close aria-label="Close">×</button></div><div class="dlg-body">${body}</div>${foot ? `<div class="dlg-foot">${foot}</div>` : ''}`;
    el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('[data-close]')) el.close(); });
    document.body.append(el);
    el.showModal();
    return el;
  };

  const openVerify = () => dialog('verify', 'What “Verified” means', `
    <p>A FrameSetu reviewer has checked the business identity, contact and evidence of work.</p>
    <p>It does not certify quality or guarantee a booking. A verified creator can still be new, with no reviews.</p>
    <p class="note-box">None of the sample profiles here is verified. A badge appears only after a manual check.</p><a class="link" href="../phase-8/guide.html?page=trust">Read about verification and reviews</a>`);

  const enquiryURL = (fields) => '../phase-5/enquire.html?' + toQuery(fields);
  const openContact = (id, service, town) => {
    const c = creator(id);
    const buttons = [c.call && ['Call', 'The phone app would open with the business number.'], c.whatsapp && ['WhatsApp', 'WhatsApp would open with the business number.']]
      .filter(Boolean).map(([label, note]) => `<button type="button" class="btn" data-demo="${note}">${label}</button>`).join('');
    dialog('contact', `Contact ${esc(c.name)}`, `
      <p>Calls and WhatsApp happen outside FrameSetu. We do not track the conversation or see what you agree.</p>
      ${buttons ? `<div class="btn-row">${buttons}</div>` : '<p class="note-box">This creator has not allowed direct contact. Send a tracked enquiry instead.</p>'}
      <p class="muted small">Want a record of your request? A tracked enquiry gives you a reference and keeps replies in one place.</p>
      <a class="btn btn-gold" href="${enquiryURL({ creator: id, service, town })}">Get a quote</a>`);
  };

  /* ---------- town picker ---------- */
  const openTown = (current, onPick) => {
    const count = (t) => search({ town: t }).length;
    const option = (t, note) => `<button type="button" data-choose="${esc(t)}" ${t === current ? 'aria-current="true"' : ''}>${esc(t)}<small>${note}</small></button>`;
    const list = (query) => {
      const q = query.trim().toLowerCase();
      const alias = D.townAliases[q];
      if (q === 'khed') {
        return `<p><strong>Which Khed do you mean?</strong> Confirm the district before we search.</p><div class="town-list">${['Khed, Raigad', 'Khed, Ratnagiri', 'Khed, Pune'].map((t) => option(t, 'Confirm this place')).join('')}</div>`;
      }
      const match = (t) => !q || t.toLowerCase().includes(q) || t === alias;
      const towns = D.raigadTowns.filter(match);
      const active = towns.filter(count);
      const quiet = towns.filter((t) => !count(t));
      const outside = D.outsideTowns.filter(match);
      const group = (title, items) => (items.length ? `<p class="small muted">${title}</p><div class="town-list">${items.join('')}</div>` : '');
      const html = group('Raigad district', !q || 'raigad'.includes(q) ? [option('Raigad', plural(count('Raigad'), 'creator'))] : [])
        + group('Towns with creators', active.map((t) => option(t, plural(count(t), 'creator'))))
        + group('Other towns', quiet.map((t) => option(t, 'No creators yet')))
        + group('Outside Raigad', outside.map((t) => option(t, plural(count(t), 'creator'))));
      return html || `<p>No listed town matches “${esc(query)}”.</p><button type="button" class="btn" data-choose="${esc(query.trim())}">Use “${esc(query.trim())}” and request coverage</button>`;
    };
    const el = dialog('town', 'Where is your event?', `<label class="field">Town<input type="search" autocomplete="off" placeholder="Try Alibaug or रोहा"></label><div class="dlg-body" style="padding:0">${list('')}</div>`);
    const input = el.querySelector('input');
    input.addEventListener('input', () => { el.querySelector('.dlg-body .dlg-body').innerHTML = list(input.value); });
    el.addEventListener('click', (e) => {
      const choice = e.target.closest('[data-choose]');
      if (choice) { el.close(); onPick(choice.dataset.choose); }
    });
  };

  /* ---------- area request ---------- */
  const serviceOptions = (selected) => Object.entries(D.categories).map(([key, cat]) =>
    `<optgroup label="${cat.name}">${D.services.filter((s) => s.category === key).map((s) => `<option value="${s.code}" ${s.code === selected ? 'selected' : ''}>${s.name}</option>`).join('')}</optgroup>`).join('');
  const requestForm = ({ service: code = '', town = '' } = {}) => `<form class="dlg-body" style="padding:0" data-request>
    <label class="field">Service<select name="service" required><option value="">Choose a service</option>${serviceOptions(code)}<option value="general" ${code === 'general' ? 'selected' : ''}>I am not sure yet</option></select></label>
    <label class="field">Town<input name="town" required value="${esc(town === 'Raigad' ? '' : town)}" placeholder="Karjat"></label>
    <label class="field">District and state<input name="district" required value="Raigad, Maharashtra"></label>
    <label class="check"><input type="checkbox" name="notify">Tell me once when a creator is available</label>
    <label class="field" data-mobile hidden>Mobile number<input type="tel" name="mobile" inputmode="numeric" autocomplete="tel-national"><small>We confirm it with a one-time code, then use it for this one alert only.</small></label>
    <button type="submit" class="btn btn-gold">Request this service</button>
    <div role="status" data-result></div>
  </form>`;
  const wireRequest = (form) => {
    const { notify, mobile } = form.elements;
    notify.addEventListener('change', () => {
      form.querySelector('[data-mobile]').hidden = !notify.checked;
      mobile.required = notify.checked;
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const code = form.elements.service.value;
      const town = form.elements.town.value.trim();
      const known = allTowns.find((t) => t.toLowerCase() === town.toLowerCase()) || D.townAliases[town.toLowerCase()] || town;
      const found = code === 'general' ? search({ town: known }) : search({ service: code, town: known });
      form.querySelector('[data-result]').innerHTML = found.length
        ? `<p class="note-box">Creators already serve this. <a class="link" href="${discoverURL({ service: code === 'general' ? '' : code, town: known })}">See ${plural(found.length, 'creator')}</a></p>`
        : `<p class="note-box">Request recorded. We will use this to plan coverage.${notify.checked ? ' Once your number is confirmed, we will notify you when a matching creator is available.' : ''} No launch date is promised. (Design preview: nothing was sent or stored.)</p>`;
    });
  };
  const openRequest = (pre = {}) => {
    const el = dialog('request', 'Request a service in your area', `${requestForm(pre)}<a class="link small" href="request.html?${toQuery(pre)}">Open as a full page</a>`);
    wireRequest(el.querySelector('[data-request]'));
  };

  /* ---------- search bar with suggestions ---------- */
  const suggestionsFor = (q, town) => {
    const to = (f) => discoverURL({ town, ...f });
    if (!q.trim()) {
      return [['Wedding Photography', 'Service', to({ service: 'photo.wedding' })], ['Wedding Films', 'Service', to({ service: 'film.wedding' })], ['Bridal Makeup', 'Service', to({ service: 'makeup.bridal' })], ['Makeup Training', 'Course', to({ service: 'makeup.training' })], ['Candid', 'Style', `style.html?style=Candid`], ['Birthday shoot', 'Occasion', to({ occasion: 'Birthday', notBeauty: '1' })]];
    }
    const low = q.trim().toLowerCase();
    const out = [];
    const parsed = parse(q);
    if (parsed.salon) return [['Salon Services', 'Coming Soon', 'salon.html']];
    if (parsed.service || parsed.style || parsed.occasion || parsed.technique) {
      const label = [parsed.service && service(parsed.service).name, !parsed.service && parsed.category && D.categories[parsed.category].name, parsed.style, parsed.technique, parsed.occasion, parsed.town && `in ${parsed.town}`].filter(Boolean).join(', ');
      out.push([label, 'Best match', to(parsed)]);
    }
    D.services.filter((s) => s.name.toLowerCase().includes(low) && s.code !== parsed.service).slice(0, 4).forEach((s) => out.push([s.name, 'Service', to({ service: s.code })]));
    Object.keys(D.styles).filter((s) => s.toLowerCase().startsWith(low) && tilesFor((p, i) => i.styles.includes(s)).length).forEach((s) => out.push([s, 'Style', `style.html?style=${s}`]));
    D.creators.filter((c) => c.name.toLowerCase().includes(low)).forEach((c) => out.push([c.name, `Creator in ${c.base}`, `creator.html?id=${c.id}`]));
    allTowns.filter((t) => t.toLowerCase().startsWith(low) || D.townAliases[low] === t).slice(0, 3).forEach((t) => out.push([t, 'Town', `location.html?town=${encodeURIComponent(t)}`]));
    return out.slice(0, 8);
  };

  const searchBar = (host, filters, onSearch) => {
    let town = filters.town || 'Raigad';
    host.innerHTML = `<form class="search" role="search">
        <label class="q">${icons.search}<span class="sr">Service, style or creator</span>
          <input type="search" name="q" role="combobox" aria-expanded="false" aria-controls="suggest" aria-autocomplete="list" autocomplete="off" placeholder="Service, style or creator" value="${esc(filters.q || '')}"></label>
        <button type="button" class="town-btn">${icons.pin}<span class="sr">Town: </span><span data-town-label>${esc(town)}</span></button>
        <button type="submit" class="go">Search</button>
      </form>
      <div class="suggest" id="suggest" role="listbox" aria-label="Suggestions" hidden></div>`;
    const input = host.querySelector('input');
    const box = host.querySelector('.suggest');
    let active = -1;
    const close = () => { box.hidden = true; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); };
    const open = () => {
      const items = suggestionsFor(input.value, town);
      active = -1;
      box.innerHTML = items.length
        ? items.map(([label, kind, href], i) => `<div role="option" id="opt-${i}" aria-selected="false" data-href="${esc(href)}"><span>${esc(label)}</span><small>${esc(kind)}</small></div>`).join('')
        : `<p class="hint">No suggestions. Press Search to look for “${esc(input.value)}”.</p>`;
      box.hidden = false;
      input.setAttribute('aria-expanded', 'true');
    };
    input.addEventListener('focus', open);
    input.addEventListener('input', open);
    input.addEventListener('keydown', (e) => {
      const options = [...box.querySelectorAll('[role="option"]')];
      if (e.key === 'Escape') { close(); return; }
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && options.length) {
        e.preventDefault();
        if (box.hidden) open();
        active = (active + (e.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length;
        options.forEach((o, i) => o.setAttribute('aria-selected', String(i === active)));
        input.setAttribute('aria-activedescendant', options[active].id);
        options[active].scrollIntoView({ block: 'nearest' });
      }
      if (e.key === 'Enter' && active >= 0 && !box.hidden) { e.preventDefault(); location.href = options[active].dataset.href; }
    });
    box.addEventListener('mousedown', (e) => e.preventDefault());
    box.addEventListener('click', (e) => { const o = e.target.closest('[data-href]'); if (o) location.href = o.dataset.href; });
    input.addEventListener('blur', close);
    host.querySelector('.town-btn').addEventListener('click', () => openTown(town, (choice) => {
      town = choice;
      host.querySelector('[data-town-label]').textContent = choice;
      onSearch({ ...filters, town: choice });
    }));
    host.querySelector('form').addEventListener('submit', (e) => {
      e.preventDefault();
      close();
      const parsed = parse(input.value);
      onSearch({ town: parsed.town || town, ...parsed });
    });
  };

  /* ---------- page frame ---------- */
  const accountLink = () => {
    let signedIn = false;
    try { signedIn = Boolean(sessionStorage.getItem('fs-p5-account')); } catch { /* private mode */ }
    return signedIn ? '<a href="../phase-5/my-enquiries.html">My enquiries</a>' : '<a href="../phase-5/signin.html">Sign in</a>';
  };
  const header = (active) => `<a class="skip" href="#main">Skip to content</a>
    <header class="site-head wrap">
      <a class="brand" href="../phase-3/homepage.html"><img src="../phase-3/assets/logo-ivory.svg" alt="FrameSetu home" width="191" height="42"></a>
      <nav class="nav-full" aria-label="Main">
        <a href="discover.html" ${active === 'discover' ? 'aria-current="page"' : ''}>Discover</a>
        <a href="shortlist.html" ${active === 'saved' ? 'aria-current="page"' : ''}>${icons.mark}Saved<span class="saved-count"></span></a>
        ${accountLink()}
      </nav>
      <a class="btn join" href="../phase-6/join.html">Join as a Creator</a>
      <details class="menu"><summary aria-label="Menu"><span></span><span></span></summary>
        <nav aria-label="Menu">
          <a href="discover.html">Discover</a>
          <a href="shortlist.html">Saved<span class="saved-count"></span></a>
          ${accountLink()}
          <a href="../phase-8/guide.html?page=help">Help</a>
        </nav>
      </details>
    </header>`;
  const footer = () => `<footer class="foot"><div class="wrap">
      <nav class="foot-links" aria-label="Footer">
        <a href="category.html?c=photography">Photography</a><a href="category.html?c=films">Films &amp; Videography</a><a href="category.html?c=beauty">Beauty &amp; Makeup</a>
        <a href="salon.html">Salon Services, Coming Soon</a>
        <a href="../phase-8/guide.html?page=trust">Trust and verification</a>
        <a href="../phase-8/guide.html?page=help">Help</a>
        <a href="../phase-8/guide.html?page=report">Report a concern</a>
      </nav>
      <p>Design review preview. Creators, prices, packages, terms and towns served are fictional. Images are AI-generated placeholders, and film images are stills.</p>
    </div></footer>`;

  let options = {};
  const sync = () => {
    document.querySelectorAll('[data-save]').forEach((b) => {
      const on = isSaved(b.dataset.save);
      b.setAttribute('aria-pressed', String(on));
      b.querySelector('span').textContent = on ? 'Saved' : 'Save';
    });
    document.querySelectorAll('[data-pick]').forEach((b) => {
      const on = isPicked(b.dataset.pick);
      b.setAttribute('aria-pressed', String(on));
      b.querySelector('span').textContent = on ? 'Added' : 'Compare';
    });
    document.querySelectorAll('.saved-count').forEach((el) => { el.textContent = memory.saved.length ? ` (${memory.saved.length})` : ''; });
    let tray = document.querySelector('.tray');
    const show = options.tray && memory.picked.length > 0;
    document.body.classList.toggle('has-tray', Boolean(show));
    if (!show) { tray?.remove(); return; }
    if (!tray) {
      tray = document.createElement('aside');
      tray.className = 'tray';
      tray.setAttribute('aria-label', 'Compare list');
      document.body.append(tray);
    }
    const n = memory.picked.length;
    tray.innerHTML = `<div><p><strong>${n} of 3</strong> to compare<small>${memory.picked.map((id) => esc(creator(id)?.name)).join(', ')}</small></p>
      <div class="btn-row"><button type="button" class="btn btn-quiet btn-sm" data-clear>Clear</button>
      ${n > 1 ? '<a class="btn btn-gold btn-sm" href="compare.html">Compare</a>' : '<a class="btn btn-sm" href="shortlist.html">View list</a>'}</div></div>`;
  };

  const boot = (opts = {}) => {
    options = opts;
    document.body.insertAdjacentHTML('afterbegin', header(opts.active));
    document.body.insertAdjacentHTML('beforeend', `${footer()}<div class="toast" role="status"></div>`);
    document.addEventListener('click', (e) => {
      const t = e.target.closest('[data-demo],[data-save],[data-pick],[data-clear],[data-open],[data-keep]');
      const menu = document.querySelector('.menu');
      if (menu.open && !menu.querySelector('summary').contains(e.target)) menu.open = false;
      if (!t) return;
      const d = t.dataset;
      if (d.demo) { e.preventDefault(); toast(d.demo); }
      if (d.save) toggleSave(d.save);
      if (d.pick) togglePick(d.pick);
      if (t.hasAttribute('data-clear')) { memory.picked = []; keep(); sync(); }
      if (d.open) {
        e.preventDefault();
        if (d.open === 'verify') openVerify();
        if (d.open === 'contact') openContact(d.id, d.service, d.town);
        if (d.open === 'request') openRequest({ service: d.service, town: d.town });
      }
      if (t.hasAttribute('data-keep')) rememberReturn();
    });
    document.addEventListener('keydown', (e) => {
      const menu = document.querySelector('.menu');
      if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); }
    });
    // another tab or the back button may have changed the lists
    window.addEventListener('pageshow', () => { load(); sync(); });
    // "Back to results" in the project viewer returns to the same place
    window.addEventListener('load', restoreReturn);
  };

  const rememberReturn = () => {
    try { sessionStorage.setItem('fs-p4-return', JSON.stringify({ url: location.href, y: window.scrollY })); } catch { /* private mode */ }
  };
  const restoreReturn = () => {
    const back = returnPoint();
    try {
      if (sessionStorage.getItem('fs-p4-restore') && back?.url === location.href) {
        sessionStorage.removeItem('fs-p4-restore');
        window.scrollTo(0, back.y);
      }
    } catch { /* ignore */ }
  };

  const returnPoint = () => { try { return JSON.parse(sessionStorage.getItem('fs-p4-return')); } catch { return null; } };

  window.FS = {
    D, params, esc, inr, range, plural, creator, service, project, projectsOf, allTowns,
    search, parse, stylesFor, discoverURL, describe, toQuery,
    placeholder, shot, card, workTile, tilesFor, crumbs, saveButton, pickButton,
    toast, dialog, openVerify, openContact, openTown, openRequest, requestForm, wireRequest, searchBar,
    boot, sync, returnPoint, rememberReturn, restoreReturn, refreshLists: () => { load(); sync(); }, enquiryURL, togglePick, toggleSave, state: () => memory,
  };
})();
