import type { Metadata } from 'next';
import Link from 'next/link';

import { Strip } from '@/components/strip';
import { to } from '@/lib/lang';
import { metadataOf } from '@/server/metadata';
import { languageOf } from '@/server/words';
import { buttonLook } from '@/ui';

type Props = { params: Promise<{ lang: string }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { lang, t } = await languageOf(params);
  return metadataOf({ lang, path: '/', title: t('home.title'), description: t('site.description') });
};

export default async function HomePage({ params }: Props) {
  const { lang, t } = await languageOf(params);
  return (
    <>
      <section className="paper border-b-2 border-fg pb-12">
        <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 sm:pt-14">
          <h1 className="font-wide font-display text-[2.6rem] leading-[1.05] font-extrabold text-balance sm:text-7xl lg:text-[5.5rem] rtl:leading-tight">
            {t('home.title')}
          </h1>
          <p className="mt-5 max-w-2xl text-xl text-pretty sm:text-2xl">{t('home.text')}</p>
        </div>
        <Strip />
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <h2 className="max-w-xl font-display text-3xl font-extrabold text-balance sm:text-4xl">{t('home.three')}</h2>
        <ol className="mt-10 grid gap-x-10 gap-y-12 md:grid-cols-3">
          {['ask', 'call', 'show'].map((each) => (
            <li key={each} className="border-t-2 border-fg pt-5">
              <h3 className="text-2xl font-bold">{t(`home.${each}Title`)}</h3>
              <p className="mt-2 text-lg text-pretty text-fg-muted">{t(`home.${each}Text`)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-accent text-accent-fg">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-10 gap-y-8 px-4 py-16 sm:px-6">
          <p className="max-w-2xl font-display text-3xl leading-tight font-extrabold text-balance sm:text-4xl">
            {t('home.last')}
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href={to(lang, '/monitors')} className={buttonLook({ variant: 'outline', size: 'lg' })}>
              {t('home.start')}
            </Link>
            <Link
              href={to(lang, '/docs')}
              className="flex h-12 items-center px-3 text-lg font-semibold underline underline-offset-4 focus-ring"
            >
              {t('home.docs')}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
