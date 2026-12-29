/** One beat, as a share of the time until the next: up to 1, down to -0.35, and flat in between. */
export const voltage = (phase: number) => {
  const bump = (at: number, wide: number, high: number) => high * Math.exp(-(((phase - at) / wide) ** 2));
  return (
    bump(0.2, 0.028, 0.14) +
    bump(0.292, 0.008, -0.16) +
    bump(0.32, 0.011, 1) +
    bump(0.35, 0.011, -0.35) +
    bump(0.52, 0.042, 0.24)
  );
};
/** Seconds from one beat to the next. */
export const BEAT = 1.25;

export type Cut = { from: number; to: number | null };
const isCut = (cuts: Cut[], at: number) => cuts.some(({ from, to }) => at >= from && (to === null || at < to));
/** How high the pen is at a moment, in seconds. A beat that has begun when the plug is pulled is not finished. */
export const penAt = (at: number, cuts: Cut[]) =>
  isCut(cuts, at) || isCut(cuts, Math.floor(at / BEAT) * BEAT) ? 0 : voltage((((at / BEAT) % 1) + 1) % 1);

const STEPS = [
  { key: 'missed', after: 0.9 },
  { key: 'second', after: 1.7 },
  { key: 'called', after: 2.8 },
  { key: 'answered', after: 5.2 },
] as const;
/** What has happened since the plug was pulled, the first thing first. */
export const stepsSince = (seconds: number) => STEPS.filter(({ after }) => seconds >= after);

/** A number between 0 and 1 that is always the same for the same text. */
export const chanceOf = (text: string) => {
  let hash = 2166136261;
  for (const letter of text) hash = Math.imul(hash ^ (letter.codePointAt(0) ?? 0), 16777619);
  hash = Math.imul(hash ^ (hash >>> 15), 2246822507);
  return ((hash ^ (hash >>> 13)) >>> 0) / 4294967296;
};
/** How long a made-up address takes to answer, in milliseconds, at one of its beats. */
export const answerOf = (url: string, beat: number) => {
  const base = 40 + chanceOf(url) * 220;
  const slow = chanceOf(`${url}${beat}!`) > 0.95 ? 2.4 : 1;
  return Math.round(base * slow * (0.85 + chanceOf(`${url}${beat}`) * 0.3));
};
