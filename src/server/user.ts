import 'server-only';

import { redirect } from 'next/navigation';
import { cache } from 'react';

import { type Lang, to } from '@/lib/lang';

import { supabase } from './supabase';

export type User = { id: string; email: string; name: string; isGuest: boolean };

/** Who this request comes from, or null. The token is verified, not just read. */
export const getUser = cache(async (): Promise<User | null> => {
  const { data } = await (await supabase()).auth.getClaims();
  if (!data) return null;
  const { sub, email, user_metadata, is_anonymous: isGuest = false } = data.claims;
  const name: unknown = user_metadata?.display_name;
  return { id: sub, email: email ?? '', name: typeof name === 'string' ? name : '', isGuest };
});

/** Whoever this is; without an account, to sign in and back here. */
export const requireUser = async (lang: Lang, next: string): Promise<User> => {
  const user = await getUser();
  if (!user) redirect(`${to(lang, '/login')}?next=${encodeURIComponent(to(lang, next))}`);
  return user;
};

/**
 * For things that need someone but no account, like a basket: a visitor becomes a guest, who can turn into an account
 * later. Only from a server action, where cookies can be set.
 */
export const ensureUser = async (): Promise<string> => {
  const user = await getUser();
  if (user) return user.id;
  const { data, error } = await (await supabase()).auth.signInAnonymously();
  if (error) throw error;
  if (!data.user) throw new Error('The guest has no user');
  return data.user.id;
};
