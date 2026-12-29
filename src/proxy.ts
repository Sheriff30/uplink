// Runs before every page: puts the language in the address, and keeps the session fresh.
import { type NextRequest, NextResponse } from 'next/server';
import { type CookieOptions, createServerClient } from '@supabase/ssr';

import { isLang, LANG_COOKIE, preferredLang } from '@/lib/lang';
import { SESSION_COOKIE, supabaseEnv } from '@/lib/supabase-env';

type Cookie = { name: string; value: string; options: CookieOptions };

/** The cookies to send on when a session was refreshed or has ended. */
const refresh = async (request: NextRequest): Promise<Cookie[]> => {
  // Nobody is signed in: nothing to ask Supabase.
  if (!request.cookies.getAll().some(({ name }) => name.startsWith('sb-'))) return [];
  let changed: Cookie[] = [];
  const { url, key } = supabaseEnv();
  const client = createServerClient(url, key, {
    cookieOptions: SESSION_COOKIE,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookies) => {
        changed = cookies;
        // The page made for this request reads the new ones too.
        for (const { name, value } of cookies) request.cookies.set(name, value);
      },
    },
  });
  // A page can do without it: it finds nobody signed in.
  await client.auth.getClaims().catch(() => undefined);
  return changed;
};

export const proxy = async (request: NextRequest) => {
  const { pathname, search } = request.nextUrl;
  if (!isLang(pathname.split('/')[1])) {
    const kept = request.cookies.get(LANG_COOKIE)?.value;
    const lang = isLang(kept) ? kept : preferredLang(request.headers.get('accept-language'));
    return NextResponse.redirect(new URL(`/${lang}${pathname === '/' ? '' : pathname}${search}`, request.url));
  }
  const changed = await refresh(request);
  const response = NextResponse.next({ request });
  for (const { name, value, options } of changed) response.cookies.set(name, value, options);
  return response;
};

// Not for files, nor for the addresses that have no language.
export const config = { matcher: ['/((?!_next/|auth/|api/|.*\\.\\w+$).*)'] };
