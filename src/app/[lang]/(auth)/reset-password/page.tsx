import type { Metadata } from 'next';

import { setPassword } from '@/actions/auth';
import { AuthHeading, HiddenFields } from '@/components/auth-heading';
import { metadataOf } from '@/server/metadata';
import { requireUser } from '@/server/user';
import { languageOf } from '@/server/words';
import { ActionForm, Field, SubmitButton } from '@/ui';

type Props = { params: Promise<{ lang: string }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { lang, t } = await languageOf(params);
  return metadataOf({ lang, path: '/reset-password', title: t('auth.reset.title'), isPrivate: true });
};

/** The link in the email has signed the person in. */
export default async function ResetPasswordPage({ params }: Props) {
  const { lang, t } = await languageOf(params);
  await requireUser(lang, '/reset-password');
  return (
    <>
      <AuthHeading title={t('auth.reset.title')} text={t('auth.signUp.hint')} />
      <ActionForm action={setPassword} className="flex flex-col gap-4">
        <HiddenFields lang={lang} />
        <Field
          name="password"
          type="password"
          autoComplete="new-password"
          dir="ltr"
          required
          label={t('auth.reset.password')}
        />
        <SubmitButton size="lg">{t('auth.reset.submit')}</SubmitButton>
      </ActionForm>
    </>
  );
}
