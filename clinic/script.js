{
const { reply } = window.FerngateAssistant;

const log = document.querySelector('[data-log]');
const chips = document.querySelector('[data-chips]');
const form = document.querySelector('[data-chat-form]');
const input = form.querySelector('input');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let state = { step: 'idle', enquiry: {} };
let busy = false;
log.scrollTop = log.scrollHeight;

const add = (cls, node) => {
  const li = document.createElement('li');
  li.className = `msg ${cls}`;
  if (typeof node === 'string') li.textContent = node; else li.append(node);
  log.append(li);
  log.scrollTop = log.scrollHeight;
  if (cls.includes('msg--card')) li.scrollIntoView({ block: 'nearest' });
  return li;
};

const card = (e) => {
  const fig = document.createElement('div');
  fig.className = 'label label--live';
  const body = document.createElement('div');
  body.className = 'label__body';
  [['For', e.reason], ['When', e.when], ['Name', e.name], ['Call', e.phone]].forEach(([k, v]) => {
    const p = document.createElement('p'); p.className = 'label__row';
    const a = document.createElement('span'); a.textContent = k;
    const b = document.createElement('span'); b.textContent = v;
    p.append(a, b); body.append(p);
  });
  const stamp = document.createElement('p');
  stamp.className = 'stamp';
  stamp.textContent = 'Demo only: not sent';
  fig.append(body, stamp);
  return fig;
};

const setChips = (list) => {
  chips.replaceChildren(...(list || []).map((t) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.textContent = t;
    return b;
  }));
};

const send = async (text) => {
  const t = text.trim();
  if (!t || busy) return;
  busy = true;
  add('msg--me', t);
  input.value = '';
  setChips([]);
  const r = reply(t, state);
  state = r.state;
  const typing = add('msg--bot msg--typing', 'Typing');
  typing.setAttribute('aria-hidden', 'true');
  await new Promise((ok) => setTimeout(ok, reduce ? 0 : 550));
  typing.remove();
  r.messages.forEach((m) => add(r.urgent ? 'msg--bot msg--urgent' : 'msg--bot', m));
  if (r.card) {
    add('msg--card', card(r.card));
    state = { step: 'idle', enquiry: {} };
    setChips(['Opening hours', 'Where are you?']);
  } else setChips(r.chips);
  busy = false;
};

form.addEventListener('submit', (e) => { e.preventDefault(); send(input.value); });
chips.addEventListener('click', (e) => { const b = e.target.closest('.chip'); if (b) send(b.textContent); });

document.querySelectorAll('[data-focus-chat]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); input.focus({ preventScroll: false }); }));
document.querySelector('[data-start-booking]')?.addEventListener('click', (e) => { e.preventDefault(); input.focus(); send('Book an appointment'); });
document.addEventListener('keydown', (e) => {
  if (e.key === '/' && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); input.focus(); }
});

// Switcher with arrow keys
document.querySelectorAll('[data-switch]').forEach((sw) => {
  const tabs = [...sw.querySelectorAll('[role="tab"]')];
  const select = (tab) => tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
  });
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!step) return;
      const next = tabs[(i + step + tabs.length) % tabs.length]; select(next); next.focus();
    });
  });
});

// Window light drifts only while the hero is on screen
const light = document.querySelector('.light');
if (light && 'IntersectionObserver' in window) {
  new IntersectionObserver(([e]) => light.classList.toggle('is-paused', !e.isIntersecting)).observe(light);
}
}
