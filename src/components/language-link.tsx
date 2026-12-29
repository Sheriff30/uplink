'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

import { rememberLang } from '@/actions/auth';
import { cn } from '@/lib/cn';
import { otherLang } from '@/lib/lang';
import { useLanguage } from '@/lib/words-context';
import { buttonLook } from '@/ui';

function LinkToOther() {
  const { lang } = useLanguage();
  const other = otherLang(lang);
  const search = useSearchParams().toString();
  const path = usePathname().replace(/^\/\w+/, `/${other}`);
  return (
    <Link
      // The same page, in the other language.
      href={`${path}${search ? `?${search}` : ''}`}
      hrefLang={other}
      lang={other}
      prefetch={false}
      scroll={false}
      className={cn(buttonLook({ variant: 'ghost' }), 'px-2.5')}
      onClick={() => void rememberLang(other)}
    >
      {/* Named in its own language, for whoever can't read this one. */}
      {other === 'ar' ? 'العربية' : 'English'}
    </Link>
  );
}

export const LanguageLink = () => (
  <Suspense>
    <LinkToOther />
  </Suspense>
);
