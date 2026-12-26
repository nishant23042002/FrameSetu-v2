// Editorial copy for the local design walkthrough.
window.FS8Pages = (() => {
  const link = (href, name) => `<a class="link" href="${href}">${name}</a>`;
  const section = (id, title, copy, action = '') => `<section id="${id}" class="guide-section">
    <h2>${title}</h2><p>${copy}</p>${action}</section>`;
  const story = () => {
    const founders = [
      ['VM', 'Vijay More', 'Founder & CEO', 'Vijay guides FrameSetu’s business strategy, brand and growth.'],
      ['BT', 'Bharat Thakre', 'Co-Founder · Photography & Creator Partnerships', 'Bharat works with photographers and studios to bring their work to FrameSetu.'],
      ['NS', 'Nishant Sapkal', 'Co-Founder & CTO', 'Nishant leads the technology behind discovery, creator profiles and private enquiries.'],
    ];
    return `<section class="story-intro">
      <div><h1>Three friends.<br>One idea in <em>Raigad.</em></h1>
        <p>We started FrameSetu to help people find the photographer behind a picture they love.</p>
        <p>Today, you can explore photography, films and makeup, then speak directly with the people who made the work.</p>
      </div>
      <img src="../phase-3/assets/work-shoreline.jpg" alt="A wedding couple laughing together by the sea">
    </section>
    <section class="story-origin">
      <h2>How it began</h2>
      <div><p>We kept hearing two versions of the same story. Photographers wanted their work to reach more people. Families wanted to find someone who could capture a moment in just the right way.</p>
      <p style="margin-top:16px">So we built a place where the work comes first. A candid photograph, a film still or a bridal look can lead you straight to the person behind it.</p></div>
    </section>
    <div class="story-images">
      <img src="../phase-3/assets/work-doorway-lamp.jpg" alt="A brass lamp framed by marigolds in a wedding courtyard">
      <img src="../phase-3/assets/work-eyes.jpg" alt="A close look at copper bridal eye makeup and gold jewellery">
    </div>
    <section class="block"><h2>Meet the founders</h2>
      <ul class="founders">${founders.map(([initials, name, role, intro]) => `<li>
        <div class="portrait" aria-hidden="true"><span>${initials}</span></div>
        <div><h3>${name}</h3><p class="gold">${role}</p><p class="muted">${intro}</p></div>
      </li>`).join('')}</ul>
      <div class="group-slot muted">Founder group photograph pending</div>
      <p class="small muted" style="margin-top:12px">Design preview. The wedding scenes are AI-generated placeholders. Founder portraits and biographies await approval.</p>
    </section>
    <section class="block"><h2>What we believe</h2>
      <ul class="values">
        <li><h3>People first</h3><p>Meet the person behind the portfolio and talk through what matters to you.</p></li>
        <li><h3>Creativity matters</h3><p>Give each creator room to show their own style.</p></li>
        <li><h3>Built together</h3><p>Listen to local creators and families as we grow beyond Raigad.</p></li>
      </ul>
      <div class="btn-row block"><a class="btn btn-gold" href="../phase-4/discover.html?town=Raigad">Discover creators</a><a class="btn" href="../phase-6/join.html">Join as a Creator</a></div>
    </section>`;
  };

  const trust = () => [
    section('checks', 'What we check', 'A reviewer checks the business identity, contact details, evidence of work and permission to show it. A founder’s listing needs two independent approvals. The founder takes no part in either decision.'),
    section('badge', 'What a badge tells you', 'A Verified badge means the professional passed the checks. Ask about your date, the team and what is included. Quality, availability and a booking are never guaranteed.'),
    section('reviews', 'Who can leave a review?', 'The customer must confirm the booking and that the work was completed. One review per booking can be published after moderation. A withdrawn review leaves the rating.'),
    section('contact', 'Contact and payment', 'A call or WhatsApp conversation happens outside FrameSetu. For a record, use an enquiry. Agree the final price, travel, advance and cancellation terms directly with the creator. Keep a written copy and never share a sign-in code.', link('../phase-5/enquire.html', 'Start a tracked enquiry')),
    section('report', 'When something looks wrong', 'Report a specific profile, picture or review. If a picture shows you without permission, identify the image and ask for removal. You can report as a guest.', link('guide.html?page=report', 'Report a concern')),
  ].join('');

  const help = () => {
    const questions = [
      ['Can I use FrameSetu as a guest?', 'Browse, compare and send one enquiry to up to three creators. Verify your mobile number to send. An account is optional.', '../phase-4/discover.html', 'Discover creators'],
      ['Where is my enquiry?', 'Use the reference and the number you verified. If a message is late, check the original request before sending again. A new account only gets the requests you choose to link.', '../phase-5/track.html', 'Track an enquiry'],
      ['How do I stop sharing?', 'Open the enquiry and choose Stop sharing with them for the relevant creator. This ends their access to your contact details. Copies already made may remain. Your booking stays separate.', '../phase-5/track.html', 'Find my enquiry'],
      ['What if I lose my number?', 'Use a passkey, a trusted device or a verified recovery email if available. Otherwise ask support for a reviewed recovery. Never send a one-time code or a private link.', 'guide.html?page=contact&topic=recovery', 'Start recovery'],
      ['What does it cost to join?', 'One business can list several categories. The first month begins when you publish your approved page. After that, pay ₹999 per month plus applicable taxes. See any permitted charges before you pay.', '../phase-6/join.html', 'See creator pricing'],
      ['How do I renew or get a refund?', 'Renew manually for one month at a time. You can pay for one month ahead. If it has not started, request a full refund. For a pending charge, check the existing order before trying again.', '../phase-6/billing.html', 'View billing'],
      ['What if my town is missing?', 'Request a service in your town. You can choose a one-time alert. The request helps plan coverage and creates no enquiry for a creator.', '../phase-4/request.html', 'Request local coverage'],
    ];
    return questions.map(([question, answer, href, action]) => `<details><summary>${question}</summary><p>${answer}</p>${link(href, action)}</details>`).join('');
  };

  const privacy = () => [
    section('data', 'Information you choose to share', 'Browse without signing in. An enquiry uses your name, verified mobile number and project details. Only the creators you select receive them. Sharing a budget is optional. Staff access is limited to their assigned work.'),
    section('choices', 'Your choices', 'You can stop sharing with one creator, withdraw a review or turn off reminders. Follow-ups on days 2, 7 and 15 require your permission. A local coverage alert is a separate choice.'),
    section('storage', 'Cookies and device storage', 'The website needs session storage to keep you signed in and protect private pages. Saved creators can stay on this device until you remove them. Adding them to an account takes a separate step.'),
    section('retention', 'How long information stays available', 'The proposed support window is 90 days after closure or the event, whichever is later. A coverage alert ends on delivery, withdrawal or after 90 days. Records needed for a legal hold or financial obligations may be kept separately.'),
    section('rights', 'Access, correction and deletion', 'Ask for a copy, a correction or deletion. We need to verify your identity before releasing information or changing records. A request opens a private case. It does not delete an account instantly.', link('guide.html?page=contact&topic=privacy', 'Make a privacy request')),
  ].join('');

  const terms = () => [
    section('customers', 'For customers', 'Browsing is free. A quote or a preferred offer does not reserve a date. Agree the booking, payment, changes and cancellation terms directly with the creator. FrameSetu collects creator subscription fees separately.'),
    section('creators', 'For creators', 'Use one business profile across categories. Keep your prices, service areas and availability current. Show work you own or have permission to publish. Obtain separate permission for before-and-after pairs and appropriate guardian permission for children.'),
    section('subscription', 'Trial and renewal', 'Your free month starts when you publish for the first time after approval. Renewal is manual at ₹999 per month plus applicable taxes. You see the total and any permitted charges before payment. You can prepay one month ahead.'),
    section('refunds', 'Expiry and refunds', 'When coverage ends, your listing is hidden and new enquiries stop. Previous leads remain available. A prepaid month that has not started qualifies for a full refund. A change of mind after it starts does not. Billing errors and service failures are reviewed.'),
    section('complaints', 'Reports and appeals', 'Report a concern about a profile, image or review. If a decision affects you, include its reference when asking for an appeal. A different reviewer considers it.', link('guide.html?page=contact&topic=appeal', 'Ask for an appeal')),
  ].join('');

  return { story, trust, help, privacy, terms };
})();
