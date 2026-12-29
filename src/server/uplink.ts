import 'server-only';

import { cache } from 'react';
import { z } from 'zod';

import type { Article } from '@/lib/docs';
import type { Lang } from '@/lib/lang';

import { supabase } from './supabase';
import { getUser } from './user';

export const getArticles = cache(async (lang: Lang): Promise<Article[]> => {
  const { data, error } = await (await supabase()).from('articles').select('*').order('position');
  if (error) throw error;
  return data.map((row) => ({
    slug: row.slug,
    part: row.part,
    title: lang === 'ar' ? row.title_ar : row.title,
    body: lang === 'ar' ? row.body_ar : row.body,
  }));
});

export const getChanges = cache(async (lang: Lang) => {
  const { data, error } = await (await supabase()).from('changes').select('*').order('day', { ascending: false });
  if (error) throw error;
  return data.map((row) => ({
    id: row.id,
    day: row.day,
    tag: row.tag,
    title: lang === 'ar' ? row.title_ar : row.title,
    body: lang === 'ar' ? row.body_ar : row.body,
  }));
});

const Said = z.array(z.object({ after: z.number(), en: z.string(), ar: z.string() }));
export const getStatus = cache(async (lang: Lang) => {
  const db = await supabase();
  const [services, incidents] = await Promise.all([
    db.from('services').select('*').order('position'),
    db.from('incidents').select('*').order('at', { ascending: false }),
  ]);
  const error = services.error ?? incidents.error;
  if (error) throw error;
  const isAr = lang === 'ar';
  const all = (incidents.data ?? []).map((row) => {
    const from = Date.parse(row.at);
    return {
      id: row.id,
      service: row.service,
      minutes: row.minutes,
      from,
      to: from + row.minutes * 60_000,
      title: isAr ? row.title_ar : row.title,
      said: Said.parse(row.said)
        .map(({ after, en, ar }) => ({ at: new Date(from + after * 60_000).toISOString(), text: isAr ? ar : en }))
        .reverse(),
    };
  });
  return {
    incidents: all,
    services: (services.data ?? []).map((row) => ({
      slug: row.slug,
      name: isAr ? row.name_ar : row.name,
      downs: all.filter(({ service }) => service === row.slug),
    })),
  };
});

export const EVERY = ['quarter', 'one', 'five'] as const;
export type Monitor = {
  id: string;
  name: string;
  url: string;
  every: (typeof EVERY)[number];
  isPaused: boolean;
  madeAt: number;
  /** The latest first. The one that isn't over has no end. */
  outages: { id: string; from: number; to: number | null }[];
};
export const getMonitors = cache(async (): Promise<Monitor[]> => {
  if (!(await getUser())) return [];
  const { data, error } = await (
    await supabase()
  )
    .from('monitors')
    .select('*, outages(*)')
    .order('made_at')
    .order('began_at', { referencedTable: 'outages', ascending: false });
  if (error) throw error;
  return data.map((row) => ({
    id: row.id,
    name: row.name,
    url: row.url,
    every: EVERY.find((each) => each === row.every) ?? 'one',
    isPaused: row.is_paused,
    madeAt: Date.parse(row.made_at),
    outages: row.outages.map((each) => ({
      id: each.id,
      from: Date.parse(each.began_at),
      to: each.ended_at ? Date.parse(each.ended_at) : null,
    })),
  }));
});
