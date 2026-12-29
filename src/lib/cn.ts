import { type ClassValue, clsx } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/** The theme's own names, so `text-2xs text-fg` keeps both and `text-sm text-lg` keeps the last. */
const merge = extendTailwindMerge({
  extend: {
    theme: { spacing: ['control-sm', 'control-md', 'control-lg'] },
    classGroups: { 'font-size': [{ text: ['2xs', 'md', 'figure'] }] },
  },
});

/** Joins classes; a later one wins over an earlier one that sets the same thing. */
export const cn = (...classes: ClassValue[]) => merge(clsx(classes));
