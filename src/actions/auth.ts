'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';

import { type FormAction, readForm, typedIn } from '@/lib/form';
import { DEFAULT_LANG, isLang, type Lang, LANG_COOKIE, safeNext, to } from '@/lib/lang';
import { SITE_URL } from '@/lib/site';
import { supabase } from '@/server/supabase';
import { getUser } from '@/server/user';

const email = z.string().trim().min(1, 'errors.required').pipe(z.email('errors.email'));
const newPassword = z.string().min(8, 'errors.shortPassword').max(72, 'errors.longPassword');
const hidden = z.object({ lang: z.string().optional(), next: z.string().optional() });

const pageOf = (form: FormData): { lang: Lang; next: string } => {
  const { lang: asked, next } = hidden.parse({
    lang: form.get('lang') ?? undefined,
    next: form.get('next') ?? undefined,
  });
  const lang = isLang(asked) ? asked : DEFAULT_LANG;
  return { lang, next: safeNext(next, to(lang, '/')) };
};

export const signIn: FormAction = async (_state, form) => {
  const { data, failed } = readForm(z.object({ email, password: z.string().min(1, 'errors.required') }), form);
  if (failed) return failed;
  const { error } = await (await supabase()).auth.signInWithPassword(data);
  if (error)
    return {
      problem: error.code === 'invalid_credentials' ? 'errors.credentials' : 'errors.connection',
      values: typedIn(form),
    };
  redirect(pageOf(form).next);
};

export const signUp: FormAction = async (_state, form) => {
  const schema = z.object({
    name: z.string().trim().min(1, 'errors.required').max(80, 'errors.long'),
    email,
    password: newPassword,
  });
  const { data, failed } = readForm(schema, form);
  if (failed) return failed;
  const { next, lang } = pageOf(form);
  const { auth } = await supabase();
  const details = { data: { display_name: data.name } };
  const emailRedirectTo = `${SITE_URL}/auth/confirm?next=${encodeURIComponent(next)}`;
  // A guest keeps what they have: their account is the same one, with a name and an address.
  const guest = await getUser();
  const { data: made, error } = guest?.isGuest
    ? await auth.updateUser({ email: data.email, password: data.password, ...details }, { emailRedirectTo })
    : await auth.signUp({ email: data.email, password: data.password, options: { ...details, emailRedirectTo } });
  if (error?.code === 'weak_password') return { errors: { password: 'errors.weakPassword' }, values: typedIn(form) };
  if (error?.code === 'email_exists' || error?.code === 'user_already_exists')
    return { errors: { email: 'errors.takenEmail' }, values: typedIn(form) };
  if (error) return { problem: 'errors.connection', values: typedIn(form) };
  // Without a confirmed address yet, Supabase has sent a link.
  const isReady = 'session' in made ? !!made.session : !!made.user?.email;
  if (!isReady) return { done: 'auth.signUp.confirm' };
  redirect(next === to(lang, '/login') ? to(lang, '/') : next);
};

export const signOut = async (form: FormData) => {
  // Signed out here, whatever the network says.
  await (await supabase()).auth.signOut({ scope: 'local' }).catch(() => undefined);
  redirect(to(pageOf(form).lang, '/'));
};

export const requestReset: FormAction = async (_state, form) => {
  const { data, failed } = readForm(z.object({ email }), form);
  if (failed) return failed;
  const next = to(pageOf(form).lang, '/reset-password');
  const { error } = await (
    await supabase()
  ).auth.resetPasswordForEmail(data.email, { redirectTo: `${SITE_URL}/auth/confirm?next=${encodeURIComponent(next)}` });
  if (error) return { problem: 'errors.connection', values: typedIn(form) };
  // The same answer whether there is an account or not.
  return { done: 'auth.forgot.sent' };
};

export const setPassword: FormAction = async (_state, form) => {
  const { data, failed } = readForm(z.object({ password: newPassword }), form);
  if (failed) return failed;
  const { error } = await (await supabase()).auth.updateUser({ password: data.password });
  if (error?.code === 'weak_password') return { errors: { password: 'errors.weakPassword' } };
  if (error) return { problem: 'errors.connection' };
  redirect(to(pageOf(form).lang, '/'));
};

/** Remembered for the next visit; the link itself changes the page. */
export const rememberLang = async (lang: string) => {
  if (isLang(lang)) (await cookies()).set(LANG_COOKIE, lang, { maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' });
};
