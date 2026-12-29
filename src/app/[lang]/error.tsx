'use client';

import { useLanguage } from '@/lib/words-context';
import { Button, Empty } from '@/ui';

export default function ErrorPage({ reset }: { reset: () => void }) {
  const { t } = useLanguage();
  return (
    <main className="flex min-h-dvh items-center justify-center">
      <Empty title={t('errors.page')} text={t('errors.pageText')}>
        <Button size="lg" onClick={reset}>
          {t('common.retry')}
        </Button>
      </Empty>
    </main>
  );
}
