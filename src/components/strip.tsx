'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, MapPin, PhoneCall, Plug, TriangleAlert, Unplug } from 'lucide-react';

import { cn } from '@/lib/cn';
import { type Cut, penAt, stepsSince } from '@/lib/beat';
import { useLanguage } from '@/lib/words-context';
import { Button } from '@/ui';

/** How many seconds of paper go past, and where on it the pen is. */
const [SECONDS, PEN] = [9, 0.86];
const ICONS = { missed: TriangleAlert, second: MapPin, called: PhoneCall, answered: Check };
const clock = () => performance.now() / 1000;

/** A site's pulse, drawn as it happens. Pull its plug, and see who is woken. */
export function Strip() {
  const { t } = useLanguage();
  const paper = useRef<HTMLCanvasElement>(null);
  const cuts = useRef<Cut[]>([]);
  const [pulledAt, setPulledAt] = useState<number | null>(null);
  const [since, setSince] = useState(0);
  const [lasted, setLasted] = useState<number | null>(null);
  const isOut = pulledAt !== null;

  useEffect(() => {
    const canvas = paper.current;
    const pen = canvas?.getContext('2d');
    if (!canvas || !pen) return;
    const isStill = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    const draw = () => {
      const { clientWidth: width, clientHeight: height } = canvas;
      const scale = Math.min(2, window.devicePixelRatio);
      if (canvas.width !== Math.round(width * scale)) {
        canvas.width = Math.round(width * scale);
        canvas.height = Math.round(height * scale);
      }
      pen.setTransform(scale, 0, 0, scale, 0, 0);
      pen.clearRect(0, 0, width, height);
      const now = clock();
      // A wide page shows more of it, at the same pace.
      const shown = SECONDS * Math.max(0.45, width / 1280);
      const middle = height * 0.68;
      const yAt = (at: number) => middle - penAt(at, cuts.current) * height * 0.52 - Math.sin(at * 9) * 0.6;
      const end = width * PEN;
      pen.beginPath();
      for (let x = 0; x <= end; x += 1.5) pen.lineTo(x, yAt(now - ((end - x) / width) * shown));
      pen.strokeStyle = getComputedStyle(canvas).color;
      pen.lineWidth = 3.5;
      pen.lineJoin = 'round';
      pen.stroke();
      pen.beginPath();
      pen.arc(end, yAt(now), 7, 0, Math.PI * 2);
      pen.fillStyle = pen.strokeStyle;
      pen.fill();
      if (!isStill) frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
    // Without movement, the line is drawn again when something has changed.
  }, [pulledAt]);

  useEffect(() => {
    if (pulledAt === null) return;
    const timer = setInterval(() => setSince(clock() - pulledAt), 200);
    return () => clearInterval(timer);
  }, [pulledAt]);

  const handleToggle = () => {
    const now = clock();
    if (pulledAt === null) {
      cuts.current = [...cuts.current.slice(-4), { from: now, to: null }];
      setSince(0);
      setLasted(null);
      setPulledAt(now);
      return;
    }
    cuts.current = cuts.current.map((cut) => (cut.to === null ? { ...cut, to: now } : cut));
    setLasted(Math.round(now - pulledAt));
    setPulledAt(null);
  };

  return (
    <div>
      <p className="sr-only">{t('strip.about')}</p>
      <canvas
        ref={paper}
        aria-hidden="true"
        className={cn('block h-56 w-full transition-colors sm:h-72', isOut ? 'text-danger' : 'text-accent')}
      />
      <div className="mx-auto grid max-w-6xl items-start gap-6 px-4 sm:px-6 md:grid-cols-[auto_1fr] md:gap-10">
        <div className="flex flex-col items-start gap-2">
          <Button variant={isOut ? 'accent' : 'primary'} size="lg" onClick={handleToggle} className="h-14 px-6 text-lg">
            {isOut ? <Plug aria-hidden="true" /> : <Unplug aria-hidden="true" />}
            {t(isOut ? 'strip.push' : 'strip.pull')}
          </Button>
          <p className="text-base text-fg-muted">{t('strip.try')}</p>
        </div>
        <ol aria-live="polite" className="flex min-h-44 flex-col gap-2 text-lg">
          {!isOut && lasted === null && (
            <li className="flex items-center gap-3 pt-3">
              <Check aria-hidden="true" className="size-5 text-success" />
              <span dir="ltr" className="font-mono text-base">
                {t('strip.site')}
              </span>
              {t('strip.ok')}
            </li>
          )}
          {isOut &&
            stepsSince(since).map(({ key, after }) => {
              const Icon = ICONS[key];
              return (
                <li key={key} className="flex animate-in items-center gap-3 fade-in slide-in-from-bottom-2">
                  <Icon
                    aria-hidden="true"
                    className={cn(
                      'size-5 shrink-0',
                      key === 'called' && 'rings text-accent',
                      key === 'missed' && 'text-danger',
                      key === 'answered' && 'text-success',
                    )}
                  />
                  <span dir="ltr" className="w-14 shrink-0 font-mono text-base text-fg-muted">
                    +{after.toFixed(1)}
                  </span>
                  {t(`strip.${key}`)}
                </li>
              );
            })}
          {lasted !== null && (
            <li className="flex animate-in items-center gap-3 pt-3 fade-in">
              <Check aria-hidden="true" className="size-5 shrink-0 text-success" />
              {t('strip.back', { seconds: t('strip.seconds', { count: lasted }) })}
            </li>
          )}
        </ol>
      </div>
    </div>
  );
}
