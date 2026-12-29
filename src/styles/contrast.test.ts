import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { contrast } from '@/testing/contrast';

const TEXT = 4.5;
const UI = 3;

/** [foreground role, background role, minimum ratio] */
const PAIRS: readonly (readonly [string, string, number])[] = [
  ['fg', 'canvas', TEXT],
  ['code-muted', 'code-surface', TEXT],
  ['code-foreground', 'code-surface', TEXT],
  ['fg', 'surface', TEXT],
  ['fg', 'surface-raised', TEXT],
  ['fg', 'surface-sunken', TEXT],
  ['fg-muted', 'canvas', TEXT],
  ['fg-muted', 'surface', TEXT],
  ['fg-muted', 'surface-raised', TEXT],
  ['fg-muted', 'surface-sunken', TEXT],
  ['accent', 'surface', TEXT],
  ['success', 'surface', TEXT],
  ['warning', 'surface', TEXT],
  ['danger', 'surface', TEXT],
  ['info', 'surface', TEXT],
  ['accent-fg', 'accent', TEXT],
  ['fg-inverse', 'fg', TEXT],
  ['fg-inverse', 'fg-hover', TEXT],
  ['fg-inverse', 'fg-pressed', TEXT],
  ['accent-fg', 'accent-hover', TEXT],
  ['danger-fg', 'danger-hover', TEXT],
  ['success-fg', 'success', TEXT],
  ['warning-fg', 'warning', TEXT],
  ['danger-fg', 'danger', TEXT],
  ['info-fg', 'info', TEXT],
  ['border-strong', 'surface', UI],
  ['ring', 'surface', UI],
  ['ring', 'canvas', UI],
  ['fg-subtle', 'surface', UI],
  ['chart-1', 'surface', UI],
  ['chart-2', 'surface', UI],
  ['chart-3', 'surface', UI],
  ['chart-4', 'surface', UI],
  ['chart-5', 'surface', UI],
  ['chart-6', 'surface', UI],
  ['ink', 'surface', UI],
  ['ink', 'canvas', UI],
  ['rule-strong', 'surface', UI],
  ['rule-strong', 'surface-raised', UI],
];

const read = (name: string) => readFileSync(`src/styles/${name}.css`, 'utf8');

/** The variables that a stylesheet sets for a selector; none when it doesn't have it. */
const variables = (css: string, selector: string): Record<string, string> => {
  const [, block = ''] = css.split(`${selector} {`);
  return Object.fromEntries(
    [...block.slice(0, block.indexOf('}')).matchAll(/--([\w-]+)\s*:([^;]+);/g)].map(([, name = '', value = '']) => [
      name,
      value.trim(),
    ]),
  );
};

/** A colour as the app shows it: `accent.css` over `tokens.css` over the palette. */
const colourOf = (mode: string) => {
  const all: Record<string, string> = {
    ...variables(read('palette'), ':root'),
    ...variables(read('tokens'), mode),
    ...variables(read('accent'), mode),
  };
  const resolve = (name: string): string => {
    const value = all[name] ?? '';
    const [, reference] = /^var\(--([\w-]+)\)$/.exec(value) ?? [];
    return reference ? resolve(reference) : value;
  };
  return resolve;
};

describe.each(['.light', '.dark'])('the colours of %s (WCAG AA)', (mode) => {
  it.each(PAIRS)('%s on %s is at least %d:1', (foreground, background, minimum) => {
    const colour = colourOf(mode);
    expect(contrast(colour(foreground), colour(background))).toBeGreaterThanOrEqual(minimum);
  });
});
