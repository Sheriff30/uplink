'use client';

import { createContext, type ReactNode, use, useMemo } from 'react';

import { type Formats, formatsOf } from './formats';
import { DEFAULT_LANG, type Lang } from './lang';
import { type Translate, translator, type Words } from './words';

type Language = { lang: Lang; t: Translate; formats: Formats };

const LanguageContext = createContext<Language>({
  lang: DEFAULT_LANG,
  t: (key) => key,
  formats: formatsOf(DEFAULT_LANG),
});

/** The page's language, for the parts of it that run in the browser. */
export function WordsProvider({ lang, words, children }: { lang: Lang; words: Words; children: ReactNode }) {
  const language = useMemo(() => ({ lang, t: translator(words, lang), formats: formatsOf(lang) }), [lang, words]);
  return <LanguageContext value={language}>{children}</LanguageContext>;
}

export const useLanguage = () => use(LanguageContext);
