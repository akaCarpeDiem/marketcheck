/**
 * Shared configuration for the Market Check Weekly Market Digest (/newsletter/).
 * Imported by both Cloudflare Pages Functions and the browser builder UI.
 */
import { ASSET_CATALOG, assetEntryBySlug, type AssetPageEntry } from '../../src/site/catalog';
import { COURSES } from '../../src/content/learn/index';

export const MAX_NEWSLETTER_ASSETS = 10;

export type DigestModuleId =
  | 'snapshot'
  | 'bestTrades'
  | 'weeklyMovers'
  | 'topNews'
  | 'calendar'
  | 'academy';

export interface DigestModuleDef {
  id: DigestModuleId;
  label: string;
  badge: string;
  tagline: string;
  defaultOn: boolean;
}

export const DIGEST_MODULES: DigestModuleDef[] = [
  {
    id: 'snapshot',
    label: 'Market Pulse & Macro Snapshot',
    badge: 'Macro',
    tagline: 'S&P 500, Nasdaq, Bitcoin, Gold, Oil, 10Y Treasury Yield, Crypto Fear & Greed (vs. last week) & market breadth.',
    defaultOn: true,
  },
  {
    id: 'bestTrades',
    label: 'Last Week’s Best Trades (Day-by-Day)',
    badge: 'Unique',
    tagline: 'Every day’s #1 verified Stock trade and #1 Crypto trade from the past 7 days — plus the Biggest Trade of the Week.',
    defaultOn: true,
  },
  {
    id: 'weeklyMovers',
    label: 'Biggest Weekly Gainers & Losers',
    badge: 'Movers',
    tagline: 'Top 3 weekly stock winners/losers and top 3 liquid crypto winners/losers (stablecoins & spikes filtered out).',
    defaultOn: true,
  },
  {
    id: 'topNews',
    label: 'Top 5 Financial Stories of the Week',
    badge: 'Ranked News',
    tagline: 'The biggest general markets, macro, investing & crypto stories ranked by coverage heat from the News Leaderboard.',
    defaultOn: true,
  },
  {
    id: 'calendar',
    label: 'Week Ahead Market Calendar',
    badge: 'Dates',
    tagline: 'Upcoming Federal Reserve FOMC rate decisions, NYSE/Nasdaq holidays, early closes & monthly options expiration.',
    defaultOn: true,
  },
  {
    id: 'academy',
    label: 'Investing Academy Lesson Spotlight',
    badge: 'Learn',
    tagline: 'One concise weekly takeaway from our 40-lesson Beginner-to-Pro Investing Academy to sharpen your edge.',
    defaultOn: true,
  },
];

export const ALL_MODULE_IDS: DigestModuleId[] = DIGEST_MODULES.map((m) => m.id);
const MODULE_SET = new Set<string>(ALL_MODULE_IDS);

export const DEFAULT_NEWSLETTER_ASSETS: string[] = ['spy', 'qqq', 'btc', 'eth', 'nvda', 'gold'];

export const POPULAR_DIGEST_SLUGS: string[] = [
  'spy',
  'qqq',
  'voo',
  'btc',
  'eth',
  'sol',
  'nvda',
  'aapl',
  'msft',
  'tsla',
  'amzn',
  'gold',
  'oil',
  'tlt',
  'sp500',
  'nasdaq',
];

export function normalizeNewsletterAssets(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [...DEFAULT_NEWSLETTER_ASSETS];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (typeof item !== 'string') continue;
    const slug = item.trim().toLowerCase();
    if (!slug || seen.has(slug)) continue;
    if (!assetEntryBySlug(slug)) continue;
    seen.add(slug);
    out.push(slug);
    if (out.length >= MAX_NEWSLETTER_ASSETS) break;
  }
  return out;
}

export function normalizeNewsletterModules(raw: unknown): DigestModuleId[] {
  if (!Array.isArray(raw)) return [...ALL_MODULE_IDS];
  const out: DigestModuleId[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (typeof item !== 'string') continue;
    const id = item.trim();
    if (!MODULE_SET.has(id) || seen.has(id)) continue;
    seen.add(id);
    out.push(id as DigestModuleId);
  }
  return out;
}

/** ISO week key (e.g. "2026-W49") for idempotent weekly sending & lesson rotation. */
export function isoWeekKey(at: number = Date.now()): string {
  const d = new Date(at);
  const utc = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const dayNum = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((utc.getTime() - yearStart.getTime()) / 86_400_000) + 1) / 7);
  return `${utc.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export interface AcademySpotlight {
  stage: number;
  courseTitle: string;
  lessonTitle: string;
  summary: string;
  takeaways: string[];
  href: string;
  minutes: number;
}

/** Deterministic weekly Academy lesson rotation across all 40 lessons. */
export function weeklyAcademySpotlight(at: number = Date.now()): AcademySpotlight {
  const flat: AcademySpotlight[] = [];
  for (const c of COURSES) {
    for (const l of c.lessons) {
      flat.push({
        stage: c.stage,
        courseTitle: c.shortTitle,
        lessonTitle: l.title,
        summary: l.summary,
        takeaways: l.keyTakeaways.slice(0, 2),
        href: `/learn/${c.slug}/${l.slug}/`,
        minutes: l.minutes,
      });
    }
  }
  const weekNum = Math.floor(at / (7 * 86_400_000));
  return flat[Math.abs(weekNum) % flat.length]!;
}

/** Resolve catalog entries for an array of asset slugs. */
export function resolveDigestAssets(slugs: string[]): AssetPageEntry[] {
  return slugs.map((s) => assetEntryBySlug(s)).filter((a): a is AssetPageEntry => !!a);
}

/** Fast lookup table for UI search across all 205+ tracked assets. */
export function allDigestAssets(): AssetPageEntry[] {
  return ASSET_CATALOG;
}
