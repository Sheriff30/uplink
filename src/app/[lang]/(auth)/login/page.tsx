import type { Metadata } from 'next';
import Link from 'next/link';

import { signIn } from '@/actions/auth';
import { AuthHeading, HiddenFields } from '@/components/auth-heading';
import { safeNext, to } from '@/lib/lang';
import { metadataOf } from '@/server/metadata';
import { languageOf } from '@/server/words';
import { ActionForm, Field, SubmitButton } from '@/ui';

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<{ next?: string }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { lang, t } = await languageOf(params);
  return metadataOf({ lang, path: '/login', title: t('auth.login.title'), isPrivate: true });
};

export default async function LoginPage({ params, searchParams }: Props) {
  const { lang, t } = await languageOf(params);
  const next = safeNext((await searchParams).next, to(lang, '/'));
  return (
    <>
      <AuthHeading title={t('auth.login.title')} text={t('auth.login.text')} />
      <ActionForm action={signIn} className="flex flex-col gap-4">
        <HiddenFields lang={lang} next={next} />
        <Field name="email" type="email" autoComplete="email" dir="ltr" required label={t('auth.email')} />
        <Field
          name="password"
          type="password"
          autoComplete="current-password"
          dir="ltr"
          required
          label={t('auth.password')}
        />
        <Link
          href={to(lang, '/forgot-password')}
          className="self-end rounded-sm text-sm text-fg-muted underline underline-offset-4 focus-ring hover:text-fg"
        >
          {t('auth.login.forgot')}
        </Link>
        <SubmitButton size="lg">{t('auth.login.title')}</SubmitButton>
      </ActionForm>
      <p className="text-center text-fg-muted">
        {t('auth.login.new')}{' '}
        <Link
          href={`${to(lang, '/sign-up')}?next=${encodeURIComponent(next)}`}
          className="rounded-sm font-medium text-fg underline underline-offset-4 focus-ring"
        >
          {t('auth.signUp.title')}
        </Link>
      </p>
    </>
  );
}
