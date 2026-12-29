import { readdirSync, readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import ar from './ar.json';
import en from './en.json';

type Tree = { [key: string]: string | Tree };

const flat = (tree: Tree, path = ''): [string, string][] =>
  Object.entries(tree).flatMap(([key, value]) =>
    typeof value === 'string' ? [[path + key, value] as [string, string]] : flat(value, `${path}${key}.`),
  );
const blanks = (text: string) => [...new Set(text.match(/\{\w+\}/g))].sort();

describe('the two languages', () => {
  it('have the same keys, none of them empty', () => {
    expect(flat(ar).map(([key]) => key)).toEqual(flat(en).map(([key]) => key));
    for (const [key, text] of [...flat(en), ...flat(ar)]) expect(text.trim(), key).not.toBe('');
  });

  it('fill in the same blanks', () => {
    const arabic = new Map(flat(ar));
    for (const [key, text] of flat(en)) expect(blanks(arabic.get(key) ?? ''), key).toEqual(blanks(text));
  });

  it('have every key the site asks for', () => {
    const known = new Set(flat(en).map(([key]) => key));
    const asked = readdirSync('src', { recursive: true, encoding: 'utf8' })
      .filter((file) => /(?<!\.test)\.tsx?$/.test(file))
      .flatMap((file) => [...readFileSync(`src/${file}`, 'utf8').matchAll(/\bt\('([\w.]+\w)'[,)]|'(errors\.\w+)'/g)])
      .map(([, key, error]) => key ?? error ?? '');
    expect(asked.length).toBeGreaterThan(20);
    expect(asked.filter((key) => !known.has(key))).toEqual([]);
  });
});
