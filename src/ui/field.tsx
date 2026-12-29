'use client';

import { type ComponentProps, type ReactNode, useId } from 'react';

import { cn } from '@/lib/cn';
import { useLanguage } from '@/lib/words-context';

import { useFormState } from './form';

/** The look of every text control. */
export const CONTROL =
  'border-border-strong bg-surface text-fg placeholder:text-fg-muted focus-ring-input state-invalid h-11 w-full rounded-md border px-3 text-base transition-colors disabled:opacity-50';

type Labelled = { name: string; label: string; hint?: string };

/** A label, a hint and what is wrong, tied to the control for whoever can't see the page. */
function useField({ name, hint }: Pick<Labelled, 'name' | 'hint'>) {
  const id = useId();
  const { t } = useLanguage();
  const { errors, values } = useFormState();
  const error = errors?.[name];
  const noteId = `${id}-note`;
  return {
    typed: values?.[name],
    control: {
      id,
      name,
      'aria-invalid': error ? true : undefined,
      'aria-describedby': error || hint ? noteId : undefined,
    },
    note: error ? (
      <p id={noteId} className="text-sm text-danger">
        {t(error)}
      </p>
    ) : (
      hint && (
        <p id={noteId} className="text-sm text-fg-muted">
          {hint}
        </p>
      )
    ),
  };
}

type FrameProps = {
  id: string;
  label: string;
  isRequired?: boolean;
  className?: string;
  note: ReactNode;
  children: ReactNode;
};
const Frame = ({ id, label, isRequired, className, note, children }: FrameProps) => (
  <div className={cn('flex flex-col gap-1.5', className)}>
    <label htmlFor={id} className="text-sm font-medium text-fg">
      {label}
      {isRequired && (
        <span aria-hidden="true" className="text-danger">
          {' *'}
        </span>
      )}
    </label>
    {children}
    {note}
  </div>
);

export function Field({ name, label, hint, className, defaultValue, ...props }: Labelled & ComponentProps<'input'>) {
  const { typed, control, note } = useField({ name, hint });
  return (
    <Frame id={control.id} label={label} isRequired={props.required} className={className} note={note}>
      <input {...props} {...control} key={typed} defaultValue={typed ?? defaultValue} className={CONTROL} />
    </Frame>
  );
}

export function TextField({
  name,
  label,
  hint,
  className,
  defaultValue,
  ...props
}: Labelled & ComponentProps<'textarea'>) {
  const { typed, control, note } = useField({ name, hint });
  return (
    <Frame id={control.id} label={label} isRequired={props.required} className={className} note={note}>
      <textarea
        rows={4}
        {...props}
        {...control}
        key={typed}
        defaultValue={typed ?? defaultValue}
        className={cn(CONTROL, 'h-auto resize-y py-2')}
      />
    </Frame>
  );
}

export function SelectField({
  name,
  label,
  hint,
  className,
  defaultValue,
  children,
  ...props
}: Labelled & ComponentProps<'select'>) {
  const { typed, control, note } = useField({ name, hint });
  return (
    <Frame id={control.id} label={label} isRequired={props.required} className={className} note={note}>
      <select {...props} {...control} key={typed} defaultValue={typed ?? defaultValue} className={CONTROL}>
        {children}
      </select>
    </Frame>
  );
}
