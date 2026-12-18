// Office scoping model: team size, office days, work style and finish level in;
// desks, rooms, floor area, an indicative budget and a timeline out.
// Example rules of thumb, not a quote; the page says so next to every figure.

export const STYLES = {
  focus: { label: 'Mostly focused work', peoplePerRoom: 16, peoplePerBooth: 8 },
  balanced: { label: 'A mix of both', peoplePerRoom: 12, peoplePerBooth: 12 },
  collaborative: { label: 'Mostly together', peoplePerRoom: 9, peoplePerBooth: 16 },
};

// Example Chicago fit-out rates in US dollars per square foot, design and build included.
export const FINISHES = {
  essential: { label: 'Essential', rate: [90, 120], extraWeeks: 0 },
  considered: { label: 'Considered', rate: [125, 165], extraWeeks: 1 },
  signature: { label: 'Signature', rate: [170, 230], extraWeeks: 3 },
};

export const LIMITS = { minPeople: 5, maxPeople: 300, minDays: 1, maxDays: 5 };

const SQFT = { desk: 70, room: 220, booth: 30, supportPerPerson: 15, supportBase: 400 };
const CIRCULATION = 1.35;
const DESIGN_WEEKS = 8; // weeks 1 to 8 on the page: survey, test fits, design and pricing

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const roundTo = (n, step) => Math.round(n / step) * step;

export function scopeOffice({ people, days, style = 'balanced', finish = 'considered' }) {
  const p = clamp(Math.round(Number(people) || LIMITS.minPeople), LIMITS.minPeople, LIMITS.maxPeople);
  const d = clamp(Math.round(Number(days) || LIMITS.maxDays), LIMITS.minDays, LIMITS.maxDays);
  const s = STYLES[style] ?? STYLES.balanced;
  const f = FINISHES[finish] ?? FINISHES.considered;

  // Hybrid teams share desks, but the busiest day runs about a fifth above the average.
  const share = d === LIMITS.maxDays ? 1 : Math.min(1, d / LIMITS.maxDays + 0.2);
  const desks = Math.max(1, Math.ceil(p * share));
  const rooms = Math.max(1, Math.round(desks / s.peoplePerRoom));
  const booths = Math.max(1, Math.round(desks / s.peoplePerBooth));

  const net = desks * SQFT.desk + rooms * SQFT.room + booths * SQFT.booth + p * SQFT.supportPerPerson + SQFT.supportBase;
  const area = roundTo(net * CIRCULATION, 50);

  const budget = f.rate.map((rate) => roundTo(area * rate, 5000));
  const buildWeeks = area < 5000 ? 8 : area < 15000 ? 12 : 16;
  const weeks = DESIGN_WEEKS + buildWeeks + f.extraWeeks;

  return { people: p, days: d, style, finish, desks, rooms, booths, area, budget, weeks: [weeks, weeks + 3] };
}

export function formatMoney(n) {
  return n >= 1e6 ? `$${(n / 1e6).toFixed(2).replace(/\.?0+$/, '')}M` : `$${Math.round(n / 1000)}k`;
}

export function formatArea(n) {
  return `${n.toLocaleString('en-US')} sq ft`;
}
