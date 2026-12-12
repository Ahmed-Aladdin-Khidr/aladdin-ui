/* Shared Contact Aladdin client. Delivery credentials remain in the existing service. */
(function () {
  const endpoint = 'https://contact.aladdinpop.com/';
  const defaults = Object.freeze({
    validation: 'Please add your name, email and a short message.',
    saving: 'Saving your enquiry…',
    savedQueued: 'Thanks—your enquiry is saved for Ahmed.',
    savedNotified: 'Thanks—your enquiry is saved and Ahmed has been notified.',
    failure: 'We could not confirm your enquiry. Please try again or contact Ahmed directly.'
  });
  // Framework adapters translate these fixed keys before this script runs.
  const message = key => {
    const value = window.AladdinContactMessages?.[key];
    return typeof value === 'string' && value.trim() && value.length <= 500 ? value : defaults[key];
  };
  const sources = new Set(['bookwell', 'portfolio', 'wp-secure', 'secure', 'bloom', 'bloom-root', 'aladdinpop.com', 'booking.aladdinpop.com', 'secure.aladdinpop.com', 'bloom.aladdinpop.com']);
  const track = (event, extra = {}) => {
    try {
      if (typeof window.track === 'function') window.track(event, {form: 'contact_aladdin', ...extra});
    } catch (_) { /* Optional analytics must not change a saved enquiry's result. */ }
  };
  async function send(input) {
    const body = {name: String(input.name || '').trim(), email: String(input.email || '').trim(), message: String(input.message || '').trim(), website: String(input.website || ''), site: String(input.site || location.hostname), page: location.pathname};
    if (!body.name || !/^\S+@\S+\.\S+$/.test(body.email) || body.message.length < 5) throw Error(message('validation'));
    for (const [key, value] of new URLSearchParams(location.search)) {
      if (/^utm_(source|medium|campaign|content|term)$/.test(key)) body[key] = value.slice(0, 80);
    }
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 12000) : null;
    let data;
    try {
      const response = await fetch(endpoint, {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify(body), credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error', signal: controller?.signal});
      data = await response.json();
      if (!response.ok || data?.ok !== true) throw Error('unconfirmed');
    } catch (_) {
      // Provider/network internals are never interface copy or telemetry.
      throw Error(message('failure'));
    } finally {
      if (timer) clearTimeout(timer);
    }
    track('generate_lead', {lead_type: 'project_enquiry', source: sources.has(body.site) ? body.site : 'other'});
    return data;
  }
  window.AladdinContact = {send};
  for (const dock of document.querySelectorAll('.au-contact-dock')) {
    const toggle = dock.querySelector('.au-contact-toggle'), panel = dock.querySelector('.au-contact-panel'), close = dock.querySelector('.au-contact-close'), form = dock.querySelector('.au-contact-form'), status = dock.querySelector('.au-contact-status');
    if (!toggle || !panel) continue;
    const setOpen = open => {
      panel.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      if (open) { track('contact_open'); close?.focus(); } else toggle.focus();
    };
    toggle.addEventListener('click', () => setOpen(panel.hidden));
    close?.addEventListener('click', () => setOpen(false));
    panel.addEventListener('keydown', event => { if (event.key === 'Escape') { event.preventDefault(); setOpen(false); } });
    document.addEventListener('focusin', event => dock.classList.toggle('au-contact-input-outside', !dock.contains(event.target) && event.target.matches('input,textarea,select')));
    document.addEventListener('focusout', () => setTimeout(() => { if (!document.activeElement?.matches('input,textarea,select')) dock.classList.remove('au-contact-input-outside'); }, 0));
    let sending = false;
    form?.addEventListener('submit', async event => {
      event.preventDefault();
      if (sending || !form.reportValidity()) return;
      sending = true;
      const button = form.querySelector('[type=submit]');
      button.disabled = true;
      status.textContent = message('saving');
      try {
        const data = await send(Object.fromEntries(new FormData(form)));
        status.textContent = message(data.queued === true ? 'savedQueued' : 'savedNotified');
        form.reset();
      } catch (error) {
        status.textContent = error.message;
      } finally {
        button.disabled = false;
        sending = false;
      }
    });
  }
})();
