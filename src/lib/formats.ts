import type { Lang } from './lang';

const DATES = {
  day: { day: 'numeric', month: 'short' },
  date: { dateStyle: 'long' },
  weekday: { weekday: 'long', day: 'numeric', month: 'long' },
  time: { timeStyle: 'short' },
  moment: { dateStyle: 'medium', timeStyle: 'short' },
} satisfies Record<string, Intl.DateTimeFormatOptions>;

/** A day without a time is that day everywhere. */
const toDate = (value: string | Date) =>
  typeof value === 'string' ? new Date(value.length === 10 ? `${value}T12:00` : value) : value;

/**
 * Numbers, money and dates as a language writes them. Digits are Latin in both: codes, prices and tables mix them.
 * The time zone is given, so that the server and the browser write the same thing.
 */
export const formatsOf = (lang: Lang, timeZone = 'UTC') => {
  const locale = lang === 'ar' ? 'ar-u-nu-latn' : 'en';
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const whole = new Intl.NumberFormat('en', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 });
  const cents = new Intl.NumberFormat('en', { style: 'currency', currency: 'USD' });
  const percent = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 0 });
  const ago = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  return {
    number: (value: number) => number.format(value),
    percent: (share: number) => percent.format(share),
    /** From cents. Kept together, sign first, in a line that reads from the right. */
    money: (value: number) => `\u2066${(value % 100 ? cents : whole).format(value / 100)}\u2069`,
    date: (value: string | Date, style: keyof typeof DATES = 'date') =>
      new Intl.DateTimeFormat(locale, { ...DATES[style], timeZone }).format(toDate(value)),
    /** "3 days ago". */
    ago: (value: string, now: number) => {
      const minutes = (Date.parse(value) - now) / 60_000;
      if (Math.abs(minutes) < 60) return ago.format(Math.round(minutes), 'minute');
      if (Math.abs(minutes) < 60 * 24) return ago.format(Math.round(minutes / 60), 'hour');
      return ago.format(Math.round(minutes / 60 / 24), 'day');
    },
  };
};
export type Formats = ReturnType<typeof formatsOf>;
