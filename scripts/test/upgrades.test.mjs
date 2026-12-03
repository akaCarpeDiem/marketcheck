// Checks the new upgrades: crypto RWA/outlier filtering, multi-brand headline matching,
// SEO catalog uniqueness, and calculator/backtester math.
import assert from 'node:assert/strict';
import { coinsFromCoinGecko, isMoverCandidate } from '../../functions/_shared/cryptoUniverse.ts';
import { brandsIn } from '../../src/lib/brands.ts';
import { compoundSchedule, feeDragComparison, simulateBacktest } from '../../src/lib/calculators.ts';
import { ASSET_CATALOG, COMPARE_CATALOG, assetEntryBySlug, compareEntryBySlug } from '../../src/site/catalog.ts';

/* ── Crypto RWA / tokenized equity & listing-spike hygiene ── */
{
  const coins = coinsFromCoinGecko([
    { id: 'bitcoin', symbol: 'btc', name: 'Bitcoin', current_price: 90000, market_cap: 1.8e12, total_volume: 3e10, market_cap_rank: 1, price_change_percentage_24h_in_currency: 3.2, price_change_percentage_7d_in_currency: 5.1 },
    { id: 'nvidia-xstock', symbol: 'nvdax', name: 'NVIDIA xStock', current_price: 140, market_cap: 5e8, total_volume: 2e7, market_cap_rank: 90, price_change_percentage_24h_in_currency: 4.5, price_change_percentage_7d_in_currency: 6.0 },
    { id: 'figure-heloc', symbol: 'figr_heloc', name: 'Figure Heloc', current_price: 1.06, market_cap: 2.9e10, total_volume: 2.6e7, market_cap_rank: 8, price_change_percentage_24h_in_currency: 0.6, price_change_percentage_7d_in_currency: 1.1 },
    { id: 'tether-gold', symbol: 'xaut', name: 'Tether Gold', current_price: 3600, market_cap: 1e9, total_volume: 5e7, market_cap_rank: 65, price_change_percentage_24h_in_currency: 0.9, price_change_percentage_7d_in_currency: 1.5 },
    { id: 'ritual-new', symbol: 'ritual', name: 'Ritual', current_price: 2.4, market_cap: 1e8, total_volume: 5e6, market_cap_rank: 180, price_change_percentage_24h_in_currency: 1035, price_change_percentage_7d_in_currency: null },
  ]);
  const byId = new Map(coins.map((c) => [c.id, c]));
  assert.equal(isMoverCandidate(byId.get('bitcoin')), true, 'Bitcoin stays a valid mover');
  assert.equal(byId.get('nvidia-xstock').wrapped, 1, 'Tokenized stock marked wrapped/pegged');
  assert.equal(isMoverCandidate(byId.get('nvidia-xstock')), false, 'Tokenized stock excluded from crypto movers');
  assert.equal(byId.get('figure-heloc').stable, 1, 'FIGR_HELOC marked stable/pegged');
  assert.equal(isMoverCandidate(byId.get('figure-heloc')), false, 'FIGR_HELOC excluded from crypto movers');
  assert.equal(byId.get('tether-gold').stable, 1, 'XAUT marked stable/pegged');
  assert.equal(isMoverCandidate(byId.get('ritual-new')), false, 'New listing +1035% spike with no 7d history excluded');
}

/* ── Multi-brand ticker extraction ── */
{
  const hits = brandsIn('Nvidia beats estimates as Bitcoin slides and S&P 500 hits a record', 3);
  assert.deepEqual(
    hits.map((h) => h.stock || h.coin || h.yahoo),
    ['NVDA', 'bitcoin', '^GSPC'],
  );
  assert.equal(brandsIn('Local bakery wins national award').length, 0);
}

/* ── SEO catalog integrity ── */
{
  assert.ok(ASSET_CATALOG.length >= 190, `expected >=190 asset pages, got ${ASSET_CATALOG.length}`);
  const assetSlugs = new Set(ASSET_CATALOG.map((a) => a.slug));
  assert.equal(assetSlugs.size, ASSET_CATALOG.length, 'all asset slugs must be unique');
  assert.ok(assetEntryBySlug('nvda'), 'NVDA asset page exists');
  assert.ok(assetEntryBySlug('btc'), 'BTC asset page exists');
  assert.ok(assetEntryBySlug('spy'), 'SPY asset page exists');
  assert.ok(assetEntryBySlug('gold'), 'Gold asset page exists');

  assert.ok(COMPARE_CATALOG.length >= 30, `expected >=30 compare pages, got ${COMPARE_CATALOG.length}`);
  const cmpSlugs = new Set(COMPARE_CATALOG.map((c) => c.slug));
  assert.equal(cmpSlugs.size, COMPARE_CATALOG.length, 'all compare slugs must be unique');
  assert.ok(compareEntryBySlug('btc-vs-gold'), 'btc-vs-gold exists');
  assert.ok(compareEntryBySlug('spy-vs-qqq'), 'spy-vs-qqq exists');
}

/* ── Calculators & Backtester math ── */
{
  const DAY = 86_400_000;
  const t0 = Date.UTC(2025, 0, 1);
  // 13 monthly-ish bars doubling from 100 to 200.
  const bars = Array.from({ length: 366 }, (_, i) => ({
    t: t0 + i * DAY,
    v: 100 + (100 * i) / 365,
  }));
  const lump = simulateBacktest(bars, { initial: 1000, monthly: 0 });
  assert.ok(lump);
  assert.ok(Math.abs(lump.finalValue - 2000) < 1, 'lump sum doubles when price doubles');
  assert.ok(Math.abs(lump.returnPct - 100) < 0.1);

  const dca = simulateBacktest(bars, { initial: 1000, monthly: 100 });
  assert.ok(dca);
  assert.ok(dca.totalContributed > 2000, 'DCA adds monthly contributions');
  assert.ok(dca.finalValue > dca.totalContributed, 'DCA profits in rising market');

  const cmp = compoundSchedule({ initial: 10_000, monthly: 0, annualRatePct: 10, inflationPct: 3, years: 10 });
  assert.equal(cmp.length, 10);
  assert.ok(cmp[9].nominal > 26_000 && cmp[9].nominal < 28_000);
  assert.ok(cmp[9].real < cmp[9].nominal && cmp[9].real > 19_000);

  const fees = feeDragComparison({ initial: 10_000, monthly: 500, grossReturnPct: 8, lowFeePct: 0.03, highFeePct: 0.75, years: 20 });
  assert.ok(fees.lowBalance > fees.highBalance);
  assert.ok(fees.lostDollars > 20_000, '0.72% fee drag over 20y costs tens of thousands');
}

console.log('upgrades: all checks passed');
