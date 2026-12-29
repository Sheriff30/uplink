import 'server-only';

import type { Metadata } from 'next';

import { LANGS, type Lang, to } from '@/lib/lang';

type Page = { lang: Lang; path: string; title: string; description?: string; isPrivate?: boolean };

/** What search engines and link previews read about a page. `path` is without a language. */
export const metadataOf = ({ lang, path, title, description, isPrivate }: Page): Metadata => ({
  title,
  description,
  alternates: {
    canonical: to(lang, path),
    languages: { ...Object.fromEntries(LANGS.map((each) => [each, to(each, path)])), 'x-default': path },
  },
  openGraph: { type: 'website', title, description, url: to(lang, path), locale: lang === 'ar' ? 'ar_AR' : 'en_US' },
  twitter: { card: 'summary_large_image', title, description },
  ...(isPrivate ? { robots: { index: false } } : {}),
});
