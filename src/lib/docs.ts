export type Article = { slug: string; part: string; title: string; body: string };
export type Block = { kind: 'text' | 'heading' | 'code'; text: string };

/** An article as the parts of a page. Never HTML. */
export const blocksOf = (body: string): Block[] =>
  body.split(/^```\n([\s\S]*?)\n```$/m).flatMap((part, index): Block[] =>
    index % 2
      ? [{ kind: 'code', text: part }]
      : part
          .split(/\n\s*\n/)
          .map((text) => text.trim())
          .filter(Boolean)
          .map((text) => (text.startsWith('## ') ? { kind: 'heading', text: text.slice(3) } : { kind: 'text', text })),
  );

/** So that a search finds a word however it was typed: capitals, accents, and the letters Arabic writes in more than one way. */
export const plain = (text: string) =>
  text
    .toLowerCase()
    .replaceAll(/[\u064b-\u0652\u0640]/g, '')
    .replaceAll(/[أإآ]/g, 'ا')
    .replaceAll('ى', 'ي')
    .replaceAll('ة', 'ه')
    .replaceAll('’', "'");

export type Found = {
  article: Article;
  /** A piece of the page around the first word: [before, the word, after]. */ around: [string, string, string];
};
/** The pages that have every word, the ones that have it in their title first. */
export const search = (articles: Article[], query: string): Found[] => {
  const words = plain(query).split(/\s+/).filter(Boolean);
  const [first] = words;
  if (!first) return [];
  return articles
    .map((article) => {
      const [title, body] = [plain(article.title), plain(article.body)];
      const score = words.every((word) => title.includes(word) || body.includes(word))
        ? 1 +
          words.filter((word) => title.includes(word)).length * 10 +
          words.filter((word) => body.includes(word)).length
        : 0;
      return { article, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ article }) => {
      const text = article.body.replaceAll(/```|^## /gm, '').replaceAll(/\s+/g, ' ');
      // Without its marks a text is shorter, so the place is looked for letter by letter.
      const from = [...text].findIndex(
        (_, index) => plain(text.slice(index)).startsWith(first) && !/^[\u064b-\u0652\u0640]/.test(text.slice(index)),
      );
      if (from < 0) return { article, around: [text.slice(0, 90), '', ''] };
      let end = from + first.length;
      while (end < text.length && plain(text.slice(from, end)).length < first.length) end += 1;
      const start = Math.max(0, text.lastIndexOf(' ', Math.max(0, from - 36)) + 1);
      return { article, around: [text.slice(start, from), text.slice(from, end), text.slice(end, end + 80)] };
    });
};
