import type { Metadata } from 'next';
import Link from 'next/link';

import { requestReset } from '@/actions/auth';
import { AuthHeading, HiddenFields } from '@/components/auth-heading';
import { to } from '@/lib/lang';
import { metadataOf } from '@/server/metadata';
import { languageOf } from '@/server/words';
import { ActionForm, Alert, Field, SubmitButton } from '@/ui';

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<{ expired?: string }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { lang, t } = await languageOf(params);
  return metadataOf({ lang, path: '/forgot-password', title: t('auth.forgot.title'), isPrivate: true });
};

export default async function ForgotPasswordPage({ params, searchParams }: Props) {
  const { lang, t } = await languageOf(params);
  return (
    <>
      <AuthHeading title={t('auth.forgot.title')} text={t('auth.forgot.text')} />
      {(await searchParams).expired && <Alert tone="danger">{t('errors.expiredLink')}</Alert>}
      <ActionForm action={requestReset} isDoneInside className="flex flex-col gap-4">
        <HiddenFields lang={lang} />
        <Field name="email" type="email" autoComplete="email" dir="ltr" required label={t('auth.email')} />
        <SubmitButton size="lg">{t('auth.forgot.submit')}</SubmitButton>
      </ActionForm>
      <Link
        href={to(lang, '/login')}
        className="self-center rounded-sm text-fg-muted underline underline-offset-4 focus-ring hover:text-fg"
      >
        {t('auth.forgot.back')}
      </Link>
    </>
  );
}
