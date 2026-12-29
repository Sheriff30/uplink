'use server';

import { refresh, revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';

import { type FormAction, readForm, typedIn } from '@/lib/form';
import { DEFAULT_LANG, isLang, to } from '@/lib/lang';
import { supabase } from '@/server/supabase';
import { ensureUser } from '@/server/user';

const FAILED = { problem: 'errors.connection' };
const Id = z.object({ id: z.uuid() });

export const addMonitor: FormAction = async (_state, form) => {
  const schema = z.object({
    name: z.string().trim().min(1, 'errors.required').max(60, 'errors.long'),
    url: z
      .string()
      .trim()
      // People paste an address the way they say it.
      .transform((url) => (url && !/^[a-z]+:/i.test(url) ? `https://${url}` : url))
      .pipe(z.url({ protocol: /^https?$/, hostname: z.regexes.domain, error: 'errors.url' }).max(300, 'errors.long')),
    every: z.enum(['quarter', 'one', 'five']),
  });
  const { data, failed } = readForm(schema, form);
  if (failed) return failed;
  await ensureUser();
  const { error } = await (await supabase()).from('monitors').insert(data);
  if (error)
    return { problem: error.message === 'too_many' ? 'errors.tooMany' : 'errors.connection', values: typedIn(form) };
  refresh();
  return {};
};

export const pullPlug: FormAction = async (_state, form) => {
  const { data } = readForm(Id, form);
  if (!data) return FAILED;
  const { error } = await (await supabase()).rpc('pull', { monitor: data.id });
  if (error) return FAILED;
  refresh();
  return {};
};

export const pauseMonitor: FormAction = async (_state, form) => {
  const { data } = readForm(Id, form);
  if (!data) return FAILED;
  const { error } = await (
    await supabase()
  )
    .from('monitors')
    .update({ is_paused: form.get('pause') === 'yes' })
    .eq('id', data.id);
  if (error) return FAILED;
  refresh();
  return {};
};

export const removeMonitor: FormAction = async (_state, form) => {
  const { data } = readForm(Id, form);
  if (!data) return FAILED;
  const { error } = await (await supabase()).from('monitors').delete().eq('id', data.id);
  if (error) return FAILED;
  refresh();
  return {};
};

export const openDemo = async (form: FormData) => {
  const lang = form.get('lang');
  const at = typeof lang === 'string' && isLang(lang) ? lang : DEFAULT_LANG;
  await ensureUser();
  await (await supabase()).rpc('fill_demo', { language: at });
  revalidatePath('/', 'layout');
  redirect(to(at, '/monitors'));
};
