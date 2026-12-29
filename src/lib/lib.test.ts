import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import { readForm } from './form';
import { formatsOf } from './formats';
import { preferredLang, safeNext, to } from './lang';
import { translator } from './words';

describe('the language', () => {
  it('is the one the browser asks for first', () => {
    expect(preferredLang('fr-FR, ar-EG;q=0.8, en;q=0.9')).toBe('en');
    expect(preferredLang('ar-EG,ar;q=0.9,en;q=0.5')).toBe('ar');
    expect(preferredLang('en;q=0, ar;q=0.1')).toBe('ar');
    expect(preferredLang(null)).toBe('en');
    expect([to('ar', '/'), to('en', '/x')]).toEqual(['/ar', '/en/x']);
  });

  it('counts, and fills in the blanks', () => {
    const words = { cart: { items: 'nothing | {count} thing | {count} things' } };
    const t = translator(words, 'en');
    expect([0, 1, 7].map((count) => t('cart.items', { count }))).toEqual(['nothing', '1 thing', '7 things']);
    const arabic = translator({ n: 'صفر | واحد | اثنان | {count} قليل | {count} كثير | {count} غير' }, 'ar');
    expect([0, 1, 2, 5, 11, 100].map((count) => arabic('n', { count }))).toEqual([
      'صفر',
      'واحد',
      'اثنان',
      '5 قليل',
      '11 كثير',
      '100 غير',
    ]);
    expect(t('cart.gone')).toBe('cart.gone');
  });

  it('writes money and days', () => {
    const { money, date } = formatsOf('en');
    expect([money(1250), money(1200)].map((text) => text.replaceAll(/[\u2066\u2069]/g, ''))).toEqual(['$12.50', '$12']);
    expect(date('2027-01-04', 'day')).toBe('Jan 4');
  });
});

describe('a next page', () => {
  it('never leaves the site', () => {
    for (const next of [
      '//evil.example',
      '/\\evil.example',
      'https://evil.example',
      'javascript:alert(1)',
      '',
      undefined,
      5,
    ])
      expect(safeNext(next, '/en')).toBe('/en');
    expect(safeNext('/ar/orders?page=2', '/en')).toBe('/ar/orders?page=2');
  });
});

describe('a form', () => {
  it('keeps what was typed, but never a password', () => {
    const form = new FormData();
    form.set('email', 'nope');
    form.set('password', 'secret');
    const { failed } = readForm(z.object({ email: z.email('errors.email') }), form);
    expect(failed).toEqual({ errors: { email: 'errors.email' }, values: { email: 'nope' } });
  });
});
