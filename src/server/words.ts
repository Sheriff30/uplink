import 'server-only';

import { notFound } from 'next/navigation';
import { cache } from 'react';

import { formatsOf } from '@/lib/formats';
import { isLang, type Lang } from '@/lib/lang';
import { translator, type Words } from '@/lib/words';

const FILES: Record<Lang, () => Promise<{ default: Words }>> = {
  en: () => import('@/words/en.json'),
  ar: () => import('@/words/ar.json'),
};

export const wordsOf = cache(async (lang: Lang) => (await FILES[lang]()).default);

/** The language in a page's address, with everything needed to write in it. */
export const languageOf = async (params: Promise<{ lang: string }>) => {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return { lang, t: translator(await wordsOf(lang), lang), formats: formatsOf(lang) };
};
