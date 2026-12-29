import { SITE_URL } from './site';

const read = (name: string, value: string | undefined) => {
  if (!value) throw new Error(`${name} is missing. See .env.example.`);
  return value;
};

/** Both are made to be public: Row Level Security is what protects the data. */
export const supabaseEnv = () => ({
  url: read('NEXT_PUBLIC_SUPABASE_URL', process.env.NEXT_PUBLIC_SUPABASE_URL),
  key: read('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY),
});

/** The session stays out of JavaScript's reach: the browser never talks to Supabase itself. */
export const SESSION_COOKIE = {
  httpOnly: true,
  sameSite: 'lax',
  path: '/',
  secure: SITE_URL.startsWith('https:'),
} as const;
