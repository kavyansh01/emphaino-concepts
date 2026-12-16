// Scripted clinic assistant: admin questions only, never clinical advice.
// shortcut: keyword matching over a small knowledge base, swap reply() for a real LLM call on a client build.

const CLINIC = {
  name: 'Ferngate Dental',
  phone: '0117 496 0371',
  hours: 'Monday to Friday 8:00 to 18:00, Saturday 9:00 to 13:00. Closed Sunday.',
  address: '3 Ferngate Road, a minute from the bus stop, with four parking spaces behind the building',
};

const URGENT = /\b(pain\w*|hurt\w*|ache\w*|\w*ache|sore\w*|swell\w*|swollen|bleed\w*|blood|broken|broke|crack\w*|chip(ped)?|knocked|loose|lost (a |my )?(filling|crown|tooth)|(filling|crown) (fell|came) (out|off)|abscess|fever|infect\w*|emergency|urgent|throbb\w*|can'?t (sleep|eat|open))\b/i;

const TOPICS = [
  { id: 'hours', test: /\b(open|opening|hours?|close|closing|saturday|sunday|weekend|when are you)\b/i,
    say: () => `We're open ${CLINIC.hours}` },
  { id: 'where', test: /\b(where|address|find you|parking|park|bus|directions?|located)\b/i,
    say: () => `We're at ${CLINIC.address}.` },
  { id: 'cost', test: /\b(cost|price|prices|how much|fee|fees|pay|nhs|private|insurance)\b/i,
    say: () => 'A check-up is £45 and a hygienist visit £60 (sample prices on this concept site). Reception can give you a quote for anything else.' },
  { id: 'new', test: /\b(new patient|register|first (visit|appointment)|join|sign up|bring)\b/i,
    say: () => 'New patients are welcome. Bring a list of any medicines you take and arrive ten minutes early to fill in a short form.' },
  { id: 'change', test: /\b(cancel|reschedule|move|change) (my |an |the )?(appointment|booking|visit)\b|\b(cancel|reschedule)\b/i,
    say: () => `To move or cancel, tell me your name and I'll pass it to reception, or call ${CLINIC.phone}. Please give 24 hours' notice.` },
  { id: 'book', test: /\b(book|booking|appointment|check-?up|clean|cleaning|hygienist|see (a|the) dentist|whitening|visit)\b/i,
    say: () => null },
];

const REASONS = ['Check-up', 'Hygienist clean', 'Whitening consultation', 'Something else'];
const WHEN = ['Weekday morning', 'Weekday afternoon', 'Saturday morning', 'Whenever is soonest'];

/**
 * Pure reply function so it can be tested: (text, state) -> { messages, state, card }
 * state.step: 'idle' | 'reason' | 'when' | 'name' | 'phone' | 'done'
 */
function reply(text, state = { step: 'idle', enquiry: {} }) {
  const t = String(text || '').trim();
  const s = { step: state.step, enquiry: { ...state.enquiry } };

  if (URGENT.test(t)) {
    return { state: { step: 'idle', enquiry: {} }, urgent: true, messages: [
      `That sounds like it needs a person, not me. Please call us now on ${CLINIC.phone}. Out of hours, call NHS 111, or 999 if you have swelling that affects your breathing or bleeding that won't stop.`,
    ] };
  }

  if (s.step === 'reason') {
    s.enquiry.reason = t; s.step = 'when';
    return { state: s, chips: WHEN, messages: ['When suits you best?'] };
  }
  if (s.step === 'when') {
    s.enquiry.when = t; s.step = 'name';
    return { state: s, messages: ['And your name?'] };
  }
  if (s.step === 'name') {
    if (t.length < 2) return { state: s, messages: ['Could you tell me the name the appointment should be under?'] };
    s.enquiry.name = t; s.step = 'phone';
    return { state: s, messages: [`Thanks, ${t.split(/\s+/)[0]}. What number can reception call you on?`] };
  }
  if (s.step === 'phone') {
    const digits = t.replace(/[^\d+]/g, '');
    if (digits.replace(/\D/g, '').length < 10) return { state: s, messages: ['That number looks short. Could you type the whole number, with the area code?'] };
    s.enquiry.phone = t; s.step = 'done';
    return { state: s, card: { ...s.enquiry }, messages: ['Done. Here is what reception will see first thing:'] };
  }

  const topic = TOPICS.find((x) => x.test.test(t));
  if (topic && topic.id !== 'book') return { state: s, messages: [topic.say()], chips: ['Book an appointment'] };
  if (topic && topic.id === 'book' || /^book an appointment$/i.test(t)) {
    s.step = 'reason';
    return { state: s, chips: REASONS, messages: ['Happy to help with that. What is the appointment for?'] };
  }
  return { state: s, chips: ['Opening hours', 'Book an appointment', 'Where are you?'], messages: [
    `I can't answer that one, but reception can: call ${CLINIC.phone}. I can help with hours, prices, directions and booking.`,
  ] };
}

globalThis.FerngateAssistant = { reply, CLINIC, REASONS, WHEN };
