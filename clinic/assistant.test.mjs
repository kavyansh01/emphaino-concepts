import assert from 'node:assert/strict';
await import('./assistant.js');
const { reply } = globalThis.FerngateAssistant;

// urgent words always go to a person, even mid-booking
assert.ok(reply('my tooth is in pain').urgent);
assert.ok(reply('bad swelling', { step: 'name', enquiry: {} }).urgent);

for (const w of ['toothache', 'sore gums, can I book a clean', 'it bleeds when I brush', 'my face swells', 'hurting since monday', 'a loose tooth', 'lost a filling', 'my crown came off', 'throbbing jaw']) assert.ok(reply(w).urgent, w);
assert.ok(!reply('Book an appointment').urgent);
assert.ok(!reply('Hygienist clean', { step: 'reason', enquiry: {} }).urgent);

// admin answers
assert.match(reply('what are your opening hours?').messages[0], /Monday to Friday/);
assert.match(reply('is there parking').messages[0], /parking/);

// full booking flow ends in a card
let r = reply('I want to book a check-up');
assert.equal(r.state.step, 'reason');
r = reply('Check-up', r.state);
r = reply('Weekday morning', r.state);
r = reply('Asha Rao', r.state);
assert.match(r.messages[0], /Asha/);
const short = reply('123', r.state);
assert.equal(short.state.step, 'phone');
r = reply('07700 900123', r.state);
assert.deepEqual(r.card, { reason: 'Check-up', when: 'Weekday morning', name: 'Asha Rao', phone: '07700 900123' });

// unknown falls back to reception
assert.match(reply('do you sell toothbrushes in blue').messages[0], /reception/);
console.log('assistant: all checks pass');
