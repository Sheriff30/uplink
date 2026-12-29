import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { CodeBlock } from '@/components/code-block';
import { DocsFrame } from '@/components/docs-frame';
import { blocksOf } from '@/lib/docs';
import { to } from '@/lib/lang';
import { metadataOf } from '@/server/metadata';
import { getArticles } from '@/server/uplink';
import { languageOf } from '@/server/words';

type Props = { params: Promise<{ lang: string; slug: string }> };

const findArticle = async (params: Props['params']) => {
  const language = await languageOf(params);
  const { slug } = await params;
  const articles = await getArticles(language.lang);
  const at = articles.findIndex((each) => each.slug === slug);
  const article = articles[at];
  if (!article) notFound();
  return { ...language, article, before: articles[at - 1], after: articles[at + 1] };
};

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { lang, article } = await findArticle(params);
  return metadataOf({
    lang,
    path: `/docs/${article.slug}`,
    title: article.title,
    description: blocksOf(article.body)[0]?.text,
  });
};

/** Text, with the words of code in it set as code. */
const Words = ({ text }: { text: string }) =>
  text.split('`').map((part, index) =>
    index % 2 ? (
      <code key={index} dir="ltr" className="bg-sunken rounded-sm px-1.5 py-0.5 font-mono text-[0.85em]">
        {part}
      </code>
    ) : (
      part
    ),
  );

export default async function ArticlePage({ params }: Props) {
  const { lang, t, article, before, after } = await findArticle(params);
  return (
    <DocsFrame lang={lang} current={article.slug}>
      <article className="flex max-w-2xl flex-col gap-5">
        <h1 className="font-display text-3xl leading-tight font-extrabold text-balance sm:text-4xl">{article.title}</h1>
        {blocksOf(article.body).map(({ kind, text }, index) => {
          if (kind === 'code') return <CodeBlock key={index} text={text} />;
          if (kind === 'heading')
            return (
              <h2 key={index} className="mt-4 text-2xl font-bold">
                {text}
              </h2>
            );
          return (
            <p key={index} className="text-xl leading-relaxed text-pretty">
              <Words text={text} />
            </p>
          );
        })}
      </article>
      <nav
        aria-label={t('docs.around')}
        className="mt-14 grid max-w-2xl gap-3 border-t-2 border-fg pt-5 sm:grid-cols-2"
      >
        {[
          { page: before, key: 'docs.prev', look: '' },
          { page: after, key: 'docs.next', look: 'sm:text-end' },
        ].map(({ page, key, look }) =>
          page ? (
            <Link key={key} href={to(lang, `/docs/${page.slug}`)} className={`group focus-ring ${look}`}>
              <span className="block text-fg-muted">{t(key)}</span>
              <span className="text-xl font-bold decoration-2 underline-offset-4 group-hover:underline">
                {page.title}
              </span>
            </Link>
          ) : (
            <span key={key} />
          ),
        )}
      </nav>
    </DocsFrame>
  );
}
