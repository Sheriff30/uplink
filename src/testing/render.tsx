import type { ReactNode } from 'react';
import { render } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import type { Lang } from '@/lib/lang';
import { WordsProvider } from '@/lib/words-context';
import { Toaster } from '@/ui';
import ar from '@/words/ar.json';
import en from '@/words/en.json';

/** What every page has around it: the words of a language, and a place for messages. */
export const renderWith = (children: ReactNode, lang: Lang = 'en') => ({
  person: userEvent.setup(),
  ...render(
    <WordsProvider lang={lang} words={lang === 'ar' ? ar : en}>
      <Toaster>{children}</Toaster>
    </WordsProvider>,
  ),
});
