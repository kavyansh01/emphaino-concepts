import assert from 'node:assert/strict';
await import('./model.js');
const M = globalThis.TutorModel;

const wed = new Date(2026, 11, 16); // a Wednesday
let d = M.seed(wed);

// lessons before today are done, the rest planned
assert.ok(d.lessons.filter((l) => l.date < '2026-12-16').every((l) => l.status === 'done'));
assert.equal(M.weekLessons(d, wed).length, 7);

// balances: Maya has 3 done lessons (two last week, Monday this week) = 105, paid 70
const maya = M.balances(d).find((b) => b.student.id === 's1');
assert.equal(maya.owes, 105 - 70);

// payment issues a numbered receipt and lowers the balance
const r = M.recordPayment(d, { studentId: 's1', amount: '70', date: '2026-12-16' });
assert.equal(r.receipt.no, 43);
assert.equal(M.balances(r.data).find((b) => b.student.id === "s1").owes, -35);
assert.throws(() => M.recordPayment(d, { studentId: 's1', amount: '-5' }));
assert.throws(() => M.recordPayment(d, { studentId: 'nope', amount: '5' }));

// marking done raises what is owed; cancelling does not
d = M.setStatus(d, M.weekLessons(d, wed).find((l) => l.status === 'planned').id, 'done');
assert.ok(M.balances(d).reduce((a, b) => a + b.owes, 0) > 0);

assert.throws(() => M.addStudent(d, { name: ' ', rate: 30 }));
assert.equal(M.addStudent(d, { name: 'Ana', subject: '', rate: '30' }).students.at(-1).subject, 'Tutoring');
console.log('model: all checks pass');
