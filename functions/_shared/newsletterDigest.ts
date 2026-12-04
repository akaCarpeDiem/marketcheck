/**
 * Weekly Market Digest data builder + responsive HTML/text email renderer.
 * Pulls live prices, 7-day returns, KV daily Best Trades archive, Past-Week
 * ranked financial news, Crypto Fear & Greed, market breadth, and upcoming
 * FOMC/holiday dates directly from Market Check's existing shared modules.
 */
import { ASSET_CATALOG, type AssetPageEntry } from '../../src/site/catalog';
import { brandsIn } from '../../src/lib/brands';
import { isMoverCandidate, type Coin } from './cryptoUniverse';
import { cached, type KvLike, type WaitUntil } from './edgeCache';
import type { Equity } from './equityUniverse';
import {
  FOMC_DECISION_DAYS,
  dateKey,
  etParts,
  marketEarlyCloses,
  marketHolidays,
  thirdFriday,
} from './marketCalendar';
import type { BoardStory } from './newsBoard';
import type { BestGroup } from './bestBuys';
import { fetchSparkAll } from './yahoo';
import {
  isoWeekKey,
  resolveDigestAssets,
  weeklyAcademySpotlight,
  type AcademySpotlight,
  type DigestModuleId,
} from './newsletterConfig';

export interface MacroMetric {
  label: string;
  sym: string;
  slug: string;
  price: number | null;
  change7d: number | null;
  isYield?: boolean;
}

export interface DayBestTrade {
  day: string;
  dayLabel: string;
  stock: { sym: string; name: string; pct: number; open: number; close: number } | null;
  crypto: { sym: string; name: string; pct: number; open: number; close: number } | null;
}

export interface WeeklyMoverRow {
  sym: string;
  name: string;
  slug?: string;
  price: number | null;
  change7d: number;
  kind: 'stock' | 'crypto';
}

export interface DigestNewsItem {
  title: string;
  url: string;
  source: string;
  heat: number;
  topic: string;
  publishedAt?: string;
}

export interface CalendarEvent {
  date: string;
  label: string;
  kind: 'fomc' | 'holiday' | 'early' | 'opex';
}

export interface AssetDigestQuote {
  slug: string;
  sym: string;
  name: string;
  kind: AssetPageEntry['kind'];
  group: string;
  price: number | null;
  change7d: number | null;
  change1d: number | null;
}

export interface WeeklyDigestSnapshot {
  generatedAt: string;
  weekKey: string;
  weekRangeLabel: string;
  macro: MacroMetric[];
  mood: { value: number; label: string; prevWeek: number | null } | null;
  breadth: {
    stocksUpPct: number | null;
    cryptoUpPct: number | null;
  };
  quotesBySlug: Record<string, AssetDigestQuote>;
  bestTradesByDay: DayBestTrade[];
  biggestTradeOfWeek: {
    kind: 'Stock' | 'Crypto';
    dayLabel: string;
    sym: string;
    name: string;
    pct: number;
  } | null;
  weeklyMovers: {
    stockGainers: WeeklyMoverRow[];
    stockLosers: WeeklyMoverRow[];
    cryptoGainers: WeeklyMoverRow[];
    cryptoLosers: WeeklyMoverRow[];
  };
  topStories: DigestNewsItem[];
  allWeekStories: DigestNewsItem[];
  calendar: CalendarEvent[];
  academy: AcademySpotlight;
}

const esc = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function fmtPrice(v: number | null, isYield = false): string {
  if (v == null || !Number.isFinite(v)) return '—';
  if (isYield) return `${v.toFixed(2)}%`;
  if (v >= 1000) return `$${v.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
  if (v >= 10) return `$${v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  if (v >= 1) return `$${v.toFixed(2)}`;
  if (v >= 0.01) return `$${v.toFixed(4)}`;
  return `$${v.toFixed(6)}`;
}

function fmtPct(v: number | null): string {
  if (v == null || !Number.isFinite(v)) return '—';
  const sign = v > 0 ? '+' : '';
  return `${sign}${v.toFixed(1)}%`;
}

function pctColor(v: number | null): string {
  if (v == null || !Number.isFinite(v)) return '#94a3b8';
  if (v > 0.05) return '#34d399';
  if (v < -0.05) return '#fb7185';
  return '#94a3b8';
}

function pctBg(v: number | null): string {
  if (v == null || !Number.isFinite(v)) return '#1e293b';
  if (v > 0.05) return '#0b2e22';
  if (v < -0.05) return '#331218';
  return '#1e293b';
}

function pctBorder(v: number | null): string {
  if (v == null || !Number.isFinite(v)) return '#334155';
  if (v > 0.05) return '#155e44';
  if (v < -0.05) return '#6b1d2a';
  return '#334155';
}

function shortDayLabel(isoDay: string): string {
  const [y, m, d] = isoDay.split('-').map(Number);
  if (!y || !m || !d) return isoDay;
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return dt.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
}

function last7DayKeys(now = Date.now()): string[] {
  const keys: string[] = [];
  for (let i = 0; i <= 7; i++) {
    const dt = new Date(now - i * 86_400_000);
    keys.push(dt.toISOString().slice(0, 10));
  }
  return keys;
}

function upcomingCalendarEvents(now = Date.now()): CalendarEvent[] {
  const et = etParts(now);
  const startKey = et.key;
  const endDate = new Date(now + 21 * 86_400_000);
  const endKey = dateKey(endDate.getUTCFullYear(), endDate.getUTCMonth() + 1, endDate.getUTCDate());
  const years = Array.from(new Set([et.y, endDate.getUTCFullYear()]));
  const events: CalendarEvent[] = [];

  for (const d of FOMC_DECISION_DAYS) {
    if (d >= startKey && d <= endKey) {
      events.push({ date: d, label: 'Federal Reserve (FOMC) Rate Decision — 2:00 PM ET', kind: 'fomc' });
    }
  }
  for (const y of years) {
    for (const [d, name] of marketHolidays(y)) {
      if (d >= startKey && d <= endKey) {
        events.push({ date: d, label: `U.S. Markets Closed — ${name}`, kind: 'holiday' });
      }
    }
    for (const [d, name] of marketEarlyCloses(y)) {
      if (d >= startKey && d <= endKey) {
        events.push({ date: d, label: `Early Close (1:00 PM ET) — ${name}`, kind: 'early' });
      }
    }
    for (let m = 1; m <= 12; m++) {
      const opex = thirdFriday(y, m);
      if (opex >= startKey && opex <= endKey) {
        events.push({ date: opex, label: 'Monthly Equity Options Expiration (OpEx)', kind: 'opex' });
      }
    }
  }
  events.sort((a, b) => a.date.localeCompare(b.date));
  return events.slice(0, 5);
}

async function readDailyBestTrades(kv: KvLike | undefined, now: number): Promise<{
  days: DayBestTrade[];
  biggest: WeeklyDigestSnapshot['biggestTradeOfWeek'];
}> {
  if (!kv) return { days: [], biggest: null };
  const keys = last7DayKeys(now);
  const days: DayBestTrade[] = [];
  let biggest: WeeklyDigestSnapshot['biggestTradeOfWeek'] = null;

  await Promise.all(
    keys.map(async (day) => {
      const [sRaw, cRaw] = await Promise.all([
        kv.get(`best:v2:stocks:${day}`).catch(() => null),
        kv.get(`best:v3:crypto:${day}`).catch(() => null),
      ]);
      const parseTop = (raw: string | null) => {
        if (!raw) return null;
        try {
          const g = JSON.parse(raw) as BestGroup;
          const top = g.items?.[0];
          if (!top || !Number.isFinite(top.change)) return null;
          return {
            sym: top.sym,
            name: top.name,
            pct: top.change,
            open: top.from,
            close: top.to,
          };
        } catch {
          return null;
        }
      };
      const stock = parseTop(sRaw);
      const crypto = parseTop(cRaw);
      if (stock || crypto) {
        days.push({ day, dayLabel: shortDayLabel(day), stock, crypto });
      }
    }),
  );

  days.sort((a, b) => b.day.localeCompare(a.day));
  for (const d of days) {
    if (d.stock && (!biggest || d.stock.pct > biggest.pct)) {
      biggest = { kind: 'Stock', dayLabel: d.dayLabel, sym: d.stock.sym, name: d.stock.name, pct: d.stock.pct };
    }
    if (d.crypto && (!biggest || d.crypto.pct > biggest.pct)) {
      biggest = { kind: 'Crypto', dayLabel: d.dayLabel, sym: d.crypto.sym, name: d.crypto.name, pct: d.crypto.pct };
    }
  }
  return { days, biggest };
}

function pctFromCloses(closes: number[] | undefined, lookbackBars: number): { price: number | null; ch: number | null } {
  if (!closes || !closes.length) return { price: null, ch: null };
  const last = closes[closes.length - 1] ?? null;
  if (last == null || !Number.isFinite(last)) return { price: null, ch: null };
  const refIdx = Math.max(0, closes.length - 1 - lookbackBars);
  const ref = closes[refIdx];
  const ch = ref && ref > 0 ? ((last / ref) - 1) * 100 : null;
  return { price: last, ch };
}

async function fetchLocalJson<T>(url: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(url, {
      headers: { Accept: 'application/json', 'User-Agent': 'MarketCheckDigest/1.0 (+https://marketcheck.money)' },
    });
    if (!res.ok) return fallback;
    return (await res.json()) as T;
  } catch {
    return fallback;
  }
}

async function loadFreshWeeklySnapshot(
  env: { LAYOUTS?: KvLike; REDDIT_CLIENT_ID?: string; REDDIT_CLIENT_SECRET?: string } | undefined,
  origin: string,
  _waitUntil?: WaitUntil,
): Promise<WeeklyDigestSnapshot> {
  const now = Date.now();
  const base = origin.replace(/\/+$/, '');
  const macroSyms = ['^GSPC', '^IXIC', '^DJI', '^TNX', '^VIX', 'GC=F', 'SI=F', 'CL=F'];

  // Use Market Check's own edge-cached API endpoints so we stay far below the
  // Cloudflare Workers 50-subrequest limit (7 lightweight subrequests total).
  const [eqRes, crRes, moodRes, macroSparks, bestTrades, newsBoards] = await Promise.all([
    fetchLocalJson<{ items?: Equity[] }>(`${base}/api/equities`, { items: [] }),
    fetchLocalJson<{ items?: Coin[] }>(`${base}/api/cryptos?limit=250`, { items: [] }),
    fetchLocalJson<{ ok?: boolean; now?: { value?: number; label?: string }; week?: { value?: number } | null }>(
      `${base}/api/mood`,
      {},
    ),
    fetchSparkAll(macroSyms, '1mo', '1d').catch(() => new Map()),
    readDailyBestTrades(env?.LAYOUTS, now),
    Promise.all(
      (['markets', 'investing', 'crypto'] as const).map(async (topic) => {
        const data = await fetchLocalJson<{ stories?: BoardStory[] }>(
          `${base}/api/newsboard?topic=${topic}&board=week`,
          { stories: [] },
        );
        return { topic, stories: Array.isArray(data.stories) ? data.stories : [] };
      }),
    ),
  ]);

  const eqItems = Array.isArray(eqRes.items) ? eqRes.items : [];
  const crItems = Array.isArray(crRes.items) ? crRes.items : [];
  const mood =
    moodRes.ok && moodRes.now && typeof moodRes.now.value === 'number'
      ? {
          value: moodRes.now.value,
          label: moodRes.now.label || '',
          prevWeek: typeof moodRes.week?.value === 'number' ? moodRes.week.value : null,
        }
      : null;

  const eqBySym = new Map<string, Equity>();
  for (const e of eqItems) eqBySym.set(e.symbol.toUpperCase(), e);
  const crBySym = new Map<string, Coin>();
  const crById = new Map<string, Coin>();
  for (const c of crItems) {
    crById.set(c.id.toLowerCase(), c);
    if (!crBySym.has(c.symbol.toUpperCase())) crBySym.set(c.symbol.toUpperCase(), c);
  }

  // Build lookup map for all 205+ catalog assets
  const quotesBySlug: Record<string, AssetDigestQuote> = {};
  for (const entry of ASSET_CATALOG) {
    let price: number | null = null;
    let change7d: number | null = null;
    let change1d: number | null = null;
    if (entry.kind === 'crypto') {
      const id = entry.query.replace(/^c:/i, '').toLowerCase();
      const coin = crById.get(id) ?? crBySym.get(entry.sym.toUpperCase());
      if (coin) {
        price = coin.price;
        change7d = coin.ch?.['7d'] ?? null;
        change1d = coin.ch?.['24h'] ?? null;
      }
    } else if (entry.yahoo && macroSparks.has(entry.yahoo)) {
      const s = macroSparks.get(entry.yahoo);
      const r7 = pctFromCloses(s?.c, 5);
      const r1 = pctFromCloses(s?.c, 1);
      price = r7.price;
      change7d = r7.ch;
      change1d = r1.ch;
    } else if (entry.yahoo) {
      const eq = eqBySym.get(entry.yahoo.toUpperCase());
      if (eq) {
        price = eq.price;
        change7d = eq.ch?.['7d'] ?? null;
        change1d = eq.ch?.['24h'] ?? null;
      }
    }
    quotesBySlug[entry.slug] = {
      slug: entry.slug,
      sym: entry.sym,
      name: entry.name,
      kind: entry.kind,
      group: entry.group,
      price,
      change7d,
      change1d,
    };
  }

  // Macro snapshot cards
  const spx = pctFromCloses(macroSparks.get('^GSPC')?.c, 5);
  const ixic = pctFromCloses(macroSparks.get('^IXIC')?.c, 5);
  const gld = pctFromCloses(macroSparks.get('GC=F')?.c, 5);
  const oil = pctFromCloses(macroSparks.get('CL=F')?.c, 5);
  const tnx = pctFromCloses(macroSparks.get('^TNX')?.c, 5);
  const btc = crById.get('bitcoin') ?? crBySym.get('BTC');

  const macro: MacroMetric[] = [
    { label: 'S&P 500', sym: 'SPX', slug: 'sp500', price: spx.price, change7d: spx.ch },
    { label: 'Nasdaq', sym: 'IXIC', slug: 'nasdaq', price: ixic.price, change7d: ixic.ch },
    { label: 'Bitcoin', sym: 'BTC', slug: 'btc', price: btc?.price ?? null, change7d: btc?.ch?.['7d'] ?? null },
    { label: 'Gold', sym: 'GC=F', slug: 'gold', price: gld.price, change7d: gld.ch },
    { label: 'WTI Oil', sym: 'CL=F', slug: 'oil', price: oil.price, change7d: oil.ch },
    { label: '10Y Yield', sym: '^TNX', slug: 'tlt', price: tnx.price, change7d: tnx.ch, isYield: true },
  ];

  // Weekly breadth
  const eqWith7d = eqItems.filter((e) => e.kind === 'stock' && e.ch?.['7d'] != null);
  const crWith7d = crItems.filter((c) => isMoverCandidate(c) && c.ch?.['7d'] != null);
  const stocksUpPct = eqWith7d.length
    ? Math.round((eqWith7d.filter((e) => (e.ch['7d'] ?? 0) > 0).length / eqWith7d.length) * 100)
    : null;
  const cryptoUpPct = crWith7d.length
    ? Math.round((crWith7d.filter((c) => (c.ch['7d'] ?? 0) > 0).length / crWith7d.length) * 100)
    : null;

  // Weekly movers (stocks + liquid crypto)
  const slugByYahoo = new Map(ASSET_CATALOG.filter((a) => a.yahoo).map((a) => [a.yahoo!.toUpperCase(), a.slug]));
  const slugByCg = new Map(
    ASSET_CATALOG.filter((a) => a.kind === 'crypto').map((a) => [a.query.replace(/^c:/i, '').toLowerCase(), a.slug]),
  );

  const stocksSorted = [...eqWith7d].sort((a, b) => (b.ch['7d'] ?? 0) - (a.ch['7d'] ?? 0));
  const cryptoSorted = [...crWith7d].sort((a, b) => (b.ch['7d'] ?? 0) - (a.ch['7d'] ?? 0));

  const toStockMover = (e: Equity): WeeklyMoverRow => ({
    sym: e.symbol,
    name: e.name,
    slug: slugByYahoo.get(e.symbol.toUpperCase()),
    price: e.price,
    change7d: e.ch['7d'] ?? 0,
    kind: 'stock',
  });
  const toCryptoMover = (c: Coin): WeeklyMoverRow => ({
    sym: c.symbol,
    name: c.name,
    slug: slugByCg.get(c.id.toLowerCase()),
    price: c.price,
    change7d: c.ch['7d'] ?? 0,
    kind: 'crypto',
  });

  // Aggregate & dedupe Past-Week ranked stories (BoardStory uses .link)
  const seenUrls = new Set<string>();
  const allWeekStories: DigestNewsItem[] = [];
  for (const b of newsBoards) {
    for (const s of b.stories ?? []) {
      const link = s.link;
      if (!link || seenUrls.has(link)) continue;
      seenUrls.add(link);
      allWeekStories.push({
        title: s.title,
        url: link,
        source: s.source || 'Financial News',
        heat: Math.round(s.heat ?? 0),
        topic: b.topic,
        publishedAt: s.publishedAt ?? undefined,
      });
    }
  }
  allWeekStories.sort((a, b) => b.heat - a.heat);
  const topStories = allWeekStories.slice(0, 5);

  const startDt = new Date(now - 7 * 86_400_000);
  const endDt = new Date(now);
  const weekRangeLabel = `${startDt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })} – ${endDt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })}`;

  return {
    generatedAt: new Date(now).toISOString(),
    weekKey: isoWeekKey(now),
    weekRangeLabel,
    macro,
    mood,
    breadth: { stocksUpPct, cryptoUpPct },
    quotesBySlug,
    bestTradesByDay: bestTrades.days,
    biggestTradeOfWeek: bestTrades.biggest,
    weeklyMovers: {
      stockGainers: stocksSorted.slice(0, 3).map(toStockMover),
      stockLosers: stocksSorted.slice(-3).reverse().map(toStockMover),
      cryptoGainers: cryptoSorted.slice(0, 3).map(toCryptoMover),
      cryptoLosers: cryptoSorted.slice(-3).reverse().map(toCryptoMover),
    },
    topStories,
    allWeekStories,
    calendar: upcomingCalendarEvents(now),
    academy: weeklyAcademySpotlight(now),
  };
}

/** Cached 10-minute weekly snapshot (fast for live preview & shared across batch sends). */
export async function getWeeklyDigestSnapshot(
  env: { LAYOUTS?: KvLike; REDDIT_CLIENT_ID?: string; REDDIT_CLIENT_SECRET?: string } | undefined,
  origin: string,
  waitUntil?: WaitUntil,
  forceFresh = false,
): Promise<WeeklyDigestSnapshot> {
  if (forceFresh) return loadFreshWeeklySnapshot(env, origin, waitUntil);
  const hit = await cached<WeeklyDigestSnapshot>('nl:snapshot:v2', {
    freshMs: 10 * 60_000,
    keepSec: 3600,
    retryMs: 60_000,
    waitUntil,
    load: () => loadFreshWeeklySnapshot(env, origin, waitUntil),
  });
  return hit.data;
}

/** Match weekly news stories specifically relevant to a chosen asset. */
export function matchStoriesForAsset(
  asset: AssetPageEntry,
  stories: DigestNewsItem[],
  max = 2,
): DigestNewsItem[] {
  const symUpper = asset.sym.toUpperCase();
  const cleanName = asset.name
    .replace(/\b(Inc\.?|Corp\.?|Corporation|ETF|Trust|Fund|Class [A-Z]|Holdings|Group|Platforms|Technologies|Limited|Ltd\.?|PLC)\b/gi, '')
    .trim()
    .toLowerCase();
  const cgId = asset.kind === 'crypto' ? asset.query.replace(/^c:/i, '').toLowerCase() : '';
  const symRe = symUpper.length >= 3 ? new RegExp(`\\b${symUpper.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i') : null;
  const nameRe = cleanName.length >= 4 ? new RegExp(`\\b${cleanName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i') : null;

  const matched: DigestNewsItem[] = [];
  for (const s of stories) {
    const title = s.title;
    const brandHits = brandsIn(title, 4);
    const hitByBrand = brandHits.some(
      (b) =>
        (b.stock && b.stock.toUpperCase() === symUpper) ||
        (b.coin && cgId && b.coin.toLowerCase() === cgId) ||
        (b.yahoo && asset.yahoo && b.yahoo.toUpperCase() === asset.yahoo.toUpperCase()),
    );
    const hitByText = (nameRe?.test(title) ?? false) || (symRe?.test(title) ?? false);
    if (hitByBrand || hitByText) {
      matched.push(s);
      if (matched.length >= max) break;
    }
  }
  return matched;
}

export interface DigestRenderOptions {
  origin: string;
  assets: string[];
  modules: DigestModuleId[];
  prefsUrl: string;
  unsubscribeUrl: string;
  isPreview?: boolean;
}

/** Build the complete personalized Weekly Market Digest email (HTML + plain text + subject). */
export function renderWeeklyDigestEmail(
  snap: WeeklyDigestSnapshot,
  opts: DigestRenderOptions,
): { subject: string; html: string; text: string } {
  const modSet = new Set<DigestModuleId>(opts.modules);
  const pickedEntries = resolveDigestAssets(opts.assets);
  const spx = snap.macro.find((m) => m.sym === 'SPX');
  const btc = snap.macro.find((m) => m.sym === 'BTC');

  const spxTag = spx?.change7d != null ? `S&P ${fmtPct(spx.change7d)}` : 'Weekly Recap';
  const btcTag = btc?.change7d != null ? ` · BTC ${fmtPct(btc.change7d)}` : '';
  const subject = `Market Check Weekly: ${spxTag}${btcTag} (${snap.weekRangeLabel})`;

  const sectionsHtml: string[] = [];
  const textLines: string[] = [
    `MARKET CHECK WEEKLY DIGEST (${snap.weekRangeLabel})`,
    `Live dashboard: ${opts.origin}/`,
    '',
  ];

  /* ── 1. Macro Snapshot & Pulse ── */
  if (modSet.has('snapshot')) {
    const cells = snap.macro
      .map(
        (m) => `<td style="width:33.3%;padding:5px;vertical-align:top;">
          <a href="${opts.origin}/asset/${m.slug}/" class="mc-tile" style="display:block;text-decoration:none;background-color:#121926;background-image:linear-gradient(#121926,#121926);border:1px solid #202d42;border-radius:10px;padding:12px 12px 11px;">
            <div style="font-size:10.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.07em;color:#7dd3fc;">${esc(m.label)}</div>
            <div class="mc-white" style="font-size:17px;font-weight:800;color:#ffffff;margin-top:4px;letter-spacing:-0.01em;">${fmtPrice(m.price, m.isYield)}</div>
            <div style="display:inline-block;margin-top:6px;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:700;color:${pctColor(m.change7d)};background-color:${pctBg(m.change7d)};background-image:linear-gradient(${pctBg(m.change7d)},${pctBg(m.change7d)});border:1px solid ${pctBorder(m.change7d)};">${fmtPct(m.change7d)} 7d</div>
          </a>
        </td>`,
      );
    const row1 = cells.slice(0, 3).join('');
    const row2 = cells.slice(3, 6).join('');

    const pulseBits: string[] = [];
    if (snap.mood) {
      const delta = snap.mood.prevWeek != null ? snap.mood.value - snap.mood.prevWeek : null;
      const deltaTxt = delta != null ? ` (${delta >= 0 ? '+' : ''}${delta} vs last wk)` : '';
      const moodCol = snap.mood.value >= 55 ? '#34d399' : snap.mood.value <= 40 ? '#fb7185' : '#fbbf24';
      pulseBits.push(`<strong class="mc-white" style="color:#ffffff;">Fear &amp; Greed:</strong> <span style="color:${moodCol};font-weight:700;">${snap.mood.value}/100 ${esc(snap.mood.label)}</span><span style="color:#94a3b8;">${deltaTxt}</span>`);
    }
    if (snap.breadth.stocksUpPct != null) {
      pulseBits.push(`<strong class="mc-white" style="color:#ffffff;">Stocks Breadth:</strong> <span style="color:#34d399;font-weight:700;">${snap.breadth.stocksUpPct}% up</span>`);
    }
    if (snap.breadth.cryptoUpPct != null) {
      pulseBits.push(`<strong class="mc-white" style="color:#ffffff;">Crypto Breadth:</strong> <span style="color:#22c7e8;font-weight:700;">${snap.breadth.cryptoUpPct}% up</span>`);
    }

    sectionsHtml.push(`
      <tr><td style="padding:22px 24px 8px;">
        <div style="font-size:11px;font-weight:800;letter-spacing:0.09em;text-transform:uppercase;color:#22c7e8;margin-bottom:4px;">Market Pulse</div>
        <h2 class="mc-white" style="margin:0 0 10px;font-size:19px;font-weight:800;color:#ffffff;letter-spacing:-0.015em;">Global Macro Snapshot (7-Day)</h2>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
          <tr>${row1}</tr>
          <tr>${row2}</tr>
        </table>
        ${pulseBits.length ? `<div class="mc-pulse" style="margin-top:10px;padding:11px 14px;border-radius:10px;background-color:#0e1624;background-image:linear-gradient(#0e1624,#0e1624);border:1px solid #1e2a3d;border-left:3px solid #22c7e8;font-size:12.5px;color:#cbd5e1;line-height:1.6;">${pulseBits.join(' &nbsp;&middot;&nbsp; ')}</div>` : ''}
      </td></tr>`);

    textLines.push('--- MARKET PULSE (7-DAY) ---');
    snap.macro.forEach((m) => textLines.push(`${m.label}: ${fmtPrice(m.price, m.isYield)} (${fmtPct(m.change7d)})`));
    textLines.push('');
  }

  /* ── 2. Your Personal Watchlist (Up to 10 Assets + Matched Weekly News) ── */
  if (pickedEntries.length) {
    const assetRows = pickedEntries
      .map((entry) => {
        const q = snap.quotesBySlug[entry.slug];
        const matched = matchStoriesForAsset(entry, snap.allWeekStories, 2);
        const newsHtml = matched.length
          ? `<div style="margin-top:9px;padding-top:9px;border-top:1px solid #1e2a3d;">
              ${matched
                .map(
                  (n) => `<div style="font-size:12.5px;line-height:1.5;margin-top:5px;">
                  <span style="color:#22c7e8;font-weight:800;">&rsaquo;</span>
                  <a href="${esc(n.url)}" style="color:#e2e8f0;text-decoration:none;font-weight:500;">${esc(n.title)}</a>
                  <span style="color:#7dd3fc;font-size:11px;"> (${esc(n.source)})</span>
                </div>`,
                )
                .join('')}
            </div>`
          : `<div style="margin-top:7px;font-size:12px;color:#94a3b8;">No major breakout headlines this week &mdash; <a href="${opts.origin}/asset/${entry.slug}/" style="color:#22c7e8;text-decoration:none;font-weight:600;">view live chart &amp; moving averages &rarr;</a></div>`;

        textLines.push(
          `${entry.sym} (${entry.name}): ${fmtPrice(q?.price ?? null)} | 7d ${fmtPct(q?.change7d ?? null)} — ${opts.origin}/asset/${entry.slug}/`,
        );
        matched.forEach((n) => textLines.push(`   * ${n.title} (${n.source}) ${n.url}`));

        return `<div class="mc-tile" style="padding:13px 15px;border:1px solid #202d42;border-left:3px solid #22c7e8;border-radius:10px;background-color:#121926;background-image:linear-gradient(#121926,#121926);margin-bottom:10px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            <tr>
              <td style="vertical-align:middle;">
                <a href="${opts.origin}/asset/${entry.slug}/" class="mc-white" style="text-decoration:none;color:#ffffff;font-weight:800;font-size:15.5px;">${esc(entry.sym)}</a>
                <span style="color:#94a3b8;font-size:13px;margin-left:7px;">${esc(entry.name)}</span>
              </td>
              <td style="text-align:right;vertical-align:middle;white-space:nowrap;">
                <span class="mc-white" style="font-weight:800;font-size:15.5px;color:#ffffff;margin-right:8px;">${fmtPrice(q?.price ?? null)}</span>
                <span style="display:inline-block;padding:3px 9px;border-radius:999px;font-size:12px;font-weight:700;color:${pctColor(q?.change7d ?? null)};background-color:${pctBg(q?.change7d ?? null)};background-image:linear-gradient(${pctBg(q?.change7d ?? null)},${pctBg(q?.change7d ?? null)});border:1px solid ${pctBorder(q?.change7d ?? null)};">${fmtPct(q?.change7d ?? null)} 7d</span>
              </td>
            </tr>
          </table>
          ${newsHtml}
        </div>`;
      })
      .join('');

    sectionsHtml.push(`
      <tr><td style="padding:18px 24px 8px;">
        <div style="font-size:11px;font-weight:800;letter-spacing:0.09em;text-transform:uppercase;color:#22c7e8;margin-bottom:4px;">Your Personal Watchlist (${pickedEntries.length} Assets)</div>
        <h2 class="mc-white" style="margin:0 0 12px;font-size:19px;font-weight:800;color:#ffffff;letter-spacing:-0.015em;">Weekly Prices &amp; Asset-Specific News</h2>
        ${assetRows}
      </td></tr>`);
    textLines.push('');
  }

  /* ── 3. Last Week's Best Trades — Day by Day ── */
  if (modSet.has('bestTrades')) {
    const crownHtml = snap.biggestTradeOfWeek
      ? `<div class="mc-emerald" style="padding:13px 15px;border-radius:10px;background-color:#08261c;background-image:linear-gradient(#08261c,#08261c);border:1px solid #155e44;border-left:4px solid #2fd480;margin-bottom:12px;font-size:13.5px;line-height:1.5;color:#d1fae5;">
          <strong style="color:#34d399;text-transform:uppercase;font-size:11px;letter-spacing:0.06em;display:block;margin-bottom:3px;">Biggest Single-Day Trade of the Week</strong>
          <strong class="mc-white" style="color:#ffffff;">${esc(snap.biggestTradeOfWeek.sym)}</strong> (${esc(snap.biggestTradeOfWeek.name)}) jumped
          <strong style="color:#34d399;">${fmtPct(snap.biggestTradeOfWeek.pct)}</strong> on ${esc(snap.biggestTradeOfWeek.dayLabel)} (${snap.biggestTradeOfWeek.kind})
        </div>`
      : '';

    const dayRowsHtml = snap.bestTradesByDay.length
      ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border:1px solid #202d42;border-radius:10px;overflow:hidden;font-size:12.5px;background-color:#0f1622;background-image:linear-gradient(#0f1622,#0f1622);">
          <thead>
            <tr style="background-color:#141e2e;background-image:linear-gradient(#141e2e,#141e2e);color:#7dd3fc;text-align:left;">
              <th style="padding:10px 12px;border-bottom:1px solid #243248;font-size:11px;text-transform:uppercase;letter-spacing:0.06em;background-image:linear-gradient(#141e2e,#141e2e);">Day</th>
              <th style="padding:10px 12px;border-bottom:1px solid #243248;font-size:11px;text-transform:uppercase;letter-spacing:0.06em;background-image:linear-gradient(#141e2e,#141e2e);">#1 Stock Trade</th>
              <th style="padding:10px 12px;border-bottom:1px solid #243248;font-size:11px;text-transform:uppercase;letter-spacing:0.06em;background-image:linear-gradient(#141e2e,#141e2e);">#1 Crypto Trade</th>
            </tr>
          </thead>
          <tbody>
            ${snap.bestTradesByDay
              .map((d, idx) => {
                const bg = idx % 2 === 0 ? '#0f1622' : '#131b2a';
                const cellBg = `background-color:${bg};background-image:linear-gradient(${bg},${bg});`;
                return `<tr>
                <td style="${cellBg}padding:10px 12px;border-bottom:1px solid #1d2738;font-weight:700;color:#e2e8f0;white-space:nowrap;">${esc(d.dayLabel)}</td>
                <td style="${cellBg}padding:10px 12px;border-bottom:1px solid #1d2738;color:#ffffff;">
                  ${d.stock ? `<strong class="mc-white" style="color:#ffffff;">${esc(d.stock.sym)}</strong> <span style="color:#34d399;font-weight:700;">${fmtPct(d.stock.pct)}</span><div style="font-size:11px;color:#94a3b8;margin-top:2px;">${fmtPrice(d.stock.open)} &rarr; ${fmtPrice(d.stock.close)}</div>` : '<span style="color:#64748b;">Market closed</span>'}
                </td>
                <td style="${cellBg}padding:10px 12px;border-bottom:1px solid #1d2738;color:#ffffff;">
                  ${d.crypto ? `<strong class="mc-white" style="color:#ffffff;">${esc(d.crypto.sym)}</strong> <span style="color:#34d399;font-weight:700;">${fmtPct(d.crypto.pct)}</span><div style="font-size:11px;color:#94a3b8;margin-top:2px;">${fmtPrice(d.crypto.open)} &rarr; ${fmtPrice(d.crypto.close)}</div>` : '<span style="color:#64748b;">—</span>'}
                </td>
              </tr>`;
              })
              .join('')}
          </tbody>
        </table>`
      : `<div class="mc-tile" style="padding:12px 14px;border-radius:10px;background-color:#121926;background-image:linear-gradient(#121926,#121926);border:1px solid #202d42;font-size:13px;color:#cbd5e1;">Daily Best Trades snapshots populate automatically each trading day. <a href="${opts.origin}/" style="color:#22c7e8;">View today’s Best Buys live &rarr;</a></div>`;

    sectionsHtml.push(`
      <tr><td style="padding:18px 24px 8px;">
        <div style="font-size:11px;font-weight:800;letter-spacing:0.09em;text-transform:uppercase;color:#34d399;margin-bottom:4px;">Verified Daily Winners</div>
        <h2 class="mc-white" style="margin:0 0 10px;font-size:19px;font-weight:800;color:#ffffff;letter-spacing:-0.015em;">Last Week’s Best Trades &mdash; Day by Day</h2>
        ${crownHtml}
        ${dayRowsHtml}
      </td></tr>`);

    if (snap.biggestTradeOfWeek) {
      textLines.push(
        `--- BEST TRADE OF THE WEEK ---`,
        `${snap.biggestTradeOfWeek.sym} (${snap.biggestTradeOfWeek.name}): ${fmtPct(snap.biggestTradeOfWeek.pct)} on ${snap.biggestTradeOfWeek.dayLabel}`,
        '',
      );
    }
  }

  /* ── 4. Weekly Gainers & Losers ── */
  if (modSet.has('weeklyMovers') && (snap.weeklyMovers.stockGainers.length || snap.weeklyMovers.cryptoGainers.length)) {
    const renderCol = (title: string, rows: WeeklyMoverRow[], accent: string) => `<td style="width:50%;padding:5px;vertical-align:top;">
      <div class="mc-tile" style="border:1px solid #202d42;border-top:3px solid ${accent};border-radius:10px;padding:12px 13px;background-color:#121926;background-image:linear-gradient(#121926,#121926);">
        <div style="font-size:11.5px;font-weight:800;color:#e2e8f0;margin-bottom:8px;letter-spacing:0.02em;">${esc(title)}</div>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
          ${rows
            .map((r) => {
              const href = r.slug ? `${opts.origin}/asset/${r.slug}/` : `${opts.origin}/markets/`;
              return `<tr>
                <td style="padding:5px 0;border-top:1px solid #1e2a3d;font-size:13px;"><a href="${href}" class="mc-white" style="color:#ffffff;font-weight:700;text-decoration:none;">${esc(r.sym)}</a></td>
                <td style="padding:5px 0;border-top:1px solid #1e2a3d;font-size:13px;text-align:right;color:${pctColor(r.change7d)};font-weight:700;">${fmtPct(r.change7d)}</td>
              </tr>`;
            })
            .join('')}
        </table>
      </div>
    </td>`;

    sectionsHtml.push(`
      <tr><td style="padding:18px 24px 8px;">
        <div style="font-size:11px;font-weight:800;letter-spacing:0.09em;text-transform:uppercase;color:#22c7e8;margin-bottom:4px;">7-Day Movers</div>
        <h2 class="mc-white" style="margin:0 0 8px;font-size:19px;font-weight:800;color:#ffffff;letter-spacing:-0.015em;">Biggest Weekly Winners &amp; Laggards</h2>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
          <tr>
            ${renderCol('Top Stock Gainers (7d)', snap.weeklyMovers.stockGainers, '#2fd480')}
            ${renderCol('Top Crypto Gainers (7d)', snap.weeklyMovers.cryptoGainers, '#2fd480')}
          </tr>
          <tr>
            ${renderCol('Biggest Stock Drops (7d)', snap.weeklyMovers.stockLosers, '#ff5d6c')}
            ${renderCol('Biggest Crypto Drops (7d)', snap.weeklyMovers.cryptoLosers, '#ff5d6c')}
          </tr>
        </table>
      </td></tr>`);
  }

  /* ── 5. Top 5 Financial Stories of the Week ── */
  if (modSet.has('topNews') && snap.topStories.length) {
    const itemsHtml = snap.topStories
      .map(
        (s, i) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-bottom:${i === snap.topStories.length - 1 ? '0' : '1px solid #1e2a3d'};">
          <tr>
            <td style="width:28px;padding:11px 10px 11px 0;vertical-align:top;">
              <span style="display:inline-block;width:22px;height:22px;line-height:22px;text-align:center;border-radius:999px;background-color:#0b2330;background-image:linear-gradient(#0b2330,#0b2330);border:1px solid #22c7e8;color:#22c7e8;font-size:11px;font-weight:800;">${i + 1}</span>
            </td>
            <td style="padding:10px 0;vertical-align:top;">
              <a href="${esc(s.url)}" class="mc-white" style="color:#f8fafc;font-weight:700;font-size:14px;text-decoration:none;line-height:1.45;">${esc(s.title)}</a>
              <div style="font-size:12px;color:#94a3b8;margin-top:4px;">${esc(s.source)} &nbsp;&middot;&nbsp; <span style="color:#fbbf24;font-weight:700;">Heat ${s.heat}/100</span></div>
            </td>
          </tr>
        </table>`,
      )
      .join('');

    sectionsHtml.push(`
      <tr><td style="padding:18px 24px 8px;">
        <div style="font-size:11px;font-weight:800;letter-spacing:0.09em;text-transform:uppercase;color:#22c7e8;margin-bottom:4px;">News Leaderboard</div>
        <h2 class="mc-white" style="margin:0 0 8px;font-size:19px;font-weight:800;color:#ffffff;letter-spacing:-0.015em;">Top 5 Financial Stories of the Week</h2>
        <div class="mc-tile" style="border:1px solid #202d42;border-radius:10px;padding:4px 15px;background-color:#121926;background-image:linear-gradient(#121926,#121926);">${itemsHtml}</div>
        <div style="margin-top:9px;font-size:12.5px;"><a href="${opts.origin}/news/" style="color:#22c7e8;font-weight:700;text-decoration:none;">Explore the full Past-Week News Leaderboard &rarr;</a></div>
      </td></tr>`);

    textLines.push('--- TOP 5 STORIES OF THE WEEK ---');
    snap.topStories.forEach((s, i) => textLines.push(`${i + 1}. ${s.title} (${s.source}) ${s.url}`));
    textLines.push('');
  }

  /* ── 6. Week Ahead Calendar ── */
  if (modSet.has('calendar') && snap.calendar.length) {
    const calRows = snap.calendar
      .map(
        (c, i) => `<div style="padding:8px 0;border-bottom:${i === snap.calendar.length - 1 ? '0' : '1px solid #2d2414'};font-size:13px;line-height:1.5;">
          <strong style="color:#fbbf24;">${esc(shortDayLabel(c.date))}</strong> <span style="color:#64748b;">&mdash;</span> <span style="color:#f1f5f9;">${esc(c.label)}</span>
        </div>`,
      )
      .join('');
    sectionsHtml.push(`
      <tr><td style="padding:18px 24px 8px;">
        <div style="font-size:11px;font-weight:800;letter-spacing:0.09em;text-transform:uppercase;color:#fbbf24;margin-bottom:4px;">Dates Ahead</div>
        <h2 class="mc-white" style="margin:0 0 8px;font-size:19px;font-weight:800;color:#ffffff;letter-spacing:-0.015em;">Upcoming Market Calendar</h2>
        <div class="mc-amber" style="border:1px solid #473617;border-left:4px solid #f5b942;border-radius:10px;padding:6px 15px;background-color:#1a150b;background-image:linear-gradient(#1a150b,#1a150b);">${calRows}</div>
      </td></tr>`);
  }

  /* ── 7. Weekly Investing Academy Spotlight ── */
  if (modSet.has('academy')) {
    const a = snap.academy;
    sectionsHtml.push(`
      <tr><td style="padding:18px 24px 12px;">
        <div class="mc-teal" style="border:1px solid #164e63;border-left:4px solid #22c7e8;border-radius:12px;padding:18px 18px 16px;background-color:#0a1d28;background-image:linear-gradient(#0a1d28,#0a1d28);">
          <div style="font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#22c7e8;">Investing Academy &middot; Stage ${a.stage} (${esc(a.courseTitle)})</div>
          <h3 class="mc-white" style="margin:6px 0 7px;font-size:17px;font-weight:800;color:#ffffff;">${esc(a.lessonTitle)}</h3>
          <p style="margin:0 0 11px;font-size:13.5px;line-height:1.55;color:#cbd5e1;">${esc(a.summary)}</p>
          <ul style="margin:0 0 14px;padding-left:18px;font-size:13px;line-height:1.55;color:#e2e8f0;">
            ${a.takeaways.map((t) => `<li style="margin-bottom:5px;">${esc(t)}</li>`).join('')}
          </ul>
          <a href="${opts.origin}${a.href}" style="display:inline-block;padding:10px 18px;border-radius:8px;background-color:#22c7e8;background-image:linear-gradient(90deg,#22c7e8,#2ec4b6);color:#06080c;font-weight:800;font-size:13px;text-decoration:none;">Read free ${a.minutes}-min lesson &rarr;</a>
        </div>
      </td></tr>`);
  }

  const html = `<!DOCTYPE html>
<html lang="en" style="color-scheme:dark;supported-color-schemes:dark;">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="color-scheme" content="dark" />
<meta name="supported-color-schemes" content="dark" />
<title>${esc(subject)}</title>
<style>
  :root { color-scheme: dark; supported-color-schemes: dark; }
  body, table, td { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
  [data-ogsb] .mc-shell { background-color: #0c111b !important; }
  [data-ogsb] .mc-hf { background-color: #070b12 !important; }
  [data-ogsb] .mc-tile { background-color: #121926 !important; }
  [data-ogsb] .mc-pulse { background-color: #0e1624 !important; }
  [data-ogsb] .mc-emerald { background-color: #08261c !important; }
  [data-ogsb] .mc-amber { background-color: #1a150b !important; }
  [data-ogsb] .mc-teal { background-color: #0a1d28 !important; }
  [data-ogsc] .mc-white { color: #ffffff !important; }
</style>
</head>
<body style="margin:0;padding:0;background-color:${opts.isPreview ? '#080a0f' : 'transparent'};color:#eef1f6;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:${opts.isPreview ? '#080a0f' : 'transparent'};padding:16px 8px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="mc-shell" style="max-width:640px;background-color:#0c111b;background-image:linear-gradient(#0c111b,#0c111b);border-radius:16px;overflow:hidden;border:1px solid #1f2b3e;">
          <tr>
            <td style="height:4px;font-size:0;line-height:0;background-color:#22c7e8;background-image:linear-gradient(90deg,#22c7e8 0%,#2ec4b6 55%,#2fd480 100%);">&nbsp;</td>
          </tr>
          <tr>
            <td class="mc-hf" style="background-color:#070b12;background-image:linear-gradient(#070b12,#070b12);padding:20px 24px;border-bottom:1px solid #1b2434;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="vertical-align:middle;">
                    <a href="${opts.origin}/" style="text-decoration:none;display:inline-block;">
                      <table role="presentation" cellpadding="0" cellspacing="0">
                        <tr>
                          <td style="vertical-align:middle;padding-right:10px;">
                            <img src="${opts.origin}/brand-mark.png" width="34" height="36" alt="Market Check" style="display:block;border:0;width:34px;height:36px;" />
                          </td>
                          <td style="vertical-align:middle;">
                            <div style="font-size:21px;font-weight:800;font-style:italic;letter-spacing:-0.025em;line-height:1;">
                              <span style="color:#22c7e8;">Market</span><span class="mc-white" style="color:#ffffff;">Check</span>
                            </div>
                            <div style="font-size:12px;color:#94a3b8;margin-top:4px;">Weekly Market Digest &middot; ${esc(snap.weekRangeLabel)}</div>
                          </td>
                        </tr>
                      </table>
                    </a>
                  </td>
                  <td style="text-align:right;vertical-align:middle;">
                    <a href="${opts.origin}/" style="display:inline-block;padding:8px 14px;border-radius:8px;background-color:#0b2330;background-image:linear-gradient(#0b2330,#0b2330);color:#22c7e8;font-size:12px;font-weight:700;text-decoration:none;border:1px solid #1e6078;">Live Dashboard &rarr;</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          ${sectionsHtml.join('')}

          <tr>
            <td class="mc-hf" style="padding:24px 24px 28px;border-top:1px solid #1b2434;background-color:#070b12;background-image:linear-gradient(#070b12,#070b12);">
              <div style="text-align:center;margin-bottom:14px;">
                <a href="${esc(opts.prefsUrl)}" style="display:inline-block;padding:9px 16px;border-radius:8px;background-color:#0d2334;background-image:linear-gradient(#0d2334,#0d2334);border:1px solid #22c7e8;color:#e0f2fe;font-size:12.5px;font-weight:700;text-decoration:none;margin:4px;">Customize my 10 assets &amp; sections</a>
                <a href="${esc(opts.unsubscribeUrl)}" style="display:inline-block;padding:9px 14px;border-radius:8px;color:#cbd5e1;font-size:12.5px;font-weight:500;text-decoration:underline;margin:4px;">1-click Unsubscribe</a>
              </div>
              <p style="margin:0;font-size:11.5px;line-height:1.6;color:#94a3b8;text-align:center;">
                <strong style="color:#cbd5e1;">Not financial advice.</strong> Market Check (<a href="${opts.origin}/" style="color:#22c7e8;text-decoration:none;">marketcheck.money</a>) provides public third-party market data and educational resources only. Prices may be delayed. Questions? Email <a href="mailto:support@marketcheck.money" style="color:#22c7e8;text-decoration:none;">support@marketcheck.money</a>.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  textLines.push(
    `Customize your 10 assets & sections: ${opts.prefsUrl}`,
    `Unsubscribe: ${opts.unsubscribeUrl}`,
    `Not financial advice. https://marketcheck.money/`,
  );

  return { subject, html, text: textLines.join('\n') };
}

/** Confirmation email HTML/text for double opt-in. */
export function renderConfirmationEmail(params: {
  origin: string;
  confirmUrl: string;
  assetsCount: number;
  assetSymbols: string[];
  modulesCount: number;
}): { subject: string; html: string; text: string } {
  const symList = params.assetSymbols.join(', ');
  const subject = 'Confirm your Market Check Weekly Digest subscription';
  const html = `<!DOCTYPE html>
<html lang="en" style="color-scheme:dark;supported-color-schemes:dark;">
<head>
<meta charset="UTF-8" />
<meta name="color-scheme" content="dark" />
<meta name="supported-color-schemes" content="dark" />
<title>${subject}</title>
<style>
  [data-ogsb] .mc-shell { background-color: #0c111b !important; }
  [data-ogsb] .mc-hf { background-color: #070b12 !important; }
  [data-ogsc] .mc-white { color: #ffffff !important; }
</style>
</head>
<body style="margin:0;padding:18px 10px;background-color:transparent;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#eef1f6;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="mc-shell" style="max-width:540px;margin:0 auto;background-color:#0c111b;background-image:linear-gradient(#0c111b,#0c111b);border-radius:16px;overflow:hidden;border:1px solid #1f2b3e;">
    <tr>
      <td style="height:4px;font-size:0;line-height:0;background-color:#22c7e8;background-image:linear-gradient(90deg,#22c7e8 0%,#2ec4b6 55%,#2fd480 100%);">&nbsp;</td>
    </tr>
    <tr>
      <td class="mc-hf" style="background-color:#070b12;background-image:linear-gradient(#070b12,#070b12);padding:20px 24px;border-bottom:1px solid #1b2434;">
        <table role="presentation" cellpadding="0" cellspacing="0">
          <tr>
            <td style="vertical-align:middle;padding-right:10px;">
              <img src="${params.origin}/brand-mark.png" width="30" height="32" alt="Market Check" style="display:block;border:0;width:30px;height:32px;" />
            </td>
            <td style="vertical-align:middle;font-size:20px;font-weight:800;font-style:italic;letter-spacing:-0.025em;">
              <span style="color:#22c7e8;">Market</span><span class="mc-white" style="color:#ffffff;">Check</span>
            </td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td style="padding:26px 24px;">
        <h1 class="mc-white" style="margin:0 0 10px;font-size:21px;font-weight:800;color:#ffffff;">One click to confirm your Weekly Digest</h1>
        <p style="margin:0 0 16px;font-size:14.5px;line-height:1.65;color:#cbd5e1;">
          You selected <strong class="mc-white" style="color:#ffffff;">${params.assetsCount} ${params.assetsCount === 1 ? 'asset' : 'assets'}</strong> (<span style="color:#7dd3fc;">${esc(symList)}</span>) plus <strong class="mc-white" style="color:#ffffff;">${params.modulesCount} weekly briefing ${params.modulesCount === 1 ? 'section' : 'sections'}</strong>.
          Confirm your email below to start receiving your personalized digest every Monday morning before U.S. markets open.
        </p>
        <p style="margin:22px 0;">
          <a href="${esc(params.confirmUrl)}" style="display:inline-block;padding:12px 24px;border-radius:9px;background-color:#22c7e8;background-image:linear-gradient(90deg,#22c7e8,#2ec4b6);color:#06080c;font-weight:800;font-size:14.5px;text-decoration:none;">Confirm my Weekly Digest</a>
        </p>
        <p style="margin:0;font-size:12.5px;line-height:1.6;color:#94a3b8;">
          You can change your 10 assets, toggle sections, or unsubscribe in 1 click anytime. If you did not request this, simply ignore this email.
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    'Confirm your Market Check Weekly Digest subscription',
    '',
    `Selected assets (${params.assetsCount}): ${symList}`,
    `Confirm here: ${params.confirmUrl}`,
    '',
    'If you did not request this, simply ignore this email.',
  ].join('\n');

  return { subject, html, text };
}
