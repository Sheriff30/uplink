import type { Metadata } from 'next';

import { Prices } from '@/components/prices';
import { metadataOf } from '@/server/metadata';
import { languageOf } from '@/server/words';

type Props = { params: Promise<{ lang: string }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { lang, t } = await languageOf(params);
  return metadataOf({ lang, path: '/pricing', title: t('pricing.title'), description: t('pricing.text') });
};

export default async function PricingPage({ params }: Props) {
  const { t } = await languageOf(params);
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-10 pb-24 sm:px-6">
      <h1 className="font-display text-4xl leading-tight font-extrabold text-balance sm:text-6xl">
        {t('pricing.title')}
      </h1>
      <p className="mt-3 mb-10 max-w-2xl text-xl text-pretty">{t('pricing.text')}</p>
      <Prices />
      <p className="mt-8 text-lg text-fg-muted">{t('pricing.sample')}</p>
    </div>
  );
}
