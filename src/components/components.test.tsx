import { act, fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { renderWith } from '@/testing/render';

import { DocsSearch } from './docs-search';
import { MonitorRow } from './monitor-row';
import { Prices } from './prices';
import { Strip } from './strip';

vi.mock('@/actions/monitors', () => ({
  pullPlug: vi.fn(async () => ({})),
  pauseMonitor: vi.fn(async () => ({})),
  removeMonitor: vi.fn(async () => ({})),
}));
afterEach(() => vi.useRealTimers());

it('pulling the plug wakes one person, and putting it back says for how long', () => {
  vi.useFakeTimers();
  renderWith(<Strip />);
  fireEvent.click(screen.getByRole('button', { name: 'Pull the plug' }));
  act(() => vi.advanceTimersByTime(3000));
  expect(screen.getByText('Karim’s phone rings')).toBeTruthy();
  expect(screen.queryByText(/Karim has it/)).toBeNull();
  act(() => vi.advanceTimersByTime(3000));
  expect(screen.getByText(/Karim has it/)).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Put it back' }));
  expect(screen.getByText('Back after 6 seconds. Everyone is told')).toBeTruthy();
});

it('points at the plan that fits', async () => {
  const { person } = renderWith(<Prices />);
  const card = () => screen.getByText('This one fits').closest('li')?.textContent;
  fireEvent.change(screen.getByRole('slider'), { target: { value: '0' } });
  expect(card()).toContain('Solo');
  fireEvent.change(screen.getByRole('slider'), { target: { value: '100' } });
  expect(card()).toContain('Fleet');
  await person.click(screen.getByLabelText(/Yearly/));
  expect(card()).toContain('$490');
});

describe('the search', () => {
  it('opens with a slash and finds as you type', async () => {
    const { person } = renderWith(
      <DocsSearch articles={[{ slug: 'api', part: 'connect', title: 'The API', body: 'Sixty calls a minute.' }]} />,
    );
    await person.keyboard('/calls');
    expect(screen.getByRole('link', { name: /The API/ }).getAttribute('href')).toBe('/en/docs/api');
    expect(screen.getByText('calls').tagName).toBe('MARK');
    await person.clear(screen.getByRole('searchbox'));
    await person.type(screen.getByRole('searchbox'), 'llama');
    expect(screen.getByText('Nothing says “llama”. Try fewer words.')).toBeTruthy();
  });
});

it('a monitor says since when it is down', () => {
  const now = Date.now();
  const monitor = {
    id: '1',
    name: 'Shop',
    url: 'https://shop.example',
    every: 'one' as const,
    isPaused: false,
    madeAt: now - 86_400_000,
    outages: [{ id: 'a', from: now - 5 * 60_000, to: null }],
  };
  renderWith(<MonitorRow monitor={monitor} serverNow={now} />);
  expect(screen.getByText('Down for 5 minutes')).toBeTruthy();
  expect(screen.getByText(/99\.65%/)).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Put it back' })).toBeTruthy();
});
