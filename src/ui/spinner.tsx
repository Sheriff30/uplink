import { cn } from '@/lib/cn';

export const Spinner = ({ className }: { className?: string }) => (
  <span
    aria-hidden="true"
    className={cn('size-4 animate-spin rounded-full border-2 border-current border-e-transparent', className)}
  />
);
