import type { ReactNode } from 'react';

import { LanguageLink } from '@/components/language-link';
import { Logo } from '@/components/logo';
import { ThemeToggle } from '@/components/theme-toggle';
import { languageOf } from '@/server/words';

export default async function AuthLayout({
  params,
  children,
}: {
  params: Promise<{ lang: string }>;
  children: ReactNode;
}) {
  const { lang, t } = await languageOf(params);
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex items-center justify-between p-4 sm:px-6">
        <Logo lang={lang} name={t('site.name')} />
        <div className="flex items-center">
          <LanguageLink />
          <ThemeToggle />
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-sm grow flex-col justify-center gap-6 px-4 py-10">{children}</main>
    </div>
  );
}
