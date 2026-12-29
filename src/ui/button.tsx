import type { ComponentProps } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/cn';

/** The look of a button, for a `<button>` or a link that leads somewhere. */
export const buttonLook = cva(
  'inline-flex shrink-0 state-press cursor-pointer items-center justify-center gap-2 rounded-md font-medium whitespace-nowrap focus-ring disabled:pointer-events-none disabled:opacity-50 aria-busy:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary: 'bg-fg text-fg-inverse hover:bg-fg-hover active:bg-fg-pressed',
        accent: 'bg-accent text-accent-fg hover:bg-accent-hover',
        outline: 'border border-border-strong bg-surface text-fg hover:bg-hover active:bg-pressed',
        ghost: 'text-fg hover:bg-hover active:bg-pressed',
        danger: 'bg-danger text-danger-fg hover:bg-danger-hover',
      },
      size: { sm: 'h-control-sm px-2.5 text-xs', md: 'h-9 px-4 text-sm', lg: 'h-12 px-6 text-md', icon: 'size-9' },
    },
    defaultVariants: { variant: 'accent', size: 'md' },
  },
);
type Look = VariantProps<typeof buttonLook>;

export const Button = ({ variant, size, className, type = 'button', ...props }: ComponentProps<'button'> & Look) => (
  <button type={type} className={cn(buttonLook({ variant, size }), className)} {...props} />
);
