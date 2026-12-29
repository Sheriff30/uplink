import type { Lang } from './lang';

export type Words = { [key: string]: string | Words };
export type Values = Record<string, string | number>;
/** Finds the words for a key, and fills in their blanks. */
export type Translate = (key: string, values?: Values) => string;

const CATEGORIES = ['zero', 'one', 'two', 'few', 'many', 'other'] as const;

/** Which of a text's forms a number takes. English writes none, one and more; Arabic has all six. */
export const formOf = (lang: Lang, count: number, forms: number) => {
  if (lang === 'ar') return Math.min(CATEGORIES.indexOf(new Intl.PluralRules('ar').select(count)), forms - 1);
  return Math.min(count, 2);
};

const find = (words: Words, key: string) =>
  key
    .split('.')
    .reduce<string | Words | undefined>((at, part) => (typeof at === 'object' ? at[part] : undefined), words);

export const translator =
  (words: Words, lang: Lang): Translate =>
  (key, values = {}) => {
    const found = find(words, key);
    if (typeof found !== 'string') return key;
    const forms = found.split(' | ');
    const text = typeof values.count === 'number' ? (forms[formOf(lang, values.count, forms.length)] ?? found) : found;
    return text.replaceAll(/\{(\w+)\}/g, (blank, name: string) => String(values[name] ?? blank));
  };
