(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Headline: split into words that rise one after another.
  $$('[data-split]').forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.replaceChildren(...words.flatMap((w, i) => {
      const outer = document.createElement('span'); outer.className = 'w'; outer.setAttribute('aria-hidden', 'true');
      const inner = document.createElement('span'); inner.textContent = w; inner.style.setProperty('--i', i);
      outer.append(inner);
      return i < words.length - 1 ? [outer, ' '] : [outer];
    }));
  });

  // Nav: solid and smaller once the page scrolls.
  const nav = $('[data-nav]');
  const onScrollNav = () => nav.classList.toggle('is-scrolled', scrollY > 40);
  onScrollNav();
  addEventListener('scroll', onScrollNav, { passive: true });

  // Mobile menu
  const toggle = $('[data-menu-toggle]');
  const menu = $('[data-mobile-menu]');
  const setMenu = (open) => {
    toggle.setAttribute('aria-expanded', String(open)); menu.hidden = !open;
    nav.classList.toggle('is-scrolled', open || scrollY > 40);
  };
  toggle.addEventListener('click', () => setMenu(menu.hidden));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); toggle.focus(); } });

  // Reveal on scroll
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
  }), { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  $$('.reveal, .map').forEach((el) => io.observe(el));

  // Parallax: transform only, paused for reduced motion.
  const layers = $$('[data-parallax]');
  if (!reduce && layers.length) {
    let ticking = false;
    const update = () => {
      const vh = innerHeight;
      layers.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        const speed = parseFloat(el.dataset.parallax);
        const offset = (r.top + r.height / 2 - vh / 2) * speed;
        el.style.transform = `translate3d(0, ${(-offset).toFixed(1)}px, 0)`;
      });
      ticking = false;
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  // Open now, from the visitor's clock and the opening hours.
  const HOURS = { 0: [8, 14], 1: [7, 16], 2: [7, 16], 3: [7, 16], 4: [7, 16], 5: [7, 16], 6: [8, 17] };
  const now = new Date(); const day = now.getDay(); const h = now.getHours() + now.getMinutes() / 60;
  const [open, close] = HOURS[day];
  const status = $('[data-open-status]');
  const fmt = (n) => `${n}:00`;
  if (h >= open && h < close) status.textContent = `Open now, until ${fmt(close)}`;
  else {
    status.classList.add('is-closed');
    status.textContent = h < open ? `Opens today at ${fmt(open)}` : `Closed now, opens tomorrow at ${fmt(HOURS[(day + 1) % 7][0])}`;
  }
  $$('[data-hours] tr').forEach((tr) => tr.classList.toggle('is-today', tr.dataset.days.split(',').includes(String(day))));

  // Menu tabs with a sliding indicator and a crossfading photo.
  const tabs = $('[data-tabs]');
  if (tabs) {
    const btns = $$('[role="tab"]', tabs);
    const ink = $('.tabs__ink', tabs);
    const moveInk = (b) => { ink.style.width = `${b.offsetWidth}px`; ink.style.transform = `translateX(${b.offsetLeft}px)`; };
    const select = (b, focus) => {
      btns.forEach((x) => {
        const on = x === b;
        x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1;
        document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
      });
      $$('[data-menu-photo]').forEach((img) => img.classList.toggle('is-on', img.dataset.menuPhoto === b.dataset.key));
      moveInk(b);
      if (focus) b.focus();
    };
    btns.forEach((b, i) => {
      b.addEventListener('click', () => select(b));
      b.addEventListener('keydown', (e) => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!step) return;
        e.preventDefault(); select(btns[(i + step + btns.length) % btns.length], true);
      });
    });
    const sync = () => moveInk(btns.find((b) => b.getAttribute('aria-selected') === 'true'));
    document.fonts?.ready.then(sync); addEventListener('resize', sync); sync();
  }

  // Gallery strip: drag to scroll with a mouse.
  const strip = $('[data-strip]');
  if (strip) {
    let down = false, startX = 0, startLeft = 0, moved = false;
    strip.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = true; moved = false; startX = e.clientX; startLeft = strip.scrollLeft; strip.classList.add('is-dragging'); });
    addEventListener('pointermove', (e) => { if (!down) return; const dx = e.clientX - startX; if (Math.abs(dx) > 3) moved = true; strip.scrollLeft = startLeft - dx; });
    addEventListener('pointerup', () => { if (!down) return; down = false; strip.classList.remove('is-dragging'); });
    strip.addEventListener('click', (e) => { if (moved) e.preventDefault(); }, true);
  }

  // Booking: the next seven days, a live summary, and a demo confirmation.
  const form = $('[data-booking]');
  const daysBox = $('[data-days]', form);
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  daysBox.replaceChildren(...Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() + i);
    const label = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : `${dayNames[d.getDay()]} ${d.getDate()}`;
    const input = Object.assign(document.createElement('input'), { type: 'radio', name: 'day', id: `day${i}`, value: label, checked: i === 0, defaultChecked: i === 0 });
    const lab = document.createElement('label'); lab.htmlFor = input.id;
    lab.append(i < 2 ? label : dayNames[d.getDay()]);
    const small = document.createElement('small'); small.textContent = `${d.getDate()} ${d.toLocaleString('en-GB', { month: 'short' })}`; lab.append(small);
    return [input, lab];
  }).flat());

  const summary = $('[data-summary]', form);
  const write = () => {
    const fd = new FormData(form);
    const party = fd.get('party') === '5' ? '5 or more' : fd.get('party');
    const d = fd.get('day');
    summary.textContent = `Table for ${party}, ${/^(Today|Tomorrow)$/.test(d) ? d.toLowerCase() : d} at ${fd.get('time')}`;
  };
  form.addEventListener('change', write); write();

  const err = $('[data-error]', form);
  const ticket = $('[data-ticket]', form);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fields = $$('input[required]', form);
    fields.forEach((f) => f.removeAttribute('aria-invalid'));
    const bad = fields.find((f) => !f.value.trim() || !f.checkValidity());
    if (bad) {
      bad.setAttribute('aria-invalid', 'true');
      err.textContent = bad.type === 'email' ? 'Please add an email like name@example.com.' : 'Please add the name for the table.';
      bad.focus(); return;
    }
    err.textContent = '';
    $('[data-ticket-line]', form).textContent = `${summary.textContent}, under ${form.elements.namedItem('name').value.trim()}.`;
    ticket.hidden = false; ticket.focus();
  });
  $('[data-ticket-close]', form).addEventListener('click', () => { ticket.hidden = true; form.reset(); write(); $('input[name="party"]:checked', form)?.focus(); });
})();
