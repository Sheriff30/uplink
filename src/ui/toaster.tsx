'use client';

import { createContext, type ReactNode, use, useCallback, useEffect, useState } from 'react';
import { CircleAlert, CircleCheck, X } from 'lucide-react';

import { cn } from '@/lib/cn';
import { useLanguage } from '@/lib/words-context';

type Toast = { id: number; text: string; tone: 'success' | 'danger' };
type Show = (text: string, tone?: Toast['tone']) => void;

const VISIBLE_MS = 5000;
const ToastContext = createContext<Show>(() => undefined);
/** Shows a short message about something that just happened. */
export const useToast = () => use(ToastContext);

/** One message at a time: a second one replaces the first. */
export function Toaster({ children }: { children: ReactNode }) {
  const { t } = useLanguage();
  const [toast, setToast] = useState<Toast | null>(null);
  const [isHeld, setIsHeld] = useState(false);
  const show = useCallback<Show>(
    (text, tone = 'success') => setToast((last) => ({ id: (last?.id ?? 0) + 1, text, tone })),
    [],
  );

  // It waits while someone is reading it.
  useEffect(() => {
    if (!toast || isHeld) return;
    const timer = setTimeout(() => setToast(null), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [toast, isHeld]);

  const Icon = toast?.tone === 'danger' ? CircleAlert : CircleCheck;
  return (
    <ToastContext value={show}>
      {children}
      <output
        className="pointer-events-none fixed inset-x-0 bottom-4 z-60 flex justify-center px-4"
        onPointerEnter={() => setIsHeld(true)}
        onPointerLeave={() => setIsHeld(false)}
      >
        {toast && (
          <div
            key={toast.id}
            className="pointer-events-auto flex max-w-md animate-in items-center gap-3 rounded-lg bg-fg px-4 py-3 text-fg-inverse shadow-overlay fade-in-0 slide-in-from-bottom-4"
          >
            <Icon aria-hidden="true" className={cn('size-5 shrink-0')} />
            <span className="min-w-0 text-base">{toast.text}</span>
            <button
              type="button"
              aria-label={t('common.close')}
              className="cursor-pointer rounded-sm p-1 focus-ring"
              onClick={() => setToast(null)}
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          </div>
        )}
      </output>
    </ToastContext>
  );
}
