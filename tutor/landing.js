(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  $$('[data-split]').forEach((el) => {
    const text = el.textContent.trim(); const words = text.split(/\s+/);
    el.setAttribute('aria-label', text);
    el.replaceChildren(...words.flatMap((w, i) => {
      const o = document.createElement('span'); o.className = 'w'; o.setAttribute('aria-hidden', 'true');
      const n = document.createElement('span'); n.textContent = w; n.style.setProperty('--i', i); o.append(n);
      return i < words.length - 1 ? [o, ' '] : [o];
    }));
  });

  const nav = $('[data-nav]');
  const hero = $('.hero');
  const tilt = $('[data-tilt]');
  const layers = $$('[data-parallax]');
  let ticking = false;
  const frame = () => {
    nav.classList.toggle('is-scrolled', scrollY > hero.offsetHeight * 0.55);
    if (!reduce && tilt) {
      // The app screenshot flattens from 18 degrees to flat over the first part of the scroll.
      const p = Math.min(1, Math.max(0, scrollY / (innerHeight * 0.6)));
      tilt.style.transform = `rotateX(${(18 * (1 - p)).toFixed(2)}deg) scale(${(0.94 + 0.06 * p).toFixed(3)})`;
    }
    if (!reduce) layers.forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -200 || r.top > innerHeight + 200) return;
      el.style.transform = `translate3d(0, ${(-(r.top + r.height / 2 - innerHeight / 2) * parseFloat(el.dataset.parallax)).toFixed(1)}px, 0)`;
    });
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  frame();

  const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  $$('.reveal').forEach((el) => io.observe(el));

  // Mini demo: marking lessons done adds to the total; recording a payment writes a receipt.
  const mini = $('[data-mini]');
  if (mini) {
    const totalEl = $('[data-total]', mini); const pay = $('[data-pay]', mini); const receipt = $('[data-receipt]', mini);
    let total = 0; let shown = 0;
    const animateTo = (target) => {
      totalEl.classList.remove('is-bump'); void totalEl.offsetWidth; totalEl.classList.add('is-bump');
      if (reduce) { shown = target; totalEl.textContent = `£${shown}`; return; }
      const from = shown; const start = performance.now();
      const step = (t) => { const k = Math.min(1, (t - start) / 500); shown = Math.round(from + (target - from) * (1 - (1 - k) ** 3)); totalEl.textContent = `£${shown}`; if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    };
    $$('.mini__btn', mini).forEach((b) => b.addEventListener('click', () => {
      const on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'Done' : 'Mark done';
      total += (on ? 1 : -1) * Number(b.dataset.fee);
      pay.disabled = total <= 0; receipt.hidden = true; animateTo(total);
    }));
    pay.addEventListener('click', () => {
      $('[data-receipt-amt]', mini).textContent = `£${total}`;
      receipt.hidden = false;
      $$('.mini__btn', mini).forEach((b) => { b.setAttribute('aria-pressed', 'false'); b.textContent = 'Mark done'; });
      total = 0; pay.disabled = true; animateTo(0);
    });
  }
})();
