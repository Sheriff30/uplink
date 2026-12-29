'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';

import { type Article, search } from '@/lib/docs';
import { to } from '@/lib/lang';
import { useLanguage } from '@/lib/words-context';

/** Finds a page as it is typed. The whole of the docs is already here, so nothing is asked of the server. */
export function DocsSearch({ articles }: { articles: Article[] }) {
  const { t, lang } = useLanguage();
  const [query, setQuery] = useState('');
  const box = useRef<HTMLInputElement>(null);
  const found = useMemo(() => search(articles, query), [articles, query]);
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      const isTyping =
        event.target instanceof HTMLElement && event.target.closest('input, textarea, select, [contenteditable]');
      if (event.key !== '/' || isTyping) return;
      event.preventDefault();
      box.current?.focus();
    };
    addEventListener('keydown', handleKey);
    return () => removeEventListener('keydown', handleKey);
  }, []);
  const isAsking = query.trim() !== '';
  return (
    <div className="relative">
      <label className="relative block">
        <span className="sr-only">{t('docs.search')}</span>
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute start-3.5 top-1/2 size-5 -translate-y-1/2 text-fg-muted"
        />
        <input
          ref={box}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => event.key === 'Escape' && setQuery('')}
          placeholder={t('docs.search')}
          autoComplete="off"
          className="h-13 w-full rounded-md border-2 border-fg bg-surface ps-11 pe-12 text-lg focus-ring placeholder:text-fg-muted"
        />
        {!isAsking && (
          <kbd
            aria-hidden="true"
            className="absolute end-3 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-sm border border-border-strong font-mono text-sm"
          >
            /
          </kbd>
        )}
      </label>
      <p aria-live="polite" className="sr-only">
        {isAsking && t('docs.found', { count: found.length })}
      </p>
      {isAsking && (
        <div className="bg-raised absolute inset-x-0 top-full z-20 mt-2 max-h-96 animate-in overflow-y-auto rounded-md border-2 border-fg shadow-lg fade-in">
          {found.length === 0 && <p className="p-4 text-lg">{t('docs.none', { query: query.trim() })}</p>}
          <ul>
            {found.map(({ article, around: [before, word, after] }) => (
              <li key={article.slug} className="border-b border-border last:border-0">
                <Link
                  href={to(lang, `/docs/${article.slug}`)}
                  onClick={() => setQuery('')}
                  className="focus-ring-inset block px-4 py-3 hover:bg-hover"
                >
                  <span className="block text-lg font-bold">{article.title}</span>
                  <span className="line-clamp-2 text-fg-muted">
                    {before}
                    <mark className="bg-[#ffd9a0] text-[#17163a]">{word}</mark>
                    {after}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
