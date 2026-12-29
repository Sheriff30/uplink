import type { ReactNode } from 'react';
import Link from 'next/link';

import { cn } from '@/lib/cn';
import { type Lang, to } from '@/lib/lang';
import { getArticles } from '@/server/uplink';
import { languageOf } from '@/server/words';

import { DocsSearch } from './docs-search';

/** The docs' own shelf: search, and every page there is. */
export async function DocsFrame({ lang, current, children }: { lang: Lang; current?: string; children: ReactNode }) {
  const { t } = await languageOf(Promise.resolve({ lang }));
  const articles = await getArticles(lang);
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-x-14 gap-y-8 px-4 pt-8 pb-24 sm:px-6 lg:grid-cols-[17rem_minmax(0,1fr)]">
      <div className="lg:sticky lg:top-6 lg:self-start">
        <DocsSearch articles={articles} />
        <nav
          aria-label={t('docs.contents')}
          className={cn('mt-6 flex flex-col gap-5', current ? 'max-lg:hidden' : 'max-lg:hidden lg:flex')}
        >
          {['start', 'watch', 'connect'].map((part) => (
            <div key={part}>
              <h2 className="mb-1 font-bold">{t(`group.${part}`)}</h2>
              <ul>
                {articles
                  .filter((article) => article.part === part)
                  .map(({ slug, title }) => (
                    <li key={slug}>
                      <Link
                        href={to(lang, `/docs/${slug}`)}
                        aria-current={slug === current ? 'page' : undefined}
                        className={cn(
                          '-ms-3 block rounded-md border-s-4 px-3 py-1.5 text-lg focus-ring',
                          slug === current ? 'border-accent font-semibold' : 'border-transparent hover:bg-hover',
                        )}
                      >
                        {title}
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
