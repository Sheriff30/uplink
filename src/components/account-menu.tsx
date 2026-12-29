'use client';

import Link from 'next/link';
import { LogOut, UserPlus, UserRound } from 'lucide-react';

import { signOut } from '@/actions/auth';
import { to } from '@/lib/lang';
import { useLanguage } from '@/lib/words-context';
import { Button, buttonLook, Menu, MenuItem } from '@/ui';

import { ACCOUNT_LINKS } from './account-links';

type Props = { user: { name: string; email: string; isGuest: boolean } | null };

/** Signed out: the way in. Signed in: who, their own pages, and the way out. */
export function AccountMenu({ user }: Props) {
  const { t, lang } = useLanguage();
  if (!user)
    return (
      <Link href={to(lang, '/login')} className={buttonLook({ variant: 'outline' })}>
        {t('auth.login.title')}
      </Link>
    );

  const name = user.isGuest ? t('account.guest') : user.name || user.email;
  return (
    <Menu
      trigger={
        <Button variant="outline" aria-label={t('account.open', { name })} className="max-w-44 px-3">
          <UserRound aria-hidden="true" />
          <bdi className="truncate max-sm:hidden">{name}</bdi>
        </Button>
      }
    >
      {ACCOUNT_LINKS.map(({ path, label, Icon }) => (
        <MenuItem key={path}>
          <Link href={to(lang, path)}>
            <Icon aria-hidden="true" />
            {t(label)}
          </Link>
        </MenuItem>
      ))}
      {user.isGuest ? (
        <MenuItem>
          <Link href={to(lang, '/sign-up')}>
            <UserPlus aria-hidden="true" />
            {t('auth.signUp.title')}
          </Link>
        </MenuItem>
      ) : (
        <form action={signOut}>
          <input type="hidden" name="lang" value={lang} />
          <MenuItem>
            <button type="submit">
              <LogOut aria-hidden="true" className="rtl:-scale-x-100" />
              {t('account.signOut')}
            </button>
          </MenuItem>
        </form>
      )}
    </Menu>
  );
}
