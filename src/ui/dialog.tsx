'use client';

import type { ReactNode } from 'react';
import * as Radix from '@radix-ui/react-dialog';
import { X } from 'lucide-react';

import { cn } from '@/lib/cn';
import { useLanguage } from '@/lib/words-context';

type Props = {
  isOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  trigger?: ReactNode;
  title: string;
  text?: string;
  /** From the side, full height: for a basket or a menu. */
  isSheet?: boolean;
  className?: string;
  children?: ReactNode;
};

/** The page behind waits, Escape closes, and the focus goes back where it was. */
export function Dialog({ isOpen, onOpenChange, trigger, title, text, isSheet, className, children }: Props) {
  const { t } = useLanguage();
  return (
    <Radix.Root open={isOpen} onOpenChange={onOpenChange}>
      {trigger && <Radix.Trigger asChild>{trigger}</Radix.Trigger>}
      <Radix.Portal>
        <Radix.Overlay className="fixed inset-0 z-50 bg-overlay data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Radix.Content
          {...(text ? {} : { 'aria-describedby': undefined })}
          className={cn(
            'fixed z-50 flex flex-col gap-5 overflow-y-auto bg-surface-raised p-6 text-fg shadow-overlay outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0',
            isSheet
              ? 'inset-y-0 end-0 w-full max-w-md data-[state=open]:slide-in-from-right rtl:data-[state=open]:slide-in-from-left'
              : 'start-1/2 top-1/2 max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg rtl:translate-x-1/2',
            className,
          )}
        >
          <header className="flex items-start justify-between gap-4">
            <div className="flex min-w-0 flex-col gap-1">
              <Radix.Title className="text-xl font-semibold break-words text-fg">{title}</Radix.Title>
              {text && <Radix.Description className="text-fg-muted">{text}</Radix.Description>}
            </div>
            <Radix.Close
              aria-label={t('common.close')}
              className="-m-1 cursor-pointer rounded-md p-1 text-fg-muted focus-ring hover:text-fg"
            >
              <X aria-hidden="true" className="size-5" />
            </Radix.Close>
          </header>
          {children}
        </Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  );
}
