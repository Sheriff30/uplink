import 'server-only';

import { cookies } from 'next/headers';
import { cache } from 'react';
import { createServerClient } from '@supabase/ssr';

import { SESSION_COOKIE, supabaseEnv } from '@/lib/supabase-env';
import type { Database } from '@/types/database.types';

/** The Supabase project is shared by several apps, each in a schema of its own. */
const SCHEMA = 'uplink';

/** Supabase as the person whose request this is: Row Level Security sees them. One client for each request. */
export const supabase = cache(async () => {
  const store = await cookies();
  const { url, key } = supabaseEnv();
  return createServerClient<Database, typeof SCHEMA>(url, key, {
    db: { schema: SCHEMA },
    cookieOptions: SESSION_COOKIE,
    cookies: {
      getAll: () => store.getAll(),
      setAll: (changed) => {
        try {
          for (const { name, value, options } of changed) store.set(name, value, options);
        } catch {
          // A page can't set cookies; proxy.ts has already refreshed the session for this request.
        }
      },
    },
  });
});
