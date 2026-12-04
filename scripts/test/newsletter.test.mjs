// Checks Weekly Market Digest configuration, HMAC token security, asset-to-news
// matching, and modular HTML email rendering.
import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
if (!globalThis.crypto) globalThis.crypto = webcrypto;
import {
  ALL_MODULE_IDS,
  MAX_NEWSLETTER_ASSETS,
  isoWeekKey,
  normalizeNewsletterAssets,
  normalizeNewsletterModules,
  weeklyAcademySpotlight,
} from '../../functions/_shared/newsletterConfig.ts';
import {
  matchStoriesForAsset,
  renderWeeklyDigestEmail,
} from '../../functions/_shared/newsletterDigest.ts';
import {
  isValidEmail,
  signNewsletterToken,
  verifyNewsletterToken,
} from '../../functions/_shared/newsletterStore.ts';
import { assetEntryBySlug } from '../../src/site/catalog.ts';

/* ── 1. Asset & module normalization ── */
{
  const many = ['spy', 'qqq', 'btc', 'eth', 'sol', 'nvda', 'aapl', 'msft', 'amzn', 'googl', 'tsla', 'gold', 'btc', 'not-a-real-slug'];
  const norm = normalizeNewsletterAssets(many);
  assert.equal(norm.length, MAX_NEWSLETTER_ASSETS, 'caps selected assets at 10');
  assert.ok(!norm.includes('not-a-real-slug'), 'drops unknown slugs');
  assert.equal(new Set(norm).size, norm.length, 'deduplicates slugs');

  const mods = normalizeNewsletterModules(['snapshot', 'bestTrades', 'bogus', 'snapshot']);
  assert.deepEqual(mods, ['snapshot', 'bestTrades']);

  assert.equal(isValidEmail('investor@example.com'), true);
  assert.equal(isValidEmail('not-an-email'), false);
}

/* ── 2. HMAC token signing, purpose isolation & tamper resistance ── */
{
  const secret = 'test-newsletter-secret-value';
  const tok = await signNewsletterToken('confirm', 'User@Example.com', secret, 7);
  const ok = await verifyNewsletterToken(tok, 'confirm', secret);
  assert.deepEqual(ok, { email: 'user@example.com' });

  // Wrong purpose must fail
  assert.equal(await verifyNewsletterToken(tok, 'unsub', secret), null);
  // Wrong secret must fail
  assert.equal(await verifyNewsletterToken(tok, 'confirm', 'other-secret'), null);
  // Tampered token must fail
  assert.equal(await verifyNewsletterToken(`${tok}x`, 'confirm', secret), null);
}

/* ── 3. Asset-specific news matching ── */
{
  const nvda = assetEntryBySlug('nvda');
  const btc = assetEntryBySlug('btc');
  assert.ok(nvda && btc);
  const stories = [
    { title: 'Nvidia unveils next-gen AI chips as revenue surges', url: 'https://example.com/1', source: 'Reuters', heat: 95, topic: 'markets' },
    { title: 'Bitcoin breaks higher after spot ETF inflows accelerate', url: 'https://example.com/2', source: 'Bloomberg', heat: 90, topic: 'crypto' },
    { title: 'Local weather update for the weekend', url: 'https://example.com/3', source: 'News', heat: 10, topic: 'markets' },
  ];
  const nvdaHits = matchStoriesForAsset(nvda, stories, 2);
  assert.equal(nvdaHits.length, 1);
  assert.ok(nvdaHits[0].title.includes('Nvidia'));

  const btcHits = matchStoriesForAsset(btc, stories, 2);
  assert.equal(btcHits.length, 1);
  assert.ok(btcHits[0].title.includes('Bitcoin'));
}

/* ── 4. Weekly HTML email rendering & modular section toggling ── */
{
  const spot = weeklyAcademySpotlight(Date.UTC(2026, 11, 3));
  assert.ok(spot.href.startsWith('/learn/'));
  assert.ok(/^\d{4}-W\d{2}$/.test(isoWeekKey(Date.UTC(2026, 11, 3))));

  const snap = {
    generatedAt: '2026-12-03T13:00:00.000Z',
    weekKey: '2026-W49',
    weekRangeLabel: 'Nov 26 – Dec 3, 2026',
    macro: [
      { label: 'S&P 500', sym: 'SPX', slug: 'sp500', price: 6050, change7d: 1.4 },
      { label: 'Nasdaq', sym: 'IXIC', slug: 'nasdaq', price: 19200, change7d: 2.1 },
      { label: 'Bitcoin', sym: 'BTC', slug: 'btc', price: 96500, change7d: 4.8 },
      { label: 'Gold', sym: 'GC=F', slug: 'gold', price: 2680, change7d: -0.5 },
      { label: 'WTI Oil', sym: 'CL=F', slug: 'oil', price: 69.5, change7d: -1.8 },
      { label: '10Y Yield', sym: '^TNX', slug: 'tlt', price: 4.22, change7d: 0.4, isYield: true },
    ],
    mood: { value: 68, label: 'Greed', prevWeek: 61 },
    breadth: { stocksUpPct: 64, cryptoUpPct: 72 },
    quotesBySlug: {
      nvda: { slug: 'nvda', sym: 'NVDA', name: 'NVIDIA', kind: 'stock', group: 'Semiconductors', price: 142.5, change7d: 6.2, change1d: 1.1 },
      btc: { slug: 'btc', sym: 'BTC', name: 'Bitcoin', kind: 'crypto', group: 'Crypto', price: 96500, change7d: 4.8, change1d: 0.9 },
    },
    bestTradesByDay: [
      {
        day: '2026-12-02',
        dayLabel: 'Wed, Dec 2',
        stock: { sym: 'SMCI', name: 'Super Micro', pct: 24.3, open: 32.0, close: 39.78 },
        crypto: { sym: 'HBAR', name: 'Hedera', pct: 31.2, open: 0.21, close: 0.275 },
      },
    ],
    biggestTradeOfWeek: { kind: 'Crypto', dayLabel: 'Wed, Dec 2', sym: 'HBAR', name: 'Hedera', pct: 31.2 },
    weeklyMovers: {
      stockGainers: [{ sym: 'NVDA', name: 'NVIDIA', slug: 'nvda', price: 142.5, change7d: 6.2, kind: 'stock' }],
      stockLosers: [{ sym: 'INTC', name: 'Intel', slug: 'intc', price: 22.1, change7d: -5.4, kind: 'stock' }],
      cryptoGainers: [{ sym: 'SOL', name: 'Solana', slug: 'sol', price: 230, change7d: 12.1, kind: 'crypto' }],
      cryptoLosers: [{ sym: 'ADA', name: 'Cardano', slug: 'ada', price: 0.95, change7d: -4.2, kind: 'crypto' }],
    },
    topStories: [
      { title: 'Nvidia leads semiconductor rally on AI demand', url: 'https://example.com/nvda', source: 'Reuters', heat: 94, topic: 'markets' },
    ],
    allWeekStories: [
      { title: 'Nvidia leads semiconductor rally on AI demand', url: 'https://example.com/nvda', source: 'Reuters', heat: 94, topic: 'markets' },
    ],
    calendar: [{ date: '2026-12-09', label: 'Federal Reserve (FOMC) Rate Decision — 2:00 PM ET', kind: 'fomc' }],
    academy: spot,
  };

  const full = renderWeeklyDigestEmail(snap, {
    origin: 'https://marketcheck.money',
    assets: ['nvda', 'btc'],
    modules: [...ALL_MODULE_IDS],
    prefsUrl: 'https://marketcheck.money/newsletter/?token=abc',
    unsubscribeUrl: 'https://marketcheck.money/api/newsletter/unsubscribe?token=xyz',
  });
  assert.ok(full.subject.includes('S&P +1.4%'));
  assert.ok(full.html.includes('Last Week’s Best Trades'));
  assert.ok(full.html.includes('HBAR'));
  assert.ok(full.html.includes('Nvidia leads semiconductor rally'));
  assert.ok(full.html.includes('Customize my 10 assets'));
  assert.ok(full.html.includes('support@marketcheck.money'));

  // Minimal selection (only watchlist + topNews, no bestTrades/academy)
  const minimal = renderWeeklyDigestEmail(snap, {
    origin: 'https://marketcheck.money',
    assets: ['nvda'],
    modules: ['topNews'],
    prefsUrl: 'https://marketcheck.money/newsletter/?token=abc',
    unsubscribeUrl: 'https://marketcheck.money/api/newsletter/unsubscribe?token=xyz',
  });
  assert.ok(!minimal.html.includes('Last Week’s Best Trades'), 'disabled bestTrades module omitted');
  assert.ok(!minimal.html.includes('Global Macro Snapshot'), 'disabled snapshot module omitted');
  assert.ok(minimal.html.includes('Top 5 Financial Stories of the Week'), 'enabled topNews module included');
}

console.log('newsletter: all checks passed');
