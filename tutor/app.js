{
  const M = window.TutorModel;
  const KEY = 'tutor-desk-v1';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const money = (n) => `£${Math.abs(n).toLocaleString('en-GB', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
  const dayName = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', timeZone: 'UTC' });
  const longDay = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  const todayIso = () => { const d = new Date(); return M.iso(new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))); };
  const el = (tag, props = {}, ...kids) => { const e = document.createElement(tag); Object.assign(e, props); e.append(...kids); return e; };

  let canSave = true;
  const load = () => {
    try { const raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw); } catch { canSave = false; }
    return M.seed();
  };
  let data = load();
  const save = () => { if (!canSave) return; try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { canSave = false; } };
  let freshReceipt = null;
  let lastUndo = null;

  const studentName = (id) => data.students.find((s) => s.id === id)?.name ?? 'Unknown';

  function receiptNode(p, fresh) {
    const r = el('article', { className: `receipt${fresh ? ' is-fresh' : ''}` });
    r.append(
      el('p', { className: 'receipt__top num' }, el('span', { textContent: `No. ${String(p.no).padStart(4, '0')}` }), el('span', { textContent: longDay(p.date) })),
      el('p', { className: 'receipt__amount num', textContent: money(p.amount) }),
      el('p', { className: 'receipt__line', textContent: `Received from ${studentName(p.studentId)}, with thanks` }),
    );
    return r;
  }

  function render() {
    const week = M.weekLessons(data);
    const bal = M.balances(data);
    const mon = M.mondayOf(new Date());
    const sun = new Date(+mon + 6 * 86400000);
    $('[data-week-range]').textContent = `${longDay(M.iso(mon))} to ${longDay(M.iso(sun))}`;
    $('[data-earned-week]').textContent = money(week.filter((l) => l.status === 'done').reduce((a, l) => a + l.rate, 0));
    $('[data-left-week]').textContent = String(week.filter((l) => l.status === 'planned').length);

    const today = todayIso();
    $('[data-week-rows]').replaceChildren(...week.map((l) => {
      const tr = el('tr', { className: `is-${l.status}${l.date === today ? ' is-today' : ''}` });
      const statusText = { done: 'Done', planned: l.date < today ? 'Not marked' : 'Booked', cancelled: 'Cancelled' }[l.status];
      const actions = el('td', { className: 'actions' });
      if (l.status === 'planned') {
        actions.append(el('button', { type: 'button', className: 'btn btn--small', textContent: 'Mark done', onclick: () => change(l.id, 'done') }));
        actions.append(el('button', { type: 'button', className: 'btn btn--small btn--quiet', textContent: 'Cancel', onclick: () => change(l.id, 'cancelled') }));
      } else {
        actions.append(el('button', { type: 'button', className: 'btn btn--small btn--quiet', textContent: 'Undo', onclick: () => change(l.id, 'planned') }));
      }
      tr.append(
        el('td', { className: 'day', textContent: l.date === today ? `${dayName(l.date)}, today` : dayName(l.date) }),
        el('td', { className: 'num', textContent: l.time }),
        el('th', { scope: 'row', textContent: studentName(l.studentId) }),
        el('td', { className: 'num', textContent: money(l.rate) }),
        el('td', {}, el('span', { className: `tag tag--${l.status}`, textContent: statusText })),
        actions,
      );
      return tr;
    }));
    $('[data-week-empty]').hidden = week.length > 0;

    const owed = bal.reduce((a, b) => a + Math.max(0, b.owes), 0);
    $('[data-owed-total]').textContent = money(owed);
    $('[data-owes-rows]').replaceChildren(...[...bal].sort((a, b) => b.owes - a.owes).map((b) => {
      const state = b.owes > 0 ? 'owes' : b.owes < 0 ? 'credit' : 'square';
      const label = { owes: `Owes ${money(b.owes)}`, credit: `${money(b.owes)} in credit`, square: 'Paid up' }[state];
      return el('li', { className: 'ledger__row' },
        el('span', { className: 'ledger__who' }, el('strong', { textContent: b.student.name }), el('span', { textContent: b.student.subject })),
        state === 'owes'
          ? el('span', { className: 'owes num' }, el('span', { textContent: 'Owes ' }), el('strong', { textContent: money(b.owes) }))
          : el('span', { className: `tag tag--${state} num`, textContent: label }),
        b.owes > 0 ? el('button', { type: 'button', className: 'btn btn--small btn--quiet', textContent: 'Record', onclick: () => preparePay(b.student.id, b.owes) }) : el('span'));
    }));

    const opts = () => data.students.map((s) => el('option', { value: s.id, textContent: s.name }));
    $$('[data-student-options]').forEach((sel) => { const v = sel.value; sel.replaceChildren(...opts()); if (v) sel.value = v; });
    const daySel = $('[data-day-options]'); const dv = daySel.value;
    daySel.replaceChildren(...Array.from({ length: 7 }, (_, i) => { const iso = M.iso(new Date(+mon + i * 86400000)); return el('option', { value: iso, textContent: dayName(iso) }); }));
    daySel.value = dv || today;

    $('[data-student-count]').textContent = `${data.students.length} students`;
    $('[data-student-rows]').replaceChildren(...bal.map((b) => el('tr', {},
      el('th', { scope: 'row', textContent: b.student.name }),
      el('td', { textContent: b.student.subject }),
      el('td', { className: 'num', textContent: money(b.student.rate) }),
      el('td', { className: 'num', textContent: money(b.earned) }),
      el('td', { className: 'num', textContent: money(b.paid) }),
      el('td', { className: 'num' }, el('span', { className: `tag tag--${b.owes > 0 ? 'owes' : b.owes < 0 ? 'credit' : 'square'}`, textContent: b.owes > 0 ? `Owes ${money(b.owes)}` : b.owes < 0 ? `${money(b.owes)} credit` : 'Paid up' })))));

    const latest = data.payments.slice(0, 2);
    $('[data-latest-receipt]').replaceChildren(...latest.map((p) => receiptNode(p, p.id === freshReceipt)));
    $('[data-receipts]').replaceChildren(...data.payments.map((p) => receiptNode(p, false)));
    $('[data-receipts-empty]').hidden = data.payments.length > 0;
    $('[data-storage-note]').hidden = canSave;
    freshReceipt = null;
  }

  function change(id, status) {
    const before = data.lessons.find((l) => l.id === id)?.status;
    data = M.setStatus(data, id, status); save();
    const undo = $('[data-undo]');
    if (status === 'cancelled') {
      lastUndo = () => { data = M.setStatus(data, id, before); save(); render(); undo.replaceChildren(); };
      undo.replaceChildren('Lesson cancelled. ', el('button', { type: 'button', className: 'linkish', textContent: 'Undo', onclick: () => lastUndo() }));
    } else undo.replaceChildren();
    render();
  }

  function preparePay(studentId, amount) {
    const f = $('[data-pay]');
    f.studentId.value = studentId; f.amount.value = amount;
    f.amount.focus();
  }

  const formError = (form, msg, field) => {
    const help = $('.form-help', form); help.textContent = msg;
    $$('[aria-invalid]', form).forEach((i) => i.removeAttribute('aria-invalid'));
    if (field) { field.setAttribute('aria-invalid', 'true'); field.focus(); }
  };

  $('[data-pay]').addEventListener('submit', (e) => {
    e.preventDefault(); const f = e.currentTarget;
    try {
      const r = M.recordPayment(data, { studentId: f.studentId.value, amount: f.amount.value, date: todayIso() });
      data = r.data; freshReceipt = r.receipt.id; save();
      formError(f, `Receipt No. ${String(r.receipt.no).padStart(4, '0')} written for ${studentName(r.receipt.studentId)}.`);
      f.amount.value = ''; render();
    } catch (err) { formError(f, err.message, f.amount); }
  });

  $('[data-add-lesson]').addEventListener('submit', (e) => {
    e.preventDefault(); const f = e.currentTarget;
    try { data = M.addLesson(data, { studentId: f.studentId.value, date: f.date.value, time: f.time.value }); save(); formError(f, 'Lesson added.'); render(); }
    catch (err) { formError(f, err.message, f.time); }
  });

  $('[data-add-student]').addEventListener('submit', (e) => {
    e.preventDefault(); const f = e.currentTarget;
    try { data = M.addStudent(data, { name: f.name.value, subject: f.subject.value, rate: f.rate.value }); save(); formError(f, `${f.name.value.trim()} added.`); f.reset(); render(); }
    catch (err) { formError(f, err.message, f.name.value.trim() ? f.rate : f.name); }
  });

  $('[data-reset]').addEventListener('click', () => {
    if (!confirm('Put the demo data back to how it started? Your changes in this browser are removed.')) return;
    data = M.seed(); save(); render();
  });

  // Tabs live in the URL hash
  const show = () => {
    const tab = ['week', 'students', 'receipts'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'week';
    $$('[data-view]').forEach((v) => { v.hidden = v.dataset.view !== tab; });
    $$('[data-tab]').forEach((a) => { if (a.dataset.tab === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  };
  $$('[data-tab]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); history.replaceState(null, '', a.getAttribute('href')); show(); window.scrollTo(0, 0); }));
  window.addEventListener('hashchange', show);

  render(); show();
}
