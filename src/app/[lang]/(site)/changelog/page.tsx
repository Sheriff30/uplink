import type { Metadata } from 'next';
import Link from 'next/link';

import { cn } from '@/lib/cn';
import { to } from '@/lib/lang';
import { metadataOf } from '@/server/metadata';
import { getChanges } from '@/server/uplink';
import { languageOf } from '@/server/words';

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<{ tag?: string }> };
const TAGS = ['new', 'better', 'fixed'];

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { lang, t } = await languageOf(params);
  return metadataOf({ lang, path: '/changelog', title: t('changes.title'), description: t('changes.text') });
};

export default async function ChangelogPage({ params, searchParams }: Props) {
  const { lang, t, formats } = await languageOf(params);
  const asked = (await searchParams).tag;
  const tag = TAGS.find((each) => each === asked);
  const changes = (await getChanges(lang)).filter((change) => !tag || change.tag === tag);
  return (
    <div className="mx-auto w-full max-w-4xl px-4 pt-10 pb-24 sm:px-6">
      <h1 className="font-display text-4xl font-extrabold sm:text-6xl">{t('changes.title')}</h1>
      <p className="mt-3 max-w-2xl text-xl text-pretty">
        {t('changes.text')}{' '}
        <a
          href={`/${lang}/changelog.xml`}
          className="font-semibold text-accent underline underline-offset-4 focus-ring"
        >
          {t('changes.feed')}
        </a>
      </p>
      <nav aria-label={t('changes.title')} className="my-8 flex flex-wrap gap-2">
        {[undefined, ...TAGS].map((each) => (
          <Link
            key={each ?? 'all'}
            href={to(lang, each ? `/changelog?tag=${each}` : '/changelog')}
            aria-current={each === tag ? 'true' : undefined}
            className={cn(
              'rounded-md border-2 border-fg px-4 py-1.5 text-lg font-semibold focus-ring',
              each === tag ? 'bg-fg text-canvas' : 'hover:bg-hover',
            )}
          >
            {t(each ? `tag.${each}` : 'changes.all')}
          </Link>
        ))}
      </nav>
      <ol>
        {changes.map((change) => (
          <li key={change.id} className="grid gap-x-8 gap-y-1 border-t-2 border-fg py-7 sm:grid-cols-[9rem_1fr]">
            <p className="text-lg">
              <time dateTime={change.day} className="block text-fg-muted">
                {formats.date(change.day, 'day')}
              </time>
              <span className="font-semibold text-accent">{t(`tag.${change.tag}`)}</span>
            </p>
            <div>
              <h2 className="text-2xl font-bold text-balance">{change.title}</h2>
              <p className="mt-1.5 text-xl leading-relaxed text-pretty">{change.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
