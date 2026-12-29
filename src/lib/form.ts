import type { z } from 'zod';

/** What a form's action answers. Every text is a key in the words, so it follows the page's language. */
export type FormState = {
  /** What went wrong with the whole form. */
  problem?: string;
  /** What is wrong with a field, by its name. */
  errors?: Record<string, string>;
  /** What was typed: a form is never emptied by a mistake. */
  values?: Record<string, string>;
  /** It went through; what to say about it. */
  done?: string;
};
export type FormAction = (state: FormState, form: FormData) => Promise<FormState>;

export const typedIn = (form: FormData): Record<string, string> =>
  Object.fromEntries(
    [...form].flatMap(([name, value]) => (typeof value === 'string' && !/password/i.test(name) ? [[name, value]] : [])),
  );

/** Checks a form against its schema: its data, or the state that says what is wrong. */
export const readForm = <TSchema extends z.ZodType>(
  schema: TSchema,
  form: FormData,
): { data: z.output<TSchema>; failed?: never } | { data?: never; failed: FormState } => {
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (parsed.success) return { data: parsed.data };
  const errors: Record<string, string> = {};
  for (const { path, message } of parsed.error.issues) errors[String(path[0])] ??= message;
  return { failed: { errors, values: typedIn(form) } };
};
