import Link from 'next/link';

import { type Lang, to } from '@/lib/lang';
import { getMonitors } from '@/server/uplink';
import { getUser } from '@/server/user';
import { languageOf } from '@/server/words';

import { AccountMenu } from './account-menu';
import { LanguageLink } from './language-link';
import { Logo } from './logo';
import { ThemeToggle } from './theme-toggle';

export async function SiteHeader({ lang }: { lang: Lang }) {
  const { t } = await languageOf(Promise.resolve({ lang }));
  const [user, monitors] = await Promise.all([getUser(), getMonitors()]);
  const isDown = monitors.some(({ isPaused, outages }) => !isPaused && outages.some((each) => each.to === null));
  return (
    <header>
      <a href="#main" className="sr-only z-50 bg-surface p-3 focus-ring focus:not-sr-only focus:absolute">
        {t('site.skip')}
      </a>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-1 px-4 py-3 sm:px-6">
        <Logo lang={lang} name={t('site.name')} />
        <nav
          aria-label={t('site.main')}
          className="scrollbar-none flex items-center overflow-x-auto max-lg:order-4 max-lg:-mx-4 max-lg:w-[calc(100%+2rem)] max-lg:px-1.5 lg:ms-4"
        >
          {['pricing', 'docs', 'status', 'changelog', 'monitors'].map((each) => (
            <Link
              key={each}
              href={to(lang, `/${each}`)}
              className="flex items-center gap-1.5 rounded-md px-2.5 py-2 text-lg font-medium whitespace-nowrap focus-ring hover:bg-hover sm:px-3"
            >
              {t(`nav.${each}`)}
              {each === 'monitors' && monitors.length > 0 && (
                <span
                  key={`${monitors.length}${isDown}`}
                  className={`flex h-6 min-w-6 animate-in items-center justify-center rounded-sm px-1.5 text-xs font-bold tabular-nums zoom-in-50 ${isDown ? 'bg-danger text-danger-fg' : 'bg-accent text-accent-fg'}`}
                >
                  {monitors.length}
                </span>
              )}
            </Link>
          ))}
        </nav>
        <div className="ms-auto flex items-center">
          <LanguageLink />
          <ThemeToggle />
          <div className="ms-2">
            <AccountMenu user={user} />
          </div>
        </div>
      </div>
    </header>
  );
}
