import { describe, expect, it } from 'vitest';

import { answerOf, BEAT, chanceOf, penAt, stepsSince, voltage } from './beat';
import { type Article, blocksOf, search } from './docs';
import { DAY, daysOf, planFor, priceOf, upShare } from './uptime';

describe('the beat', () => {
  it('goes up once and rests', () => {
    expect(voltage(0.32)).toBeGreaterThan(0.9);
    expect(Math.abs(voltage(0.8))).toBeLessThan(0.01);
  });
  it('is flat while the plug is out, and until the next beat', () => {
    const cuts = [{ from: BEAT * 2, to: BEAT * 3.1 }];
    const peak = (beat: number) => penAt(BEAT * (beat + 0.32), cuts);
    expect([peak(1) > 0.9, peak(2), peak(3), peak(4) > 0.9]).toEqual([true, 0, 0, true]);
  });
  it('starts things one after the other', () => {
    expect([0, 1, 2, 3, 6].map((seconds) => stepsSince(seconds).length)).toEqual([0, 1, 2, 3, 4]);
  });
  it('makes up the same answers every time', () => {
    expect(answerOf('https://a.example', 7)).toBe(answerOf('https://a.example', 7));
    expect(new Set(Array.from({ length: 50 }, (_, index) => chanceOf(String(index)))).size).toBe(50);
  });
});

describe('uptime', () => {
  const now = Date.parse('2027-01-10T12:00:00Z');
  const down = { from: Date.parse('2027-01-08T23:30:00Z'), to: Date.parse('2027-01-09T01:00:00Z') };
  it('puts trouble on the days it fell on', () => {
    expect(daysOf([down], now, 4).map(({ minutes }) => minutes)).toEqual([0, 30, 60, 0]);
    expect(daysOf([], now).at(-1)?.day).toBe('2027-01-10');
  });
  it('is the share that is left', () => {
    expect(upShare([down], { from: now - 10 * DAY, to: now })).toBeCloseTo(1 - 1.5 / 240);
    expect(upShare([], { from: 0, to: 1 })).toBe(1);
  });
});

it('finds the smallest plan, and two months free', () => {
  expect([1, 5, 6, 50, 51, 900].map((count) => planFor(count).slug)).toEqual([
    'solo',
    'solo',
    'crew',
    'crew',
    'fleet',
    'fleet',
  ]);
  expect([priceOf(1200, false), priceOf(1200, true)]).toEqual([1200, 1000]);
});

describe('the docs', () => {
  it('are text, headings and code', () => {
    expect(blocksOf('One.\n\n## Two\n\n```\na\n\nb\n```\n\nThree').map(({ kind, text }) => [kind, text])).toEqual([
      ['text', 'One.'],
      ['heading', 'Two'],
      ['code', 'a\n\nb'],
      ['text', 'Three'],
    ]);
  });
  const articles: Article[] = [
    { slug: 'a', part: '', title: 'Webhooks', body: 'We send JSON when something goes down.' },
    { slug: 'b', part: '', title: 'Going down', body: 'Two looks.' },
    { slug: 'c', part: '', title: 'الشهادات', body: 'بتسمع عن الشّهادة قبل ما تنتهي.' },
  ];
  it('are searched by every word, titles first', () => {
    expect(search(articles, 'Down').map(({ article }) => article.slug)).toEqual(['b', 'a']);
    expect(search(articles, 'json down').map(({ article }) => article.slug)).toEqual(['a']);
    expect(search(articles, 'json certificate')).toEqual([]);
    expect(search(articles, '  ')).toEqual([]);
  });
  it('show the word where it was found, marks and all', () => {
    expect(search(articles, 'json')[0]?.around[1]).toBe('JSON');
    expect(search(articles, 'شهاده')[0]?.around[1]).toBe('شّهادة');
  });
});
