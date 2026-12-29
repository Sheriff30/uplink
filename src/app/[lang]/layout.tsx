import type { ReactNode } from 'react';
import type { Metadata } from 'next';

import { THEME_SCRIPT } from '@/components/theme-script';
import { dirOf, LANGS } from '@/lib/lang';
import { SITE_URL } from '@/lib/site';
import { WordsProvider } from '@/lib/words-context';
import { languageOf, wordsOf } from '@/server/words';
import { Toaster } from '@/ui';

import '@/styles/index.css';

type Props = { params: Promise<{ lang: string }>; children: ReactNode };

export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));

export const generateMetadata = async ({ params }: Pick<Props, 'params'>): Promise<Metadata> => {
  const { t } = await languageOf(params);
  return {
    metadataBase: new URL(SITE_URL),
    title: { template: `%s · ${t('site.name')}`, default: t('site.name') },
    description: t('site.description'),
    icons: {
      icon: [
        { url: '/favicon.svg', type: 'image/svg+xml' },
        { url: '/favicon.ico', sizes: '32x32' },
      ],
      apple: '/apple-touch-icon.png',
    },
    manifest: '/site.webmanifest',
  };
};

export default async function RootLayout({ params, children }: Props) {
  const { lang } = await languageOf(params);
  return (
    <html lang={lang} dir={dirOf(lang)} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <WordsProvider lang={lang} words={await wordsOf(lang)}>
          <Toaster>{children}</Toaster>
        </WordsProvider>
      </body>
    </html>
  );
}
