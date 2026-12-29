export const DAY = 86_400_000;
type Span = { from: number; to: number };
/** How long two stretches of time have in common. */
const shared = (a: Span, b: Span) => Math.max(0, Math.min(a.to, b.to) - Math.max(a.from, b.from));
/** The share of a stretch of time that wasn't spent down. */
export const upShare = (downs: Span[], during: Span) =>
  1 - downs.reduce((sum, down) => sum + shared(down, during), 0) / Math.max(1, during.to - during.from);

/** Minutes of trouble on each of the last days, the oldest first. */
export const daysOf = (downs: Span[], now: number, count = 90) => {
  const today = Math.floor(now / DAY) * DAY;
  return Array.from({ length: count }, (_, index) => {
    const from = today - (count - 1 - index) * DAY;
    return {
      day: new Date(from).toISOString().slice(0, 10),
      minutes: Math.round(downs.reduce((sum, down) => sum + shared(down, { from, to: from + DAY }), 0) / 60_000),
    };
  });
};

export const PLANS = [
  { slug: 'solo', most: 5, month: 0, every: 'five', perks: ['email', 'certs'] },
  { slug: 'crew', most: 50, month: 1200, every: 'one', perks: ['email', 'certs', 'calls', 'jobs', 'page', 'api'] },
  {
    slug: 'fleet',
    most: 500,
    month: 4900,
    every: 'quarter',
    perks: ['email', 'certs', 'calls', 'jobs', 'page', 'api', 'cities', 'year', 'person'],
  },
] as const;
/** The smallest plan that holds this many. */
export const planFor = (monitors: number) => PLANS.find(({ most }) => monitors <= most) ?? PLANS[2];
/** A year is ten months. */
export const priceOf = (month: number, isYearly: boolean) => (isYearly ? Math.round((month * 10) / 12) : month);
