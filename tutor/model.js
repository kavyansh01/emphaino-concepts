// Tutor desk data model: pure functions, no DOM, so it can be tested in Node.
(() => {
  const DAY = 86400000;
  const iso = (d) => d.toISOString().slice(0, 10);
  const mondayOf = (d) => { const x = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const wd = (x.getUTCDay() + 6) % 7; return new Date(x - wd * DAY); };
  const uid = () => Math.random().toString(36).slice(2, 10);

  function seed(today = new Date()) {
    const mon = mondayOf(today);
    const day = (offset) => iso(new Date(+mon + offset * DAY));
    const todayIso = iso(new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())));
    const students = [
      { id: 's1', name: 'Maya Patel', subject: 'GCSE Maths', rate: 35 },
      { id: 's2', name: 'Leo Okafor', subject: 'A-level Physics', rate: 40 },
      { id: 's3', name: 'Sofia Marin', subject: 'Year 6 English', rate: 30 },
      { id: 's4', name: 'Arjun Mehta', subject: 'GCSE Chemistry', rate: 35 },
    ];
    const plan = [
      ['s1', -7, '16:00'], ['s2', -6, '17:30'], ['s3', -5, '16:30'], ['s4', -3, '16:30'], ['s1', -2, '10:00'],
      ['s1', 0, '16:00'], ['s2', 0, '17:30'], ['s3', 1, '16:30'], ['s1', 2, '16:00'],
      ['s2', 3, '18:00'], ['s4', 4, '16:30'], ['s3', 5, '10:00'],
    ];
    const lessons = plan.map(([studentId, off, time], i) => {
      const date = day(off);
      const rate = students.find((s) => s.id === studentId).rate;
      return { id: `l${i + 1}`, studentId, date, time, rate, status: date < todayIso ? 'done' : 'planned' };
    });
    const payments = [
      { id: 'p2', no: 42, studentId: 's2', amount: 40, date: day(-5) },
      { id: 'p1', no: 41, studentId: 's1', amount: 70, date: day(-6) },
    ];
    return { students, lessons, payments, nextNo: 43 };
  }

  function balances(data) {
    return data.students.map((s) => {
      const earned = data.lessons.filter((l) => l.studentId === s.id && l.status === 'done').reduce((a, l) => a + l.rate, 0);
      const paid = data.payments.filter((p) => p.studentId === s.id).reduce((a, p) => a + p.amount, 0);
      return { student: s, earned, paid, owes: earned - paid };
    });
  }

  function weekLessons(data, today = new Date()) {
    const mon = mondayOf(today);
    const start = iso(mon), end = iso(new Date(+mon + 7 * DAY));
    return data.lessons.filter((l) => l.date >= start && l.date < end).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  }

  function setStatus(data, lessonId, status) {
    return { ...data, lessons: data.lessons.map((l) => (l.id === lessonId ? { ...l, status } : l)) };
  }

  function addLesson(data, { studentId, date, time }) {
    const s = data.students.find((x) => x.id === studentId);
    if (!s || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) throw new Error('Choose a student, a day and a time.');
    return { ...data, lessons: [...data.lessons, { id: `l${uid()}`, studentId, date, time, rate: s.rate, status: 'planned' }] };
  }

  function recordPayment(data, { studentId, amount, date }) {
    const n = Number(amount);
    if (!data.students.some((x) => x.id === studentId)) throw new Error('Choose who paid.');
    if (!Number.isFinite(n) || n <= 0 || n > 10000) throw new Error('Enter an amount between £1 and £10,000.');
    const p = { id: `p${uid()}`, no: data.nextNo, studentId, amount: Math.round(n * 100) / 100, date };
    return { data: { ...data, payments: [p, ...data.payments], nextNo: data.nextNo + 1 }, receipt: p };
  }

  function addStudent(data, { name, subject, rate }) {
    const r = Number(rate);
    if (!String(name || '').trim()) throw new Error('Add the student’s name.');
    if (!Number.isFinite(r) || r <= 0 || r > 500) throw new Error('Enter an hourly rate between £1 and £500.');
    return { ...data, students: [...data.students, { id: `s${uid()}`, name: name.trim(), subject: String(subject || '').trim() || 'Tutoring', rate: r }] };
  }

  globalThis.TutorModel = { seed, balances, weekLessons, setStatus, addLesson, recordPayment, addStudent, mondayOf, iso };
})();
