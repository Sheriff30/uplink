'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check } from 'lucide-react';

import { cn } from '@/lib/cn';
import { to } from '@/lib/lang';
import { planFor, PLANS, priceOf } from '@/lib/uptime';
import { useLanguage } from '@/lib/words-context';
import { buttonLook } from '@/ui';

/** The handle moves by eye: slowly through the small numbers, and faster through the large. */
const countAt = (step: number) => Math.max(1, Math.round(500 ** (step / 100)));

export function Prices() {
  const { t, lang, formats } = useLanguage();
  const [step, setStep] = useState(40);
  const [isYearly, setIsYearly] = useState(false);
  const count = countAt(step);
  const fits = planFor(count);
  return (
    <>
      <div className="paper rounded-lg border-2 border-fg bg-surface p-6 sm:p-10">
        <label className="block">
          <span className="font-display text-3xl font-extrabold tabular-nums sm:text-5xl">
            {t('pricing.count', { count })}
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={step}
            onChange={(event) => setStep(event.target.valueAsNumber)}
            aria-valuetext={t('pricing.count', { count })}
            className="mt-6 h-11 w-full cursor-grab accent-accent focus-ring"
          />
        </label>
        <fieldset className="mt-4 flex flex-wrap gap-2">
          <legend className="sr-only">{t('pricing.title')}</legend>
          {[false, true].map((each) => (
            <label
              key={String(each)}
              className="flex h-11 cursor-pointer items-center gap-2 rounded-md border-2 border-fg bg-surface px-4 text-lg font-semibold has-checked:bg-fg has-checked:text-canvas has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
            >
              <input
                type="radio"
                name="when"
                checked={isYearly === each}
                onChange={() => setIsYearly(each)}
                className="sr-only"
              />
              {t(each ? 'pricing.year' : 'pricing.month')}
              {each && <span className="text-base font-normal">{t('pricing.yearNote')}</span>}
            </label>
          ))}
        </fieldset>
      </div>
      <ul className="mt-6 grid gap-6 lg:grid-cols-3">
        {PLANS.map((plan) => {
          const isFit = plan === fits;
          const price = priceOf(plan.month, isYearly);
          return (
            <li
              key={plan.slug}
              className={cn(
                'flex flex-col rounded-lg border-2 bg-surface p-6 transition-[border-color,opacity]',
                isFit ? 'border-accent' : 'border-transparent',
              )}
            >
              <h2 className="flex items-center justify-between gap-3 font-display text-2xl font-extrabold">
                {t(`plan.${plan.slug}`)}
                {isFit && (
                  <span className="animate-in rounded-sm bg-accent px-2.5 py-1 font-sans text-base font-semibold tracking-normal text-accent-fg fade-in">
                    {t('pricing.fits')}
                  </span>
                )}
              </h2>
              <p className="mt-5 flex items-baseline gap-2">
                <span className="font-display text-5xl font-extrabold tabular-nums">
                  {price ? formats.money(price) : t('pricing.free')}
                </span>
                {price > 0 && <span className="text-lg">{t('pricing.a')}</span>}
              </p>
              <p className="min-h-7 text-fg-muted">
                {isYearly && price > 0 && t('pricing.billed', { amount: formats.money(plan.month * 10) })}
              </p>
              <p className="mt-3 text-lg font-semibold">{t('pricing.every', { every: t(`every.${plan.every}`) })}</p>
              <p className="text-lg font-semibold">{t('pricing.upTo', { count: plan.most })}</p>
              <ul className="mt-4 mb-6 flex flex-col gap-1.5" aria-label={t('pricing.perks')}>
                {plan.perks.map((perk) => (
                  <li key={perk} className="flex gap-2.5 text-lg">
                    <Check aria-hidden="true" className="mt-1.5 size-4 shrink-0 text-accent" />
                    {t(`perk.${perk}`)}
                  </li>
                ))}
              </ul>
              <Link
                href={to(lang, '/monitors')}
                className={cn(buttonLook({ size: 'lg', variant: isFit ? 'accent' : 'outline' }), 'mt-auto')}
              >
                {t('pricing.choose')}
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
