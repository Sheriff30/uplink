import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

const TITLE = 'text-xl font-semibold text-balance text-fg';

type Props = {
  icon?: ReactNode;
  title: string;
  isInside?: boolean;
  text?: string;
  className?: string;
  children?: ReactNode;
};

/** What a place says when it has nothing to show, and what to do next. The page's heading, unless it is inside one that has its own. */
export const Empty = ({ icon, title, isInside, text, className, children }: Props) => (
  <div className={cn('flex flex-col items-center gap-2 px-6 py-16 text-center', className)}>
    {icon && <div className="mb-2 text-fg-muted [&>svg]:size-10">{icon}</div>}
    {isInside ? <p className={TITLE}>{title}</p> : <h1 className={TITLE}>{title}</h1>}
    {text && <p className="max-w-sm text-fg-muted">{text}</p>}
    {children && <div className="mt-4 flex flex-wrap justify-center gap-2">{children}</div>}
  </div>
);
