import type { ReactNode } from 'react';
import { CircleAlert, CircleCheck, Info } from 'lucide-react';

import { cn } from '@/lib/cn';

const TONES = {
  info: { Icon: Info, look: 'border-info/30 bg-info-subtle [&>svg]:text-info' },
  success: { Icon: CircleCheck, look: 'border-success/30 bg-success-subtle [&>svg]:text-success' },
  danger: { Icon: CircleAlert, look: 'border-danger/30 bg-danger-subtle [&>svg]:text-danger' },
};

export function Alert({
  tone = 'info',
  className,
  children,
}: {
  tone?: keyof typeof TONES;
  className?: string;
  children: ReactNode;
}) {
  const { Icon, look } = TONES[tone];
  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={cn('flex items-start gap-2.5 rounded-md border p-3 text-sm text-fg', look, className)}
    >
      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
