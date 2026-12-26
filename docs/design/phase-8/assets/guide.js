(() => {
  const pages = window.FS8Pages;
  const requests = window.FS8Requests;
  const content = {
    story: ['Our Story', '', pages.story],
    trust: ['Trust and verification', 'Know what a badge means before you choose a creator.', pages.trust],
    help: ['How can we help?', 'Find a request, check a payment or get back into your account.', pages.help],
    contact: ['Contact support', 'Tell us what happened. You can ask for help without creating an account.', () => requests.form(false)],
    report: ['Report a concern', 'Identify the item and choose a reason. You can report without an account or a callback.', () => requests.form(true)],
    privacy: ['Privacy and consent', 'Draft for review. These choices and retention periods need approval before publication.', pages.privacy],
    terms: ['Terms and policies', 'Draft for review. The subscription and refund rules below are for the pilot.', pages.terms],
  };
  const requested = FS.params.get('page');
  const page = Object.hasOwn(content, requested) ? requested : 'help';
  const [title, intro, render] = content[page];
  document.title = title + ' · FrameSetu design preview';
  FS.boot({});
  // The public header normally sits in the discovery folder.
  document.querySelectorAll('.site-head a[href], .foot a[href]').forEach(link => {
    const href = link.getAttribute('href');
    if (!href.startsWith('../')) link.href = '../phase-4/' + href;
  });
  const labels = { story: 'Our Story', trust: 'Trust', help: 'Help', contact: 'Contact', report: 'Report', privacy: 'Privacy', terms: 'Terms' };
  const nav = Object.entries(labels).map(([key, name]) =>
    `<a href="guide.html?page=${key}" ${key === page ? 'aria-current="page"' : ''}>${name}</a>`).join('');
  const contact = '<a class="btn btn-gold" href="guide.html?page=contact">Contact support</a>';
  const report = '<a class="link" href="guide.html?page=report">Report a concern</a>';
  const asides = {
    help: `<h2>Still need help?</h2><p>Have your reference handy if you have one.</p>${contact}${report}`,
    contact: `<h2>Before you send</h2><p>Support never asks for a password, code, card number or bank details.</p><a class="link" href="../phase-5/track.html">Track an enquiry</a>${report}`,
    report: `<h2>What happens next?</h2><p>We keep your identity private. A reviewer checks the specific item you report. Urgent safety, privacy and rights concerns are escalated.</p><p>For an account or payment question, contact support.</p>${contact}`,
    trust: `<h2>Choose with confidence</h2><p>Compare work, service areas and prices for up to three creators.</p><a class="btn btn-gold" href="../phase-4/discover.html">Find creators</a>${report}`,
    privacy: `<h2>Manage your information</h2><a class="link" href="../phase-5/settings.html">Account settings</a><a class="link" href="../phase-5/track.html">Guest enquiry</a><a class="link" href="guide.html?page=contact&topic=privacy">Request a change or copy</a>`,
    terms: `<h2>Creator billing</h2><p>One free month, then ₹999 per month plus applicable taxes.</p><a class="link" href="../phase-6/join.html">See pricing and charges</a>${contact}`,
  };
  const main = document.querySelector('main');
  const body = page === 'story' ? render() : `<header class="page-head"><h1>${title}</h1><p>${intro}</p></header>
    <div class="guide-layout"><div>${render()}</div><aside class="panel">${asides[page]}</aside></div>`;
  main.innerHTML = `<nav aria-label="Information" class="guide-nav">${nav}</nav>${body}`;
  if (page === 'report' || page === 'contact') requests.init(page === 'report');
  document.querySelector('.foot p').textContent = 'FrameSetu design preview. Examples and case references are fictional. No information is sent.';
  const focus = document.getElementById(location.hash.slice(1));
  if (focus) focus.scrollIntoView();
})();
