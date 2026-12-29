import type { Metadata } from 'next';
import Link from 'next/link';

import { DocsFrame } from '@/components/docs-frame';
import { blocksOf } from '@/lib/docs';
import { to } from '@/lib/lang';
import { metadataOf } from '@/server/metadata';
import { getArticles } from '@/server/uplink';
import { languageOf } from '@/server/words';

type Props = { params: Promise<{ lang: string }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { lang, t } = await languageOf(params);
  return metadataOf({ lang, path: '/docs', title: t('docs.title'), description: t('docs.text') });
};

export default async function DocsPage({ params }: Props) {
  const { lang, t } = await languageOf(params);
  const articles = await getArticles(lang);
  return (
    <DocsFrame lang={lang}>
      <h1 className="font-display text-4xl font-extrabold sm:text-5xl">{t('docs.title')}</h1>
      <p className="mt-3 mb-8 text-xl">{t('docs.text')}</p>
      <ul className="grid gap-4 sm:grid-cols-2">
        {articles.map((article) => (
          <li key={article.slug}>
            <Link
              href={to(lang, `/docs/${article.slug}`)}
              className="group block h-full rounded-lg bg-surface p-5 focus-ring"
            >
              <span className="block text-xl font-bold decoration-2 underline-offset-4 group-hover:underline">
                {article.title}
              </span>
              <span className="mt-1 line-clamp-3 text-lg text-fg-muted">
                {blocksOf(article.body)[0]?.text.replaceAll('`', '')}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </DocsFrame>
  );
}
