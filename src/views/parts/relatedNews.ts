/**
 * Bridge between live market assets and the News Leaderboard / RSS feeds:
 * - Ticker pills on news cards with live % move (click to inspect the asset)
 * - Related headlines inside the asset drawer and dedicated SEO asset pages
 */
import { lookup, refFromCoin, refFromEquity, refFromYahoo, type AssetRef } from '../../data/assets';
import { crypto, equities } from '../../data/market';
import { loadNews, news, type Headline } from '../../data/news';
import { boards, loadBoard, type BoardStory, type TopicId } from '../../data/newsboard';
import { brandsIn, type Brand } from '../../lib/brands';
import { esc, html, raw } from '../../lib/dom';
import { ago, dir, pct } from '../../lib/format';
import { icon } from '../../lib/icons';

/** Resolve a matched Brand into a live AssetRef. */
export function refFromBrand(b: Brand): AssetRef | null {
  if (b.coin) {
    const c = crypto.get().byId.get(b.coin);
    return c ? refFromCoin(c) : { key: `c:${b.coin}`, sym: b.name.toUpperCase().slice(0, 6), name: b.name, kind: 'crypto', cg: b.coin };
  }
  if (b.stock) {
    const e = equities.get().bySymbol.get(b.stock);
    return e ? refFromEquity(e) : refFromYahoo(b.stock, b.stock, b.name, 'stock');
  }
  if (b.yahoo) {
    const kind = b.yahoo.startsWith('^') ? 'index' : b.yahoo.endsWith('=F') ? 'future' : 'stock';
    return refFromYahoo(b.yahoo, b.name, b.name, kind);
  }
  return null;
}

/** Compact live ticker pills for a news story (e.g. NVDA +2.1%, BTC -1.5%). */
export function storyTickerPills(title: string, summary = ''): string {
  const matched = brandsIn(`${title} ${summary}`, 3);
  if (!matched.length) return '';
  const out: string[] = [];
  for (const b of matched) {
    const ref = refFromBrand(b);
    if (!ref) continue;
    const p = lookup(ref);
    const chg = p.change != null ? `<em class="num ${dir(p.change)}">${pct(p.change, 1)}</em>` : '';
    const q = ref.cg ? `c:${ref.cg}` : (ref.yahoo ?? ref.sym);
    out.push(`<button type="button" class="nb-ticker" data-open-asset="${esc(q)}" title="Open ${esc(ref.name)}"><b>${esc(ref.sym)}</b>${chg}</button>`);
  }
  return out.join('');
}

export type RelatedStory = {
  title: string;
  link: string;
  source: string;
  publishedMs: number | null;
  heat?: number;
};

/** Best News Leaderboard topic to load for a given asset so related news populates quickly. */
export function primaryTopicFor(ref: AssetRef): TopicId {
  if (ref.kind === 'crypto') return 'crypto';
  if (ref.kind === 'future') return 'commodities';
  if (ref.kind === 'index') return 'markets';
  const e = ref.yahoo ? equities.get().bySymbol.get(ref.yahoo) : undefined;
  if (e?.group === 'Technology' || e?.group === 'Communication') return 'technology';
  if (e?.group === 'Health Care') return 'healthcare';
  if (e?.group === 'Energy' || e?.group === 'Materials') return 'commodities';
  if (e?.group === 'Real Estate') return 'real-estate';
  return 'markets';
}

/** Trigger background loading of relevant news feeds for an asset (no-op if already fresh). */
export function warmRelatedNews(ref: AssetRef): void {
  const t = primaryTopicFor(ref);
  void loadBoard(t, 'live');
  void loadNews(t);
  if (t !== 'markets') void loadBoard('markets', 'live');
}

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchesAsset(text: string, ref: AssetRef): boolean {
  // 1. Check curated brand recognizer first (high precision).
  const brands = brandsIn(text, 6);
  for (const b of brands) {
    if (ref.cg && b.coin === ref.cg) return true;
    if (ref.yahoo && (b.stock === ref.yahoo || b.yahoo === ref.yahoo)) return true;
  }
  // 2. Fallback: exact ticker (for 3+ char tickers) or distinct company/coin name.
  const sym = ref.sym.replace(/^\^/, '');
  if (sym.length >= 3 && /^[A-Z0-9-]+$/.test(sym)) {
    const symRe = new RegExp(`(?:\\$|\\b)${escapeRe(sym)}\\b`);
    if (symRe.test(text)) return true;
  }
  const cleanName = ref.name
    .replace(/\b(Inc\.?|Corp\.?|Corporation|Group|Holdings|ETF|Trust|Futures|Index|USD)\b/gi, '')
    .trim();
  if (cleanName.length >= 4) {
    const nameRe = new RegExp(`\\b${escapeRe(cleanName)}\\b`, 'i');
    if (nameRe.test(text)) return true;
  }
  return false;
}

/** Collect matching ranked & RSS stories for an asset, sorted by heat then recency. */
export function relatedStoriesFor(ref: AssetRef, limit = 5): RelatedStory[] {
  const found: RelatedStory[] = [];
  const seen = new Set<string>();

  const push = (s: RelatedStory) => {
    const key = s.link.replace(/[?#].*$/, '').toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    found.push(s);
  };

  for (const entry of boards.get().values()) {
    const list: BoardStory[] = entry.data?.stories ?? [];
    for (const s of list) {
      if (matchesAsset(`${s.title} ${s.summary}`, ref)) {
        const ms = s.publishedAt ? Date.parse(s.publishedAt) : NaN;
        push({
          title: s.title,
          link: s.link,
          source: s.source,
          publishedMs: Number.isFinite(ms) ? ms : null,
          heat: s.heat,
        });
      }
    }
  }

  for (const entry of news.get().values()) {
    const list: Headline[] = entry.items ?? [];
    for (const h of list) {
      if (matchesAsset(`${h.title} ${h.summary ?? ''}`, ref)) {
        push({
          title: h.title,
          link: h.link,
          source: h.source,
          publishedMs: h.publishedMs || null,
        });
      }
    }
  }

  found.sort((a, b) => (b.heat ?? 0) - (a.heat ?? 0) || (b.publishedMs ?? 0) - (a.publishedMs ?? 0));
  return found.slice(0, limit);
}

/** Render the Related Headlines block for drawers and full asset pages. */
export function relatedNewsHtml(ref: AssetRef, limit = 4): string {
  const stories = relatedStoriesFor(ref, limit);
  const topic = primaryTopicFor(ref);
  if (!stories.length) {
    return html`<section class="rel-news">
      <div class="rel-news-head"><h3>${raw(icon.news(14))} Related headlines</h3><a class="btn-link" href="/news/?topic=${topic}">News Leaderboard →</a></div>
      <p class="faint rel-news-empty">No recent headlines specifically mention ${ref.name}. Browse the <a href="/news/?topic=${topic}">top ranked ${topic.replace('-', ' ')} stories</a>.</p>
    </section>`;
  }
  return html`<section class="rel-news">
    <div class="rel-news-head"><h3>${raw(icon.news(14))} Related headlines</h3><a class="btn-link" href="/news/?topic=${topic}">All news →</a></div>
    <ul class="rel-news-list">${raw(
      stories
        .map(
          (s) => html`<li>
            <a href="${s.link}" target="_blank" rel="noopener noreferrer">${s.title}</a>
            <div class="rel-news-meta"><span>${s.source}</span>${raw(s.publishedMs ? `<span>${ago(s.publishedMs)}</span>` : '')}${raw(s.heat ? `<span class="tag tag-brand">Heat ${s.heat}</span>` : '')}</div>
          </li>`,
        )
        .join(''),
    )}</ul>
  </section>`;
}
