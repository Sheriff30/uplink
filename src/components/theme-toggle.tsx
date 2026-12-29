'use client';

import { useSyncExternalStore } from 'react';
import { Moon, Sun } from 'lucide-react';

import { useLanguage } from '@/lib/words-context';
import { Button } from '@/ui';

const watch = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ['class'] });
  return () => observer.disconnect();
};
const isDarkNow = () => document.documentElement.classList.contains('dark');

export function ThemeToggle() {
  const { t } = useLanguage();
  const isDark = useSyncExternalStore(watch, isDarkNow, () => false);
  const handlePress = () => {
    document.documentElement.classList.toggle('dark', !isDark);
    try {
      localStorage.setItem('theme', isDark ? 'light' : 'dark');
    } catch {
      // Storage blocked: it lasts for this visit.
    }
  };
  const label = t(isDark ? 'site.toLight' : 'site.toDark');
  return (
    <Button variant="ghost" size="icon" aria-label={label} title={label} onClick={handlePress}>
      {isDark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
    </Button>
  );
}
