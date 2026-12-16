// Retracting bar: shows once the banner has scrolled away.
const banner = document.querySelector('.banner');
const bar = document.querySelector('[data-bar]');
if (banner && bar && 'IntersectionObserver' in window) {
  new IntersectionObserver(([e]) => {
    const show = !e.isIntersecting;
    bar.classList.toggle('is-shown', show);
    bar.setAttribute('aria-hidden', String(!show));
    bar.querySelectorAll('a').forEach((a) => (show ? a.removeAttribute('tabindex') : a.setAttribute('tabindex', '-1')));
  }).observe(banner);
}

// Menu switcher: arrow keys move between tabs.
document.querySelectorAll('[data-switch]').forEach((sw) => {
  const tabs = [...sw.querySelectorAll('[role="tab"]')];
  const select = (tab) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      const next = tabs[(i + step + tabs.length) % tabs.length];
      select(next);
      next.focus();
    });
  });
});

// Booking: the hero's free times preselect the form; the summary follows the choices.
const form = document.querySelector('form.booking');
const summary = form?.querySelector('[data-summary]');
const writeSummary = () => {
  const fd = new FormData(form);
  const party = fd.get('party') === '5' ? '5 or 6' : fd.get('party');
  const day = fd.get('day') === 'Today' || fd.get('day') === 'Tomorrow' ? fd.get('day').toLowerCase() : `on ${fd.get('day')}`;
  summary.textContent = `A table for ${party}, ${day} at ${fd.get('time')}.`;
};
form?.addEventListener('change', writeSummary);

document.querySelectorAll('.slot[data-time]').forEach((a) => {
  a.addEventListener('click', () => {
    const input = form.querySelector(`input[name="time"][value="${a.dataset.time}"]`);
    const today = form.querySelector('input[name="day"][value="Today"]');
    if (input) input.checked = true;
    if (today) today.checked = true;
    writeSummary();
  });
});

// A form that posts nowhere yet: validates fully, then says plainly that nothing was sent.
document.querySelectorAll('form[data-endpoint]').forEach((f) => {
  const help = f.querySelector('.booking__help');
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const fields = [...f.querySelectorAll('input[required]')];
    fields.forEach((i) => { i.removeAttribute('aria-invalid'); i.removeAttribute('aria-describedby'); });
    const bad = fields.find((i) => !i.checkValidity() || !i.value.trim());
    if (bad) {
      bad.setAttribute('aria-invalid', 'true');
      bad.setAttribute('aria-describedby', help.id);
      help.textContent = bad.type === 'email'
        ? 'That address looks incomplete. Write it as name@example.com.'
        : 'Add the name the table should be under.';
      bad.focus();
      return;
    }
    if (!f.dataset.endpoint) {
      help.textContent = 'Nothing was sent: this is a concept site, so no table is held. On a real café site this sends the confirmation email.';
      return;
    }
  });
});
