'use client';

import { useEffect, useState } from 'react';

import { useLanguage } from '@/lib/words-context';

/** Code, and a way to take it. */
export function CodeBlock({ text }: { text: string }) {
  const { t } = useLanguage();
  const [isCopied, setIsCopied] = useState(false);
  useEffect(() => {
    if (!isCopied) return;
    const timer = setTimeout(() => setIsCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [isCopied]);
  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setIsCopied(true);
  };
  return (
    <div dir="ltr" className="relative rounded-md bg-[#17163a] text-[#fdeeed]">
      {/* It scrolls sideways, so it has to be reachable without a mouse. */}
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
      <pre tabIndex={0} className="overflow-x-auto rounded-md p-5 pt-12 font-mono text-sm leading-relaxed focus-ring">
        <code>{text}</code>
      </pre>
      <button
        type="button"
        onClick={handleCopy}
        className="absolute end-2 top-2 cursor-pointer rounded-sm px-3 py-1.5 text-base font-semibold focus-ring hover:bg-[#fdeeed]/15"
      >
        {t(isCopied ? 'docs.copied' : 'docs.copy')}
      </button>
    </div>
  );
}
