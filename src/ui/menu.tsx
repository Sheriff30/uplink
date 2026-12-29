'use client';

import type { ReactNode } from 'react';
import * as Radix from '@radix-ui/react-dropdown-menu';

const ITEM =
  'flex h-10 w-full cursor-pointer items-center gap-2.5 rounded-md px-2.5 text-start text-base text-fg outline-none data-[highlighted]:bg-hover [&_svg]:size-4 [&_svg]:text-fg-muted';

export const Menu = ({ trigger, children }: { trigger: ReactNode; children: ReactNode }) => (
  <Radix.Root modal={false}>
    <Radix.Trigger asChild>{trigger}</Radix.Trigger>
    <Radix.Portal>
      <Radix.Content
        align="end"
        sideOffset={8}
        className="z-50 min-w-56 animate-in rounded-lg bg-surface-raised p-1.5 shadow-raised fade-in-0"
      >
        {children}
      </Radix.Content>
    </Radix.Portal>
  </Radix.Root>
);

/** A link or a button inside a menu. */
export const MenuItem = ({ children }: { children: ReactNode }) => (
  <Radix.Item asChild className={ITEM}>
    {children}
  </Radix.Item>
);
