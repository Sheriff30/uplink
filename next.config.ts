import type { NextConfig } from 'next';

/** No framing (clickjacking), no guessing of file types, and only the origin in cross-site referrers. */
const SECURITY_HEADERS = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
];

const config: NextConfig = {
  reactCompiler: true,
  poweredByHeader: false,
  agentRules: false,
  headers: async () => [{ source: '/:path*', headers: SECURITY_HEADERS }],
};

export default config;
