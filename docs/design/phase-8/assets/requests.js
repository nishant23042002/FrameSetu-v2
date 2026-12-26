// Local-only form states. The preview never sends a request or reads file contents.
window.FS8Requests = (() => {
  const { params, creator, project, esc } = FS;
  const reasons = ['Impersonation', 'Misleading price or quote', 'Image used without permission', 'Privacy', 'Unwanted messages', 'Abuse', 'Safety', 'Something else'];
  const topics = { enquiry: 'Enquiry or booking', application: 'Creator application', billing: 'Payment or refund', recovery: 'Account recovery', privacy: 'Privacy request', appeal: 'Appeal a decision', other: 'Other question' };
  const options = (items, chosen) => items.map(([key, label]) =>
    `<option value="${esc(key)}" ${key === chosen ? 'selected' : ''}>${esc(label)}</option>`).join('');
  const target = () => {
    const work = project(params.get('project'));
    const business = creator(work?.creator || params.get('creator'));
    if (!business) return '';
    if (work) {
      const frame = work.images[Number(params.get('frame'))];
      return frame ? `${business.name} · ${frame.title}` : '';
    }
    const kind = { review: 'Sample review', enquiry: 'Enquiry', profile: 'Profile' }[params.get('kind')] || 'Profile';
    return `${business.name} · ${kind}`;
  };
  const reportFields = () => {
    const subject = target();
    return `<label class="field">What are you reporting?
      <input name="target" maxlength="240" required value="${esc(subject)}" placeholder="Profile name, work title or public link">
      <small>Identify the exact item. For a removal request, tell us which picture or film shows you.</small>
    </label>
    <label class="field">Reason
      <select name="reason" required><option value="">Choose a reason</option>${options(reasons.map(r => [r, r]), params.get('reason'))}</select>
    </label>
    <p class="note-box" data-urgent hidden>Safety, privacy and image rights reports need urgent review. Describe the affected item without sharing another person’s private details.</p>
    <label class="field">What happened? (optional)
      <textarea name="detail" maxlength="1200"></textarea>
    </label>
    <label class="field">Evidence (optional)
      <input type="file" name="evidence" accept="image/jpeg,image/png,application/pdf" aria-describedby="evidence-note">
      <small id="evidence-note">One JPG, PNG or PDF up to 5 MB. Hide private information first. This preview only checks the file type and size.</small>
    </label>`;
  };
  const contactFields = () => `<label class="field">What do you need help with?
    <select name="topic" required><option value="">Choose a topic</option>${options(Object.entries(topics), params.get('topic'))}</select>
    </label>
    <label class="field" data-privacy hidden>Privacy request
      <select name="right" disabled><option value="">Choose a request</option><option>Access my information</option><option>Correct my information</option><option>Delete my information</option></select>
    </label>
    <p data-recovery class="note-box" hidden>Use a number you can access. A support request starts a review. It cannot unlock old enquiries or change your sign-in number.</p>
    <label class="field">Reference (if available)
      <input name="reference" maxlength="64" placeholder="For example, FS-DEMO-1042" value="${esc(params.get('ref')?.match(/^(FS|AP|RP|MOD)-DEMO-\d+$/)?.[0] || '')}">
      <small>Use a case, enquiry or order reference. Never include a private link or one-time code.</small>
    </label>
    <label class="field">How can we help?
      <textarea name="detail" maxlength="1200" required></textarea>
    </label>`;

  const form = (report) => `<form class="form" novalidate>
    <p class="note-box">Use sample information only. This preview does not send messages or upload evidence.</p>
    ${report ? reportFields() : contactFields()}
    ${report ? '<label class="check"><input type="checkbox" name="follow">I’d like a follow-up about this report</label>' : ''}
    <label class="field" data-phone ${report ? 'hidden' : ''}>Mobile number for a reply
      <input type="tel" name="phone" inputmode="numeric" autocomplete="off" maxlength="10" pattern="[0-9]{10}" ${report ? 'disabled' : 'required'}>
      <small>Use 10 digits. This number is for this case only.</small>
    </label>
    <p class="msg" role="alert"></p>
    <button class="btn btn-gold" type="submit">${report ? 'Send report' : 'Open support case'}</button>
    <a class="link small" href="guide.html?page=privacy">How we handle your information</a>
  </form>`;

  const init = (report) => {
    const form = document.querySelector('form');
    const fields = form.elements;
    const error = form.querySelector('.msg');
    const update = () => {
      if (report) {
        const follow = fields.follow.checked;
        form.querySelector('[data-phone]').hidden = !follow;
        fields.phone.disabled = !follow;
        fields.phone.required = follow;
        if (!follow) fields.phone.value = '';
        form.querySelector('[data-urgent]').hidden = !['Privacy', 'Safety', 'Image used without permission'].includes(fields.reason.value);
      } else {
        const privacy = fields.topic.value === 'privacy';
        form.querySelector('[data-privacy]').hidden = !privacy;
        fields.right.disabled = !privacy;
        fields.right.required = privacy;
        form.querySelector('[data-recovery]').hidden = fields.topic.value !== 'recovery';
      }
    };
    const fail = (field, text) => {
      field.setAttribute('aria-invalid', 'true');
      field.setAttribute('aria-errormessage', 'form-error');
      error.textContent = text;
      field.focus();
    };
    error.id = 'form-error';
    form.addEventListener('change', update);
    form.addEventListener('input', () => {
      const invalid = form.querySelector('[aria-invalid]');
      if (invalid) {
        invalid.removeAttribute('aria-invalid');
        invalid.removeAttribute('aria-errormessage');
      }
      error.textContent = '';
    });
    update();
    let retry = params.get('state') === 'offline';
    form.addEventListener('submit', event => {
      event.preventDefault();
      for (const field of fields) {
        if (!field.disabled && field.required && !field.value.trim()) return fail(field, 'Complete this field to continue.');
      }
      if (!fields.phone.disabled && !fields.phone.validity.valid) return fail(fields.phone, 'Enter a 10-digit mobile number.');
      const file = fields.evidence?.files[0];
      if (file && (!['image/jpeg', 'image/png', 'application/pdf'].includes(file.type) || file.size > 5 * 1024 * 1024)) {
        return fail(fields.evidence, 'Choose a JPG, PNG or PDF up to 5 MB, or remove the attachment.');
      }
      if (retry) {
        retry = false;
        error.textContent = 'You’re offline. Your entries are still here. Reconnect and try again.';
        form.querySelector('[type=submit]').textContent = 'Try again';
        return;
      }
      const urgent = report && !form.querySelector('[data-urgent]').hidden;
      const privacy = !report && fields.topic.value === 'privacy';
      const recovery = !report && fields.topic.value === 'recovery';
      const follow = !report || fields.follow.checked;
      const ref = report ? 'RP-DEMO-31' : privacy ? 'PR-DEMO-8' : recovery ? 'RC-DEMO-21' : 'SU-DEMO-51';
      form.reset();
      const result = document.createElement('section');
      result.className = 'case-result';
      result.innerHTML = `<h2 tabindex="-1">${report ? 'Report received' : 'Support case opened'}</h2>
        <p>Sample reference <strong class="ref">${ref}</strong></p>
        <p>${urgent ? 'The affected item goes to urgent review.' : privacy || recovery ? 'Support will verify your identity before changing records or giving access.' : 'The team will review the details you provided.'}</p>
        <p>${follow ? 'Keep the reference for your reply.' : 'You chose to report without sharing a contact number.'}</p>
        <p class="small muted">Design preview. Nothing was sent or saved.</p>
        <div class="btn-row"><a class="btn btn-gold" href="guide.html?page=help">Visit Help</a><a class="btn" href="../phase-3/homepage.html">Back to home</a></div>`;
      form.replaceWith(result);
      result.querySelector('h2').focus();
    });
  };
  return { form, init };
})();
