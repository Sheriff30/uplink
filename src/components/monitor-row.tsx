'use client';

import { useEffect, useState } from 'react';

import { pauseMonitor, pullPlug, removeMonitor } from '@/actions/monitors';
import { cn } from '@/lib/cn';
import { answerOf } from '@/lib/beat';
import { DAY, upShare } from '@/lib/uptime';
import { useLanguage } from '@/lib/words-context';
import type { Monitor } from '@/server/uplink';
import { ActionForm, Button, Dialog, SubmitButton } from '@/ui';

import { Trace } from './trace';

/** The sample's beats come quicker than anyone would pay for, so that there is something to see. */
const TICK = 3000;
export function MonitorRow({ monitor, serverNow }: { monitor: Monitor; serverNow: number }) {
  const { t } = useLanguage();
  const [now, setNow] = useState(serverNow);
  useEffect(() => {
    const ahead = Date.now() - serverNow;
    const timer = setInterval(() => setNow(Date.now() - ahead), TICK);
    return () => clearInterval(timer);
  }, [serverNow]);
  const open = monitor.outages.find(({ to }) => to === null);
  const beat = Math.floor(now / TICK);
  const from = Math.max(monitor.madeAt, now - 30 * DAY);
  const share = upShare(
    monitor.outages.map((each) => ({ from: each.from, to: each.to ?? now })),
    { from, to: Math.max(now, from + 1) },
  );
  const id = <input type="hidden" name="id" value={monitor.id} />;
  return (
    <li
      className={cn(
        'rounded-lg border-2 bg-surface p-5',
        open && !monitor.isPaused ? 'border-danger' : 'border-transparent',
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-1">
        <div className="min-w-0">
          <h2 className="text-2xl font-bold break-words">
            <bdi>{monitor.name}</bdi>
          </h2>
          <p dir="ltr" className="truncate font-mono text-sm text-fg-muted rtl:text-end">
            {monitor.url}
          </p>
        </div>
        <p
          className={cn(
            'text-lg font-semibold',
            monitor.isPaused ? 'text-fg-muted' : open ? 'text-danger' : 'text-success',
          )}
        >
          {monitor.isPaused
            ? t('mine.paused')
            : open
              ? t('mine.down', { for: t('mine.for', { count: Math.floor((now - open.from) / 60_000) }) })
              : t('mine.up')}
        </p>
      </div>
      <div className="paper my-4 overflow-hidden rounded-md border border-border bg-canvas py-1" dir="ltr">
        <Trace url={monitor.url} beat={beat} isDown={!!open} isPaused={monitor.isPaused} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex flex-wrap gap-x-5 text-md">
          {!monitor.isPaused && !open && (
            <span className="min-w-20 tabular-nums">{t('mine.ms', { ms: answerOf(monitor.url, beat) })}</span>
          )}
          <span>{t('mine.uptime', { share: `\u2066${(Math.floor(share * 10_000) / 100).toFixed(2)}%\u2069` })}</span>
          <span className="text-fg-muted">{t('pricing.every', { every: t(`every.${monitor.every}`) })}</span>
        </p>
        <div className="flex flex-wrap gap-1.5">
          {!monitor.isPaused && (
            <ActionForm action={pullPlug}>
              {id}
              <SubmitButton variant={open ? 'accent' : 'outline'}>{t(open ? 'mine.push' : 'mine.pull')}</SubmitButton>
            </ActionForm>
          )}
          <ActionForm action={pauseMonitor}>
            {id}
            <input type="hidden" name="pause" value={monitor.isPaused ? 'no' : 'yes'} />
            <SubmitButton variant="ghost">{t(monitor.isPaused ? 'mine.resume' : 'mine.pause')}</SubmitButton>
          </ActionForm>
          <Dialog
            trigger={<Button variant="ghost">{t('mine.remove')}</Button>}
            title={t('mine.removeTitle')}
            text={t('mine.removeText')}
          >
            <ActionForm action={removeMonitor} className="flex justify-end">
              {id}
              <SubmitButton variant="danger">{t('mine.removeYes')}</SubmitButton>
            </ActionForm>
          </Dialog>
        </div>
      </div>
    </li>
  );
}
