import { type NextRequest, NextResponse } from 'next/server';
import type { EmailOtpType } from '@supabase/supabase-js';

import { DEFAULT_LANG, isLang, safeNext, to } from '@/lib/lang';
import { SITE_URL } from '@/lib/site';
import { supabase } from '@/server/supabase';

/** Where the links in emails lead: the link becomes a session. One that is too old goes to the page that sends a new one. */
export const GET = async ({ nextUrl: { searchParams } }: NextRequest) => {
  const next = safeNext(searchParams.get('next'), to(DEFAULT_LANG, '/'));
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const { auth } = await supabase();
  const go = (path: string) => NextResponse.redirect(new URL(path, SITE_URL));
  if (code && !(await auth.exchangeCodeForSession(code)).error) return go(next);
  const type = searchParams.get('type') as EmailOtpType | null;
  if (tokenHash && type && !(await auth.verifyOtp({ type, token_hash: tokenHash })).error) return go(next);
  const lang = next.split('/')[1];
  return go(`${to(isLang(lang) ? lang : DEFAULT_LANG, '/forgot-password')}?expired=1`);
};
