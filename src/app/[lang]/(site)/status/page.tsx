import type { Metadata } from 'next';

import { cn } from '@/lib/cn';
import { DAY, daysOf, upShare } from '@/lib/uptime';
import { metadataOf } from '@/server/metadata';
import { getStatus } from '@/server/uplink';
import { languageOf } from '@/server/words';

type Props = { params: Promise<{ lang: string }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { lang, t } = await languageOf(params);
  return metadataOf({ lang, path: '/status', title: t('nav.status'), description: t('status.text') });
};

export default async function StatusPage({ params }: Props) {
  const { lang, t, formats } = await languageOf(params);
  const { services, incidents } = await getStatus(lang);
  const now = new Date().getTime();
  const isBad = incidents.some(({ from, to }) => from <= now && now < to);
  return (
    <div className="mx-auto w-full max-w-5xl px-4 pt-10 pb-24 sm:px-6">
      <h1 className="font-display text-4xl leading-tight font-extrabold text-balance sm:text-6xl">
        {t(isBad ? 'status.titleBad' : 'status.title')}
      </h1>
      <p className="mt-3 max-w-2xl text-xl text-pretty">{t('status.text')}</p>
      <ul className="mt-10 flex flex-col gap-8">
        {services.map((service) => (
          <li key={service.slug}>
            <p className="mb-2 flex justify-between gap-4 text-xl">
              <strong>{service.name}</strong>
              <span className="tabular-nums">
                {t('status.up', {
                  share: `\u2066${(Math.floor(upShare(service.downs, { from: now - 90 * DAY, to: now }) * 100_000) / 1000).toFixed(3)}%\u2069`,
                })}
              </span>
            </p>
            <ol className="flex h-14 items-end gap-px sm:gap-[3px]" dir="ltr">
              {daysOf(service.downs, now).map(({ day, minutes }, index) => {
                const about = t(minutes ? 'status.dayBad' : 'status.day', {
                  day: formats.date(day, 'day'),
                  minutes: t('status.minutes', { count: minutes }),
                });
                return (
                  <li
                    key={day}
                    title={about}
                    className={cn(
                      'h-full min-w-0 flex-1 rounded-[1px] transition-transform hover:scale-y-110',
                      minutes ? 'bg-danger' : 'bg-accent/75',
                      index < 45 && 'max-sm:hidden',
                    )}
                    style={minutes ? { height: `${Math.max(28, 100 - minutes)}%` } : undefined}
                  >
                    {minutes > 0 && <span className="sr-only">{about}</span>}
                  </li>
                );
              })}
            </ol>
          </li>
        ))}
      </ul>
      <p className="mt-2 flex justify-between text-fg-muted max-sm:justify-end" dir="ltr">
        <span className="max-sm:hidden">{t('status.ago')}</span>
        <span>{t('status.today')}</span>
      </p>
      <h2 className="mt-16 mb-6 font-display text-3xl font-extrabold">{t('status.past')}</h2>
      <ol className="flex flex-col gap-6">
        {incidents.map((incident) => (
          <li key={incident.id} className="rounded-lg bg-surface p-5 sm:p-7">
            <h3 className="text-2xl font-bold">{incident.title}</h3>
            <p className="text-lg text-fg-muted">
              {formats.date(new Date(incident.from).toISOString(), 'date')},{' '}
              {services.find(({ slug }) => slug === incident.service)?.name},{' '}
              {t('status.lasted', { minutes: t('status.minutes', { count: incident.minutes }) })}
            </p>
            <ol className="mt-4 flex flex-col gap-3 border-s-4 border-border ps-5">
              {incident.said.map(({ at, text }) => (
                <li key={at} className="flex gap-3 text-lg">
                  <span className="shrink-0 font-mono text-base leading-7 text-fg-muted">{at.slice(11, 16)}</span>
                  <p className="text-pretty">{text}</p>
                </li>
              ))}
            </ol>
          </li>
        ))}
      </ol>
    </div>
  );
}
