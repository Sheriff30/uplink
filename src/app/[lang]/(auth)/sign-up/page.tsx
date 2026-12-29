import type { Metadata } from 'next';
import Link from 'next/link';

import { signUp } from '@/actions/auth';
import { AuthHeading, HiddenFields } from '@/components/auth-heading';
import { safeNext, to } from '@/lib/lang';
import { metadataOf } from '@/server/metadata';
import { languageOf } from '@/server/words';
import { ActionForm, Field, SubmitButton } from '@/ui';

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<{ next?: string }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { lang, t } = await languageOf(params);
  return metadataOf({ lang, path: '/sign-up', title: t('auth.signUp.title'), isPrivate: true });
};

export default async function SignUpPage({ params, searchParams }: Props) {
  const { lang, t } = await languageOf(params);
  const next = safeNext((await searchParams).next, to(lang, '/'));
  return (
    <>
      <AuthHeading title={t('auth.signUp.title')} text={t('auth.signUp.text')} />
      <ActionForm action={signUp} isDoneInside className="flex flex-col gap-4">
        <HiddenFields lang={lang} next={next} />
        <Field name="name" autoComplete="name" dir="auto" required label={t('auth.name')} />
        <Field name="email" type="email" autoComplete="email" dir="ltr" required label={t('auth.email')} />
        <Field
          name="password"
          type="password"
          autoComplete="new-password"
          dir="ltr"
          required
          label={t('auth.password')}
          hint={t('auth.signUp.hint')}
        />
        <SubmitButton size="lg">{t('auth.signUp.submit')}</SubmitButton>
      </ActionForm>
      <p className="text-center text-fg-muted">
        {t('auth.signUp.have')}{' '}
        <Link
          href={`${to(lang, '/login')}?next=${encodeURIComponent(next)}`}
          className="rounded-sm font-medium text-fg underline underline-offset-4 focus-ring"
        >
          {t('auth.login.title')}
        </Link>
      </p>
    </>
  );
}
