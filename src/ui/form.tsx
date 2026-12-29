'use client';

import { type ComponentProps, createContext, use, useActionState, useEffect, useRef } from 'react';
import { useFormStatus } from 'react-dom';

import type { FormAction, FormState } from '@/lib/form';
import { useLanguage } from '@/lib/words-context';

import { Alert } from './alert';
import { Button } from './button';
import { Spinner } from './spinner';
import { useToast } from './toaster';

const FormContext = createContext<FormState>({});
/** What the server said about the form around this. */
export const useFormState = () => use(FormContext);

type Props = Omit<ComponentProps<'form'>, 'action'> & {
  action: FormAction;
  /** Once it has gone through. */
  onDone?: () => void;
  /** Says so in the form itself, instead of a message that goes away. */
  isDoneInside?: boolean;
};

/** A form that a server action answers. It works before the page's scripts have arrived, and never loses what was typed. */
export function ActionForm({ action, onDone, isDoneInside, children, ...props }: Props) {
  const [state, run] = useActionState(action, {});
  const { t } = useLanguage();
  const toast = useToast();
  const form = useRef<HTMLFormElement>(null);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });

  useEffect(() => {
    if (state.errors) form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    // Said at the top of the form, which may be out of sight.
    if (state.problem) form.current?.firstElementChild?.scrollIntoView?.({ block: 'nearest' });
    if (state.done) {
      if (!isDoneInside) toast(t(state.done));
      done.current?.();
    }
    // Only when the server has answered again.
    // oxlint-disable-next-line react/exhaustive-deps
  }, [state]);

  return (
    <FormContext value={state}>
      <form ref={form} action={run} noValidate {...props}>
        {state.problem && <Alert tone="danger">{t(state.problem)}</Alert>}
        {state.done && isDoneInside ? <Alert tone="success">{t(state.done)}</Alert> : children}
      </form>
    </FormContext>
  );
}

/** Sends the form around it, and can't be pressed twice. */
export function SubmitButton({ children, ...props }: ComponentProps<typeof Button>) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" aria-busy={pending || undefined} {...props}>
      {pending && <Spinner />}
      {children}
    </Button>
  );
}
