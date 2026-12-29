'use client';

import Link from 'next/link';

import { to } from '@/lib/lang';
import { useLanguage } from '@/lib/words-context';
import { buttonLook, Empty } from '@/ui';

export default function NotFoundPage() {
  const { t, lang } = useLanguage();
  return (
    <main className="flex min-h-[70dvh] items-center justify-center">
      <Empty title={t('notFound.title')} text={t('notFound.text')}>
        <Link href={to(lang, '/')} className={buttonLook({ size: 'lg' })}>
          {t('notFound.home')}
        </Link>
      </Empty>
    </main>
  );
}
