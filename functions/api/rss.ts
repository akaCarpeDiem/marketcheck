/**
 * Live RSS 2.0 feed of Market Check's top ranked money & market stories.
 * Served at /api/rss so visitors can subscribe in any feed reader.
 */
import { handleNewsBoard } from './newsboard';

type Env = { LAYOUTS?: KVNamespace; REDDIT_CLIENT_ID?: string; REDDIT_CLIENT_SECRET?: string };

const esc = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const onRequestGet: PagesFunction<Env> = async (ctx) => {
  const topics = ['markets', 'investing', 'crypto', 'technology'];
  const items: { title: string; link: string; source: string; summary: string; pub: string; topic: string; heat: number; score: number }[] = [];
  const seen = new Set<string>();

  await Promise.all(
    topics.map(async (topic) => {
      try {
        const res = await handleNewsBoard(
          new Request(`https://marketcheck.money/api/newsboard?topic=${topic}&board=live`),
          ctx.env,
          ctx.waitUntil.bind(ctx),
        );
        if (!res.ok) return;
        const data = (await res.json()) as {
          label?: string;
          stories?: Array<{ id: string; title: string; link: string; source: string; summary?: string; publishedAt?: string | null; heat: number; score: number }>;
        };
        for (const s of (data.stories ?? []).slice(0, 5)) {
          if (seen.has(s.id)) continue;
          seen.add(s.id);
          items.push({
            title: s.title,
            link: s.link,
            source: s.source,
            summary: s.summary || '',
            pub: s.publishedAt ? new Date(s.publishedAt).toUTCString() : new Date().toUTCString(),
            topic: data.label || topic,
            heat: s.heat,
            score: s.score,
          });
        }
      } catch {
        /* ignore single-topic failure */
      }
    }),
  );

  items.sort((a, b) => b.score - a.score);
  const top = items.slice(0, 25);
  const now = new Date().toUTCString();
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>Market Check — Top Ranked Market &amp; Money News</title>
  <link>https://marketcheck.money/news/</link>
  <atom:link href="https://marketcheck.money/api/rss" rel="self" type="application/rss+xml" />
  <description>The biggest market, investing, crypto and tech stories ranked by multi-outlet coverage and public engagement signals on marketcheck.money.</description>
  <language>en-us</language>
  <lastBuildDate>${now}</lastBuildDate>
${top
  .map(
    (s) => `  <item>
    <title>${esc(s.title)}</title>
    <link>${esc(s.link)}</link>
    <guid isPermaLink="true">${esc(s.link)}</guid>
    <pubDate>${esc(s.pub)}</pubDate>
    <category>${esc(s.topic)}</category>
    <description>${esc(`${s.source} · Attention score ${s.heat}/100${s.summary ? ` — ${s.summary}` : ''}`)}</description>
  </item>`,
  )
  .join('\n')}
</channel>
</rss>`;

  return new Response(xml, {
    headers: {
      'content-type': 'application/rss+xml; charset=utf-8',
      'cache-control': 'public, max-age=300, s-maxage=600',
      'x-content-type-options': 'nosniff',
    },
  });
};
