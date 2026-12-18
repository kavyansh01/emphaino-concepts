import assert from 'node:assert/strict';
import { scopeOffice, formatMoney, formatArea, LIMITS } from './scope.js';

// a 40-person hybrid team, three days a week
const mid = scopeOffice({ people: 40, days: 3, style: 'balanced', finish: 'considered' });
assert.equal(mid.desks, 32);
assert.equal(mid.rooms, 3);
assert.equal(mid.booths, 3);
assert.equal(mid.area % 50, 0);
assert.ok(mid.area > 4500 && mid.area < 6500, `area ${mid.area}`);
assert.ok(mid.budget[0] < mid.budget[1]);
assert.equal(mid.weeks[1] - mid.weeks[0], 3);

// five days in the office means a desk each; more days never means fewer desks
assert.equal(scopeOffice({ people: 40, days: 5 }).desks, 40);
for (let d = 1; d < 5; d++) assert.ok(scopeOffice({ people: 60, days: d }).desks <= scopeOffice({ people: 60, days: d + 1 }).desks);

// a richer finish costs more and takes longer for the same space
const e = scopeOffice({ people: 80, days: 3, finish: 'essential' });
const s = scopeOffice({ people: 80, days: 3, finish: 'signature' });
assert.equal(e.area, s.area);
assert.ok(s.budget[0] > e.budget[1]);
assert.ok(s.weeks[0] > e.weeks[0]);

// collaborative teams get more meeting rooms than focused ones
assert.ok(scopeOffice({ people: 120, days: 3, style: 'collaborative' }).rooms > scopeOffice({ people: 120, days: 3, style: 'focus' }).rooms);

// bad input is clamped, never NaN
for (const bad of [{ people: -4, days: 0 }, { people: 'x', days: 'y' }, { people: 9999, days: 9 }, {}]) {
  const r = scopeOffice(bad);
  assert.ok(r.people >= LIMITS.minPeople && r.people <= LIMITS.maxPeople);
  assert.ok(Number.isFinite(r.area) && Number.isFinite(r.budget[0]) && r.desks >= 1 && r.rooms >= 1);
}
assert.equal(scopeOffice({ people: 40, days: 3, style: 'nope', finish: 'nope' }).rooms, 3);

assert.equal(formatMoney(685000), '$685k');
assert.equal(formatMoney(1250000), '$1.25M');
assert.equal(formatMoney(2000000), '$2M');
assert.equal(formatArea(5400), '5,400 sq ft');
console.log('scope: all checks passed', mid);
