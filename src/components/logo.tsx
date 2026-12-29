import Link from 'next/link';

import { type Lang, to } from '@/lib/lang';

export const Logo = ({ lang, name }: { lang: Lang; name: string }) => (
  <Link
    href={to(lang, '/')}
    className="flex shrink-0 items-center gap-2 rounded-md font-display text-lg font-semibold text-fg focus-ring"
  >
    {/* oxlint-disable-next-line nextjs/no-img-element -- a small SVG has nothing to optimise */}
    <img src="/favicon.svg" alt="" width={28} height={28} />
    {name}
  </Link>
);
