export const LANGS = ['en', 'ar'] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = 'en';
export const LANG_COOKIE = 'lang';

export const isLang = (value: string | undefined): value is Lang => LANGS.includes(value as Lang);
export const dirOf = (lang: Lang) => (lang === 'ar' ? 'rtl' : 'ltr');
export const otherLang = (lang: Lang): Lang => (lang === 'ar' ? 'en' : 'ar');

/** A page of this site in a language: `/books` is `/ar/books`. */
export const to = (lang: Lang, path: string) => `/${lang}${path === '/' ? '' : path}`;

/** The language a browser asks for first, of the ones there are: `ar-EG` counts as Arabic. */
export const preferredLang = (header: string | null): Lang =>
  (header ?? '')
    .split(',')
    .map((entry, order) => {
      const [tag = '', quality] = entry.trim().split(/;\s*q=/);
      return { lang: tag.toLowerCase().split('-')[0], quality: Number(quality ?? 1) || 0, order };
    })
    .filter(({ quality }) => quality > 0)
    .sort((a, b) => b.quality - a.quality || a.order - b.order)
    .map(({ lang }) => lang)
    .find(isLang) ?? DEFAULT_LANG;

/** A page of this site, never another one: `//evil.example` and `https://…` go to `fallback` instead. */
export const safeNext = (next: unknown, fallback: string) =>
  typeof next === 'string' && /^\/(?![/\\])/.test(next) ? next : fallback;
