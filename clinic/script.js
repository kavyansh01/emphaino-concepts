(() => {
  const { reply } = window.FerngateAssistant;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Headline words rise in turn.
  $$('[data-split]').forEach((el) => {
    const text = el.textContent.trim(); const words = text.split(/\s+/);
    el.setAttribute('aria-label', text);
    el.replaceChildren(...words.flatMap((w, i) => {
      const o = document.createElement('span'); o.className = 'w'; o.setAttribute('aria-hidden', 'true');
      const n = document.createElement('span'); n.textContent = w; n.style.setProperty('--i', i); o.append(n);
      return i < words.length - 1 ? [o, ' '] : [o];
    }));
  });

  // Nav state, mobile menu, chat launcher
  const nav = $('[data-nav]'); const launcher = $('[data-launcher]'); const hero = $('.hero');
  const onScroll = () => {
    nav.classList.toggle('is-scrolled', scrollY > 30 || !menu.hidden);
    launcher.classList.toggle('is-shown', scrollY > hero.offsetHeight * 0.8);
  };
  const toggle = $('[data-menu-toggle]'); const menu = $('[data-mobile-menu]');
  const setMenu = (open) => { toggle.setAttribute('aria-expanded', String(open)); menu.hidden = !open; onScroll(); };
  toggle.addEventListener('click', () => setMenu(menu.hidden));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); toggle.focus(); } });
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Reveal on scroll
  const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.15 });
  $$('.reveal, .map, [data-transform]').forEach((el) => io.observe(el));

  // Parallax
  const layers = $$('[data-parallax]');
  if (!reduce && layers.length) {
    let ticking = false;
    const update = () => {
      layers.forEach((el) => {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < -200 || r.top > innerHeight + 200) return;
        el.style.transform = `translate3d(0, ${(-(r.top + r.height / 2 - innerHeight / 2) * parseFloat(el.dataset.parallax)).toFixed(1)}px, 0)`;
      });
      ticking = false;
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  // Open now badge and today's hours
  const HOURS = { 0: null, 1: [8, 18], 2: [8, 18], 3: [8, 18], 4: [8, 18], 5: [8, 18], 6: [9, 13] };
  const now = new Date(); const day = now.getDay(); const h = now.getHours() + now.getMinutes() / 60;
  const badge = $('[data-open-status]'); const today = HOURS[day];
  const nextOpen = () => { for (let i = 1; i <= 7; i++) { const d = (day + i) % 7; if (HOURS[d]) return `${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d]} at ${HOURS[d][0]}:00`; } return ''; };
  if (today && h >= today[0] && h < today[1]) badge.textContent = `Open now until ${today[1]}:00. New patients welcome`;
  else { badge.classList.add('is-closed'); badge.textContent = today && h < today[0] ? `Opens today at ${today[0]}:00. The assistant is here now` : `Closed now, opens ${nextOpen()}. The assistant is here now`; }
  $$('[data-hours] tr').forEach((tr) => tr.classList.toggle('is-today', tr.dataset.days.split(',').includes(String(day))));

  // Price tabs with a sliding indicator
  const tabs = $('[data-tabs]');
  if (tabs) {
    const btns = $$('[role="tab"]', tabs); const ink = $('.tabs__ink', tabs);
    const moveInk = (b) => { ink.style.width = `${b.offsetWidth}px`; ink.style.transform = `translateX(${b.offsetLeft}px)`; };
    const select = (b, focus) => {
      btns.forEach((x) => { const on = x === b; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
      moveInk(b); if (focus) b.focus();
    };
    btns.forEach((b, i) => {
      b.addEventListener('click', () => select(b));
      b.addEventListener('keydown', (e) => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!s) return; e.preventDefault(); select(btns[(i + s + btns.length) % btns.length], true); });
    });
    const sync = () => moveInk(btns.find((b) => b.getAttribute('aria-selected') === 'true'));
    document.fonts?.ready.then(sync); addEventListener('resize', sync); sync();
  }

  // The assistant
  const log = $('[data-log]'); const chips = $('[data-chips]'); const form = $('[data-chat-form]'); const input = form.querySelector('input');
  let state = { step: 'idle', enquiry: {} }; let busy = false;
  log.scrollTop = log.scrollHeight;
  const add = (cls, node) => {
    const li = document.createElement('li'); li.className = `msg ${cls} is-new`;
    if (typeof node === 'string') li.textContent = node; else li.append(node);
    log.append(li); log.scrollTop = log.scrollHeight; return li;
  };
  const card = (e) => {
    const box = document.createElement('div'); box.className = 'note-card';
    const head = document.createElement('p'); head.className = 'note-card__head'; head.textContent = 'Request for reception ';
    const t = document.createElement('span'); t.textContent = '08:00'; head.append(t);
    const dl = document.createElement('dl');
    [['For', e.reason], ['When', e.when], ['Name', e.name], ['Call', e.phone]].forEach(([k, v]) => {
      const row = document.createElement('div'); const dt = document.createElement('dt'); dt.textContent = k; const dd = document.createElement('dd'); dd.textContent = v; row.append(dt, dd); dl.append(row);
    });
    const demo = document.createElement('p'); demo.className = 'note-card__demo'; demo.textContent = 'Demo only: nothing was sent.';
    box.append(head, dl, demo); return box;
  };
  const setChips = (list) => chips.replaceChildren(...(list || []).map((t) => Object.assign(document.createElement('button'), { type: 'button', className: 'chip', textContent: t })));
  const send = async (text) => {
    const t = text.trim(); if (!t || busy) return; busy = true;
    add('msg--me', t); input.value = ''; setChips([]);
    const r = reply(t, state); state = r.state;
    const typing = add('msg--bot msg--typing', document.createRange().createContextualFragment('<i></i><i></i><i></i>'));
    typing.setAttribute('aria-hidden', 'true');
    await new Promise((ok) => setTimeout(ok, reduce ? 0 : 650));
    typing.remove();
    r.messages.forEach((m) => add(r.urgent ? 'msg--bot msg--urgent' : 'msg--bot', m));
    if (r.card) { add('msg--card', card(r.card)); state = { step: 'idle', enquiry: {} }; setChips(['Opening hours', 'Where are you?']); }
    else setChips(r.chips);
    busy = false;
  };
  form.addEventListener('submit', (e) => { e.preventDefault(); send(input.value); });
  chips.addEventListener('click', (e) => { const b = e.target.closest('.chip'); if (b) send(b.textContent); });
  const goChat = (then) => (e) => {
    e.preventDefault(); setMenu(false);
    $('#chat').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    setTimeout(() => { input.focus({ preventScroll: true }); if (then) then(); }, reduce ? 0 : 450);
  };
  $$('[data-focus-chat]').forEach((a) => a.addEventListener('click', goChat()));
  $$('[data-start-booking]').forEach((a) => a.addEventListener('click', goChat(() => send('Book an appointment'))));
})();
