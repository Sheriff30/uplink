import type { Metadata } from 'next';
import { Activity } from 'lucide-react';

import { openDemo } from '@/actions/monitors';
import { AddMonitor } from '@/components/add-monitor';
import { HiddenFields } from '@/components/auth-heading';
import { MonitorRow } from '@/components/monitor-row';
import { metadataOf } from '@/server/metadata';
import { getMonitors } from '@/server/uplink';
import { languageOf } from '@/server/words';
import { Empty, SubmitButton } from '@/ui';

type Props = { params: Promise<{ lang: string }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { lang, t } = await languageOf(params);
  return metadataOf({ lang, path: '/monitors', title: t('nav.monitors'), isPrivate: true });
};

export default async function MonitorsPage({ params }: Props) {
  const { lang, t, formats } = await languageOf(params);
  const monitors = await getMonitors();
  const now = new Date().getTime();
  if (!monitors.length)
    return (
      <Empty icon={<Activity />} title={t('mine.empty')} text={t('mine.emptyText')} className="py-28">
        <AddMonitor />
        <form action={openDemo}>
          <HiddenFields lang={lang} />
          <SubmitButton variant="outline" size="lg">
            {t('mine.demo')}
          </SubmitButton>
        </form>
      </Empty>
    );
  const down = monitors.filter(({ isPaused, outages }) => !isPaused && outages.some((each) => each.to === null)).length;
  const log = monitors
    .flatMap(({ name, outages }) => outages.map((each) => ({ ...each, name })))
    .sort((a, b) => b.from - a.from);
  const lasted = (from: number, until: number) => t('mine.for', { count: Math.round((until - from) / 60_000) });
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-8 pb-24 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className={`font-display text-3xl font-extrabold sm:text-4xl ${down ? 'text-danger' : ''}`}>
          {down ? t('mine.someDown', { count: down }) : t('mine.allUp')}
        </h1>
        <AddMonitor />
      </div>
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <ul className="flex flex-col gap-4">
          {monitors.map((monitor) => (
            <MonitorRow
              key={`${monitor.id}${monitor.outages[0]?.id}${monitor.outages[0]?.to}`}
              monitor={monitor}
              serverNow={now}
            />
          ))}
        </ul>
        <aside className="lg:sticky lg:top-6">
          {log.length > 0 && (
            <>
              <h2 className="mb-3 text-2xl font-bold">{t('mine.log')}</h2>
              <ol className="flex flex-col gap-4 border-s-4 border-border ps-4">
                {log.slice(0, 8).map((each) => (
                  <li key={each.id} className="text-lg text-pretty">
                    <span className="block text-base text-fg-muted">
                      {formats.date(new Date(each.from).toISOString(), 'moment')}
                    </span>
                    {t('mine.logDown', { name: each.name })}{' '}
                    {each.to ? t('mine.logBack', { for: lasted(each.from, each.to) }) : t('mine.logStill')}
                  </li>
                ))}
              </ol>
            </>
          )}
          <p className="mt-6 text-base text-fg-muted">{t('mine.sample')}</p>
        </aside>
      </div>
    </div>
  );
}
