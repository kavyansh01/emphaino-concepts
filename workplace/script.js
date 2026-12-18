import { scopeOffice, formatMoney, formatArea, FINISHES } from './scope.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// Headline: words rise one after another.
$$('[data-split]').forEach((el) => {
  const text = el.textContent.trim();
  const words = text.split(/\s+/);
  el.setAttribute('aria-label', text);
  el.replaceChildren(...words.flatMap((w, i) => {
    const outer = document.createElement('span'); outer.className = 'w'; outer.setAttribute('aria-hidden', 'true');
    const inner = document.createElement('span'); inner.textContent = w; inner.style.setProperty('--i', i);
    outer.append(inner);
    return i < words.length - 1 ? [outer, ' '] : [outer];
  }));
});

// Nav: a rule once the page scrolls; mobile menu.
const nav = $('[data-nav]');
const onScrollNav = () => nav.classList.toggle('is-scrolled', scrollY > 10);
onScrollNav(); addEventListener('scroll', onScrollNav, { passive: true });
const toggle = $('[data-menu-toggle]');
const menu = $('[data-mobile-menu]');
const setMenu = (open) => { toggle.setAttribute('aria-expanded', String(open)); menu.hidden = !open; };
toggle.addEventListener('click', () => setMenu(menu.hidden));
menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); toggle.focus(); } });

// Reveal on scroll.
const io = new IntersectionObserver((entries) => entries.forEach((en) => {
  if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
}), { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
$$('.reveal').forEach((el) => io.observe(el));

// Scroll-linked work: hero parallax and the process guide. Transform only.
const parallax = $$('[data-parallax]');
const steps = $$('.step');
const fill = $('[data-steps-fill]');
const stepsBox = $('[data-steps]');
let ticking = false;
const onScroll = () => {
  const vh = innerHeight;
  if (!reduce) parallax.forEach((el) => {
    const r = el.parentElement.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh) return;
    el.style.transform = `translate3d(0, ${((r.top + r.height / 2 - vh / 2) * -parseFloat(el.dataset.parallax)).toFixed(1)}px, 0)`;
  });
  const line = vh * 0.6;
  const box = stepsBox.getBoundingClientRect();
  fill.parentElement.style.setProperty('--p', Math.min(1, Math.max(0, (line - box.top) / box.height)).toFixed(3));
  steps.forEach((s) => s.classList.toggle('is-active', s.getBoundingClientRect().top + 20 < line));
  ticking = false;
};
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
addEventListener('resize', onScroll);
onScroll();

// ---------- Scope tool ----------
const form = $('[data-scope]');
const range = $('#people');
const out = $('[data-out="people"]');
const planSvg = $('[data-plan]');
const planMeta = $('[data-plan-meta]');
const hint = $('[data-finish-hint]');
const HINTS = {
  essential: 'Hard-wearing basics, open ceilings and the existing kitchen refreshed.',
  considered: 'Durable finishes, good acoustics and a proper kitchen.',
  signature: 'Custom joinery, layered lighting and a client floor that impresses.',
};
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
let current;
let drawn = new Set();

function readForm() {
  const fd = new FormData(form);
  return { people: Number(fd.get('people')), days: Number(fd.get('days')), style: fd.get('style'), finish: fd.get('finish') };
}

// Lays the plan out in drawing units at a fixed scale: desk clusters of six on the left, booths and
// meeting rooms in a column on the right, kitchen and reception along the bottom. Bigger teams draw bigger.
const U = { cl: { w: 70, h: 44, gap: 18 }, room: { w: 104, h: 64, gap: 8 }, booth: 26, boothGap: 6, pad: 22, support: 70, aisle: 36 };
function layoutFor(r, perRow) {
  const { cl, room, booth, boothGap, pad, support, aisle } = U;
  const clusters = Math.ceil(r.desks / 6);
  const rows = Math.ceil(clusters / perRow);
  const deskW = Math.min(perRow, clusters) * (cl.w + cl.gap) - cl.gap;
  const deskH = rows * (cl.h + cl.gap) - cl.gap + cl.gap * 1.5 + support;
  // Rooms stack in as many columns as the desk area's height needs; booths sit in a row above them.
  let roomCols = 1;
  let boothsPerRow; let boothH; let roomRows;
  for (;;) {
    const colW0 = roomCols * (room.w + room.gap) - room.gap;
    boothsPerRow = Math.max(3, Math.floor((colW0 + boothGap) / (booth + boothGap)));
    boothH = Math.ceil(r.booths / boothsPerRow) * (booth + boothGap) + room.gap;
    roomRows = Math.ceil(r.rooms / roomCols);
    if (boothH + roomRows * (room.h + room.gap) - room.gap <= Math.max(deskH, 2 * (room.h + room.gap) + boothH) || roomCols >= r.rooms) break;
    roomCols++;
  }
  const colW = Math.max(roomCols * (room.w + room.gap) - room.gap, boothsPerRow * (booth + boothGap) - boothGap);
  const colH = boothH + roomRows * (room.h + room.gap) - room.gap;
  const W = pad * 2 + Math.max(deskW, 210) + aisle + colW;
  const innerH = Math.max(deskH, colH);
  return { clusters, perRow, deskW, roomCols, boothsPerRow, boothH, colW, innerH, W, H: pad * 2 + innerH };
}

function layout(r) {
  const { cl, room, booth, boothGap, pad, support } = U;
  const clusters = Math.ceil(r.desks / 6);
  // Pick the cluster count per row that gives the floor a believable shape, about 1.6 to 1.
  let L = layoutFor(r, 1);
  for (let n = 2; n <= Math.max(2, clusters); n++) {
    const c = layoutFor(r, n);
    if (Math.abs(Math.log(c.W / c.H / 1.6)) < Math.abs(Math.log(L.W / L.H / 1.6))) L = c;
  }
  const { perRow, deskW, roomCols, boothsPerRow, boothH, colW, innerH, W, H } = L;
  const items = [];
  let deskLeft = r.desks;
  for (let c = 0; c < clusters; c++) {
    const cx = pad + (c % perRow) * (cl.w + cl.gap);
    const cy = pad + Math.floor(c / perRow) * (cl.h + cl.gap);
    const n = Math.min(6, deskLeft); deskLeft -= n;
    const dw = cl.w / 3; const dh = cl.h / 2;
    for (let d = 0; d < n; d++) items.push({ key: `desk-${c}-${d}`, cls: 'desk', x: cx + (d % 3) * dw, y: cy + Math.floor(d / 3) * dh, w: dw, h: dh });
  }
  const supY = pad + innerH - support;
  const supW = Math.max(210, Math.min(deskW, 320));
  items.push({ key: 'kitchen', cls: 'zone zone--support', x: pad, y: supY, w: supW * 0.58, h: support, label: 'Kitchen' });
  items.push({ key: 'reception', cls: 'zone zone--support', x: pad + supW * 0.58 + 8, y: supY, w: supW * 0.42 - 8, h: support, label: 'Reception' });
  const colX = W - pad - colW;
  for (let b = 0; b < r.booths; b++) items.push({ key: `booth-${b}`, cls: 'zone zone--booth', x: colX + (b % boothsPerRow) * (booth + boothGap), y: pad + Math.floor(b / boothsPerRow) * (booth + boothGap), w: booth, h: booth });
  for (let m = 0; m < r.rooms; m++) {
    items.push({ key: `room-${m}`, cls: 'zone', x: colX + (m % roomCols) * (room.w + room.gap), y: pad + boothH + Math.floor(m / roomCols) * (room.h + room.gap), w: room.w, h: room.h, label: `Room ${m + 1}`, table: true });
  }
  return { W, H, items };
}

const f1 = (n) => n.toFixed(1);
function drawPlan(r) {
  const { W, H, items } = layout(r);
  // A minimum canvas keeps small offices drawn small; big ones scale down to fit the sheet.
  const px = planSvg.clientWidth || 660;
  const vbW = px >= 560 ? Math.max(W + 90, 660) : W + 90;
  const t = vbW / px; // drawing units per screen pixel, so text and dimensions read the same size everywhere
  const ox = (vbW - W) / 2 - 10 * t; const oy = 34 * t;
  const vbH = H + oy + 20 * t;
  planSvg.setAttribute('viewBox', `0 0 ${f1(vbW)} ${f1(vbH)}`);
  planSvg.style.setProperty('--t', t);
  const wFt = Math.round(Math.sqrt(r.area * (W / H)));
  const hFt = Math.round(r.area / wFt);
  let fresh = 0;
  const next = new Set();
  const fs = (n) => f1(n * t);
  const parts = items.map((it) => {
    next.add(it.key);
    const isNew = !reduce && drawn.size > 0 && !drawn.has(it.key);
    const g = `<g class="item${isNew ? ' is-new' : ''}"${isNew ? ` style="--d:${Math.min(fresh++ * 10, 320)}ms"` : ''}>`;
    let s = `${g}<rect class="${it.cls}" x="${f1(ox + it.x)}" y="${f1(oy + it.y)}" width="${f1(it.w)}" height="${f1(it.h)}" rx="1"/>`;
    if (it.table) {
      const tw = it.w * 0.5; const th = it.h * 0.32;
      s += `<rect class="table" x="${f1(ox + it.x + (it.w - tw) / 2)}" y="${f1(oy + it.y + it.h * 0.48)}" width="${f1(tw)}" height="${f1(th)}" rx="${f1(th / 2)}"/>`;
    }
    if (it.label && t < 1.6) s += `<text class="label" x="${f1(ox + it.x + 7)}" y="${f1(oy + it.y + 8 + 10 * t)}" style="font-size:${fs(11)}px">${it.label}</text>`;
    return `${s}</g>`;
  });
  drawn = next;
  const dimY = oy - 16 * t; const dimX = ox + W + 18 * t; const tk = 5 * t;
  const dims = `
    <path class="dim" style="stroke-width:${t}" d="M${f1(ox)} ${f1(dimY - tk)}v${f1(tk * 2)}M${f1(ox + W)} ${f1(dimY - tk)}v${f1(tk * 2)}M${f1(ox)} ${f1(dimY)}H${f1(ox + W)}"/>
    <rect class="dim-bg" x="${f1(ox + W / 2 - 32 * t)}" y="${f1(dimY - 9 * t)}" width="${fs(64)}" height="${fs(18)}"/>
    <text class="dim-text" style="font-size:${fs(11)}px" x="${f1(ox + W / 2)}" y="${f1(dimY + 4 * t)}" text-anchor="middle">${wFt} ft</text>
    <path class="dim" style="stroke-width:${t}" d="M${f1(dimX - tk)} ${f1(oy)}h${f1(tk * 2)}M${f1(dimX - tk)} ${f1(oy + H)}h${f1(tk * 2)}M${f1(dimX)} ${f1(oy)}V${f1(oy + H)}"/>
    <rect class="dim-bg" x="${f1(dimX - 9 * t)}" y="${f1(oy + H / 2 - 26 * t)}" width="${fs(18)}" height="${fs(52)}"/>
    <text class="dim-text" style="font-size:${fs(11)}px" transform="translate(${f1(dimX + 4 * t)} ${f1(oy + H / 2)}) rotate(-90)" text-anchor="middle">${hFt} ft</text>`;
  const wall = `<rect class="wall" style="stroke-width:${f1(2.5 * Math.max(1, t * 0.8))}" x="${f1(ox)}" y="${f1(oy)}" width="${f1(W)}" height="${f1(H)}"/>`;
  const desc = `Floor plan with ${plural(r.desks, 'desk')}, ${plural(r.rooms, 'meeting room')}, ${plural(r.booths, 'phone booth')}, a kitchen and a reception, about ${wFt} by ${hFt} feet.`;
  planSvg.innerHTML = `<desc id="plan-desc"></desc>${wall}${parts.join('')}${dims}`;
  planSvg.querySelector('desc').textContent = desc;
  planMeta.textContent = `Drawn to the area, about ${wFt} by ${hFt} ft`;
}

const figs = { area: $('[data-fig="area"]'), fits: $('[data-fig="fits"]'), budget: $('[data-fig="budget"]'), weeks: $('[data-fig="weeks"]') };
function setFig(name, text) {
  const el = figs[name];
  if (el.textContent === text) return;
  el.textContent = text;
  const box = el.parentElement;
  if (reduce) return;
  box.classList.remove('is-bump'); void box.offsetWidth; box.classList.add('is-bump');
}

const briefSummary = $('[data-brief-summary]');
function update() {
  const r = scopeOffice(readForm());
  current = r;
  out.textContent = plural(r.people, 'person', 'people');
  range.setAttribute('aria-valuetext', out.textContent);
  range.style.setProperty('--fill', `${((r.people - range.min) / (range.max - range.min)) * 100}%`);
  hint.textContent = HINTS[r.finish];
  setFig('area', formatArea(r.area));
  setFig('fits', `${plural(r.desks, 'desk')}, ${plural(r.rooms, 'room')}, ${plural(r.booths, 'booth')}`);
  setFig('budget', `${formatMoney(r.budget[0])} to ${formatMoney(r.budget[1])}`);
  setFig('weeks', `${r.weeks[0]} to ${r.weeks[1]} weeks`);
  drawPlan(r);
  briefSummary.textContent = `${plural(r.people, 'person', 'people')}, ${plural(r.days, 'day')} a week, ${FINISHES[r.finish].label.toLowerCase()} finish: about ${formatArea(r.area)}, ${formatMoney(r.budget[0])} to ${formatMoney(r.budget[1])}.`;
}
form.addEventListener('input', update);
update();
let lastPx = planSvg.clientWidth;
addEventListener('resize', () => { if (Math.abs(planSvg.clientWidth - lastPx) > 40) { lastPx = planSvg.clientWidth; drawn = new Set(); drawPlan(current); } });

// The hero card quotes the same model, so its figure is never out of step with the tool.
$('[data-hero-area]').textContent = `about ${formatArea(scopeOffice({ people: 40, days: 3 }).area)}`;

// ---------- Example spaces: an index that opens, with a photo that follows the pointer ----------
const rows = $$('.index__row');
rows.forEach((row) => {
  const btn = $('.index__btn', row);
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
    row.classList.toggle('is-open', open);
    if (open) floatEl.classList.remove('is-on');
  });
});
const work = $('#work');
const floatEl = $('[data-float]');
const floatImg = $('img', floatEl);
if (matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce) {
  $$('.index__btn').forEach((btn) => {
    btn.addEventListener('pointerenter', () => {
      if (btn.getAttribute('aria-expanded') === 'true') return;
      // Resolved against this script, so the photo loads wherever the page is served from.
      floatImg.src = new URL(btn.dataset.photo, import.meta.url).href;
      floatEl.classList.add('is-on');
    });
    btn.addEventListener('pointerleave', () => floatEl.classList.remove('is-on'));
  });
  work.addEventListener('pointermove', (e) => {
    const r = work.getBoundingClientRect();
    floatEl.style.setProperty('--x', `${Math.round(e.clientX - r.left + 28)}px`);
    floatEl.style.setProperty('--y', `${Math.round(e.clientY - r.top - 90)}px`);
  });
}

// ---------- Brief: call slots in Chicago time, validation and a receipt ----------
const brief = $('[data-brief]');
const slotsBox = $('[data-slots]');
(function buildSlots() {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(new Date()).map((p) => [p.type, p.value]));
  const day = new Date(Date.UTC(+parts.year, +parts.month - 1, +parts.day));
  const fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric' });
  const found = [];
  while (found.length < 3) {
    day.setUTCDate(day.getUTCDate() + 1);
    const wd = day.getUTCDay();
    if (wd !== 0 && wd !== 6) found.push(fmt.format(day));
  }
  let i = 0;
  slotsBox.replaceChildren(...found.flatMap((d) => ['10:00', '14:30'].flatMap((t) => {
    const id = `slot${i}`;
    const input = Object.assign(document.createElement('input'), { type: 'radio', name: 'slot', id, value: `${d}, ${t} CT`, checked: i === 0, defaultChecked: i === 0 });
    const label = document.createElement('label'); label.htmlFor = id;
    const b = document.createElement('b'); b.textContent = d;
    const small = document.createElement('small'); small.textContent = `${t} CT`;
    label.append(b, small); i++;
    return [input, label];
  })));
})();

$$('[data-to-brief]').forEach((a) => a.addEventListener('click', () => setTimeout(() => $('input[name="name"]', brief)?.focus({ preventScroll: true }), reduce ? 0 : 700)));

const err = $('[data-brief-error]');
const receipt = $('[data-receipt]');
brief.addEventListener('submit', (e) => {
  e.preventDefault();
  const fields = $$('input[required]', brief);
  fields.forEach((f) => f.removeAttribute('aria-invalid'));
  const bad = fields.find((f) => !f.value.trim() || !f.checkValidity() || (f.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(f.value.trim())));
  if (bad) {
    bad.setAttribute('aria-invalid', 'true');
    err.textContent = bad.type === 'email' ? 'Please add a work email like name@company.com.' : bad.name === 'company' ? 'Please add your company name.' : 'Please add your name.';
    bad.focus();
    return;
  }
  err.textContent = '';
  const fd = new FormData(brief);
  const r = current;
  const rowsOut = [
    ['From', `${fd.get('name').trim()}, ${fd.get('company').trim()}`],
    ['Email', fd.get('email').trim()],
    ['Team', `${plural(r.people, 'person', 'people')}, ${plural(r.days, 'day')} a week`],
    ['Estimate', `${formatArea(r.area)}, ${formatMoney(r.budget[0])} to ${formatMoney(r.budget[1])}, ${r.weeks[0]} to ${r.weeks[1]} weeks`],
    ['Intro call', fd.get('slot')],
  ];
  if (fd.get('move')) rowsOut.push(['Move-in', fd.get('move')]);
  $('[data-receipt-list]', brief).replaceChildren(...rowsOut.flatMap(([k, v]) => {
    const dt = document.createElement('dt'); dt.textContent = k;
    const dd = document.createElement('dd'); dd.textContent = v;
    return [dt, dd];
  }));
  receipt.hidden = false;
  receipt.focus();
});
$('[data-receipt-close]', brief).addEventListener('click', () => { receipt.hidden = true; $('input[name="name"]', brief).focus(); });
