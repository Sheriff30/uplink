import { isLang, to } from '@/lib/lang';
import { SITE_URL } from '@/lib/site';
import { getChanges } from '@/server/uplink';
import { languageOf } from '@/server/words';

const ESCAPED: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' };
const escape = (text: string) => text.replaceAll(/[&<>"']/g, (letter) => ESCAPED[letter] ?? letter);

/** What is new, for whatever still reads feeds. */
export async function GET(_request: Request, { params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) return new Response(null, { status: 404 });
  const { t } = await languageOf(params);
  const link = SITE_URL + to(lang, '/changelog');
  const items = (await getChanges(lang)).map(
    ({ id, day, title, body }) =>
      `<item><title>${escape(title)}</title><description>${escape(body)}</description><link>${link}</link><guid isPermaLink="false">${id}</guid><pubDate>${new Date(day).toUTCString()}</pubDate></item>`,
  );
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${escape(`${t('site.name')}: ${t('changes.title')}`)}</title><link>${link}</link><description>${escape(t('changes.text'))}</description><language>${lang}</language>${items.join('')}</channel></rss>`,
    { headers: { 'content-type': 'application/rss+xml; charset=utf-8', 'cache-control': 'public, max-age=600' } },
  );
}
