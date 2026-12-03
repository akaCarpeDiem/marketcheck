/**
 * Canonical catalog of dedicated, statically pre-rendered SEO pages for:
 *   - Individual assets: /asset/<slug>/ (stocks, ETFs, top crypto, indexes, commodities)
 *   - High-intent comparisons: /compare/<slug>/ (e.g. btc-vs-gold, spy-vs-qqq)
 *
 * Pure TypeScript with zero browser/DOM imports so both scripts/build.mjs and
 * the client router share one source of truth.
 */
import { ETF_UNIVERSE, STOCK_UNIVERSE } from '../../functions/_shared/universes';
import { groupOf } from '../../functions/_shared/sectors';
import type { AssetKind, AssetRef } from '../../functions/_shared/userData';

export type AssetPageEntry = {
  slug: string;
  /** Query string accepted by refFromQuery (Yahoo symbol or c:<coingecko-id>). */
  query: string;
  sym: string;
  name: string;
  kind: AssetKind;
  group: string;
  cg?: string;
  yahoo?: string;
  /** Short peer comparison slugs or queries for internal linking. */
  peers?: string[];
};

const TOP_CRYPTO: { slug: string; cg: string; sym: string; name: string; group: string; peers?: string[] }[] = [
  { slug: 'btc', cg: 'bitcoin', sym: 'BTC', name: 'Bitcoin', group: 'Layer 1', peers: ['eth', 'sol', 'gold', 'sp500'] },
  { slug: 'eth', cg: 'ethereum', sym: 'ETH', name: 'Ethereum', group: 'Layer 1', peers: ['btc', 'sol', 'bnb', 'sp500'] },
  { slug: 'sol', cg: 'solana', sym: 'SOL', name: 'Solana', group: 'Layer 1', peers: ['eth', 'btc', 'sui', 'avax'] },
  { slug: 'xrp', cg: 'ripple', sym: 'XRP', name: 'XRP', group: 'Payments', peers: ['btc', 'eth', 'xlm', 'ada'] },
  { slug: 'bnb', cg: 'binancecoin', sym: 'BNB', name: 'BNB', group: 'Layer 1', peers: ['eth', 'sol', 'btc'] },
  { slug: 'doge', cg: 'dogecoin', sym: 'DOGE', name: 'Dogecoin', group: 'Meme', peers: ['shib', 'pepe', 'btc'] },
  { slug: 'ada', cg: 'cardano', sym: 'ADA', name: 'Cardano', group: 'Layer 1', peers: ['eth', 'sol', 'dot'] },
  { slug: 'trx', cg: 'tron', sym: 'TRX', name: 'TRON', group: 'Layer 1', peers: ['eth', 'sol', 'bnb'] },
  { slug: 'avax', cg: 'avalanche-2', sym: 'AVAX', name: 'Avalanche', group: 'Layer 1', peers: ['sol', 'eth', 'near'] },
  { slug: 'link', cg: 'chainlink', sym: 'LINK', name: 'Chainlink', group: 'DeFi & Oracles', peers: ['eth', 'aave', 'uni'] },
  { slug: 'sui', cg: 'sui', sym: 'SUI', name: 'Sui', group: 'Layer 1', peers: ['sol', 'apt', 'eth'] },
  { slug: 'xlm', cg: 'stellar', sym: 'XLM', name: 'Stellar', group: 'Payments', peers: ['xrp', 'btc', 'ada'] },
  { slug: 'ton', cg: 'the-open-network', sym: 'TON', name: 'Toncoin', group: 'Layer 1', peers: ['sol', 'eth', 'trx'] },
  { slug: 'shib', cg: 'shiba-inu', sym: 'SHIB', name: 'Shiba Inu', group: 'Meme', peers: ['doge', 'pepe', 'eth'] },
  { slug: 'ltc', cg: 'litecoin', sym: 'LTC', name: 'Litecoin', group: 'Payments', peers: ['btc', 'bch', 'xrp'] },
  { slug: 'hype', cg: 'hyperliquid', sym: 'HYPE', name: 'Hyperliquid', group: 'DeFi', peers: ['sol', 'eth', 'uni'] },
  { slug: 'dot', cg: 'polkadot', sym: 'DOT', name: 'Polkadot', group: 'Layer 1', peers: ['ada', 'atom', 'eth'] },
  { slug: 'bch', cg: 'bitcoin-cash', sym: 'BCH', name: 'Bitcoin Cash', group: 'Payments', peers: ['btc', 'ltc', 'xrp'] },
  { slug: 'uni', cg: 'uniswap', sym: 'UNI', name: 'Uniswap', group: 'DeFi', peers: ['aave', 'link', 'eth'] },
  { slug: 'aave', cg: 'aave', sym: 'AAVE', name: 'Aave', group: 'DeFi', peers: ['uni', 'link', 'eth'] },
  { slug: 'near', cg: 'near', sym: 'NEAR', name: 'NEAR Protocol', group: 'Layer 1', peers: ['sol', 'avax', 'icp'] },
  { slug: 'icp', cg: 'internet-computer', sym: 'ICP', name: 'Internet Computer', group: 'Layer 1', peers: ['near', 'eth', 'sol'] },
  { slug: 'apt', cg: 'aptos', sym: 'APT', name: 'Aptos', group: 'Layer 1', peers: ['sui', 'sol', 'eth'] },
  { slug: 'etc', cg: 'ethereum-classic', sym: 'ETC', name: 'Ethereum Classic', group: 'Layer 1', peers: ['eth', 'ltc', 'btc'] },
  { slug: 'xmr', cg: 'monero', sym: 'XMR', name: 'Monero', group: 'Privacy', peers: ['zec', 'btc', 'ltc'] },
  { slug: 'zec', cg: 'zcash', sym: 'ZEC', name: 'Zcash', group: 'Privacy', peers: ['xmr', 'btc', 'ltc'] },
  { slug: 'arb', cg: 'arbitrum', sym: 'ARB', name: 'Arbitrum', group: 'Layer 2', peers: ['op', 'eth', 'sol'] },
  { slug: 'op', cg: 'optimism', sym: 'OP', name: 'Optimism', group: 'Layer 2', peers: ['arb', 'eth', 'sol'] },
  { slug: 'pepe', cg: 'pepe', sym: 'PEPE', name: 'Pepe', group: 'Meme', peers: ['doge', 'shib', 'eth'] },
  { slug: 'tao', cg: 'bittensor', sym: 'TAO', name: 'Bittensor', group: 'AI & Compute', peers: ['render', 'fet', 'btc'] },
  { slug: 'render', cg: 'render-token', sym: 'RENDER', name: 'Render', group: 'AI & Compute', peers: ['tao', 'fet', 'nvda'] },
  { slug: 'fet', cg: 'fetch-ai', sym: 'FET', name: 'Artificial Superintelligence Alliance', group: 'AI & Compute', peers: ['tao', 'render', 'eth'] },
  { slug: 'fil', cg: 'filecoin', sym: 'FIL', name: 'Filecoin', group: 'Infrastructure', peers: ['render', 'icp', 'eth'] },
  { slug: 'hbar', cg: 'hedera-hashgraph', sym: 'HBAR', name: 'Hedera', group: 'Layer 1', peers: ['xrp', 'xlm', 'ada'] },
  { slug: 'vet', cg: 'vechain', sym: 'VET', name: 'VeChain', group: 'Layer 1', peers: ['hbar', 'ada', 'eth'] },
  { slug: 'algo', cg: 'algorand', sym: 'ALGO', name: 'Algorand', group: 'Layer 1', peers: ['hbar', 'ada', 'sol'] },
  { slug: 'atom', cg: 'cosmos', sym: 'ATOM', name: 'Cosmos', group: 'Layer 1', peers: ['dot', 'avax', 'eth'] },
  { slug: 'inj', cg: 'injective-protocol', sym: 'INJ', name: 'Injective', group: 'DeFi', peers: ['sol', 'hype', 'avax'] },
  { slug: 'sei', cg: 'sei-network', sym: 'SEI', name: 'Sei', group: 'Layer 1', peers: ['sui', 'sol', 'apt'] },
  { slug: 'pendle', cg: 'pendle', sym: 'PENDLE', name: 'Pendle', group: 'DeFi', peers: ['aave', 'uni', 'eth'] },
];

const BENCHMARKS_AND_COMMODITIES: AssetPageEntry[] = [
  { slug: 'sp500', query: '^GSPC', sym: 'S&P 500', name: 'S&P 500 Index', kind: 'index', group: 'US Index', yahoo: '^GSPC', peers: ['nasdaq', 'dow', 'btc', 'gold'] },
  { slug: 'nasdaq', query: '^IXIC', sym: 'Nasdaq', name: 'Nasdaq Composite', kind: 'index', group: 'US Index', yahoo: '^IXIC', peers: ['sp500', 'qqq', 'btc', 'nvda'] },
  { slug: 'dow', query: '^DJI', sym: 'Dow', name: 'Dow Jones Industrial Average', kind: 'index', group: 'US Index', yahoo: '^DJI', peers: ['sp500', 'nasdaq', 'dia'] },
  { slug: 'russell-2000', query: '^RUT', sym: 'Russell 2000', name: 'Russell 2000 Index', kind: 'index', group: 'US Index', yahoo: '^RUT', peers: ['sp500', 'iwm', 'nasdaq'] },
  { slug: 'vix', query: '^VIX', sym: 'VIX', name: 'Cboe Volatility Index (VIX)', kind: 'index', group: 'Volatility', yahoo: '^VIX', peers: ['sp500', 'gold', 'tlt'] },
  { slug: 'us-10y', query: '^TNX', sym: '10Y Yield', name: 'US 10-Year Treasury Yield', kind: 'index', group: 'Rates', yahoo: '^TNX', peers: ['tlt', 'sp500', 'gold'] },
  { slug: 'gold', query: 'GC=F', sym: 'Gold', name: 'Gold Futures', kind: 'future', group: 'Precious Metals', yahoo: 'GC=F', peers: ['silver', 'btc', 'sp500', 'gld'] },
  { slug: 'silver', query: 'SI=F', sym: 'Silver', name: 'Silver Futures', kind: 'future', group: 'Precious Metals', yahoo: 'SI=F', peers: ['gold', 'copper', 'slv', 'btc'] },
  { slug: 'oil', query: 'CL=F', sym: 'WTI Oil', name: 'WTI Crude Oil Futures', kind: 'future', group: 'Energy', yahoo: 'CL=F', peers: ['gold', 'xom', 'uso', 'sp500'] },
  { slug: 'copper', query: 'HG=F', sym: 'Copper', name: 'Copper Futures', kind: 'future', group: 'Industrial Metals', yahoo: 'HG=F', peers: ['gold', 'silver', 'cper'] },
];

export const ASSET_CATALOG: AssetPageEntry[] = [
  ...BENCHMARKS_AND_COMMODITIES,
  ...TOP_CRYPTO.map((c): AssetPageEntry => ({
    slug: c.slug,
    query: `c:${c.cg}`,
    sym: c.sym,
    name: c.name,
    kind: 'crypto',
    group: c.group,
    cg: c.cg,
    peers: c.peers,
  })),
  ...STOCK_UNIVERSE.map((s): AssetPageEntry => ({
    slug: s.yahoo.toLowerCase(),
    query: s.yahoo,
    sym: s.label,
    name: s.name,
    kind: 'stock',
    group: groupOf(s.yahoo),
    yahoo: s.yahoo,
  })),
  ...ETF_UNIVERSE.map((e): AssetPageEntry => ({
    slug: e.yahoo.toLowerCase(),
    query: e.yahoo,
    sym: e.label,
    name: e.name,
    kind: 'etf',
    group: groupOf(e.yahoo),
    yahoo: e.yahoo,
  })),
];

const BY_SLUG = new Map<string, AssetPageEntry>(ASSET_CATALOG.map((a) => [a.slug, a]));
const BY_CG = new Map<string, AssetPageEntry>(ASSET_CATALOG.filter((a) => a.cg).map((a) => [a.cg!, a]));
const BY_YAHOO = new Map<string, AssetPageEntry>(ASSET_CATALOG.filter((a) => a.yahoo).map((a) => [a.yahoo!.toUpperCase(), a]));

export function assetEntryBySlug(slug: string): AssetPageEntry | null {
  return BY_SLUG.get(slug.toLowerCase()) ?? null;
}

export function assetEntryForRef(ref: AssetRef): AssetPageEntry | null {
  if (ref.cg) return BY_CG.get(ref.cg.toLowerCase()) ?? null;
  if (ref.yahoo) {
    const hit = BY_YAHOO.get(ref.yahoo.toUpperCase());
    if (hit) return hit;
    if (/-USD$/i.test(ref.yahoo)) {
      const sym = ref.yahoo.replace(/-USD$/i, '').toLowerCase();
      return BY_SLUG.get(sym) ?? null;
    }
  }
  return BY_SLUG.get(ref.sym.toLowerCase()) ?? null;
}

export function assetPathForRef(ref: AssetRef): string | null {
  const entry = assetEntryForRef(ref);
  return entry ? `/asset/${entry.slug}/` : null;
}

export function assetRefFromEntry(entry: AssetPageEntry): AssetRef {
  if (entry.cg) {
    return { key: `c:${entry.cg}`, sym: entry.sym, name: entry.name, kind: 'crypto', cg: entry.cg };
  }
  return {
    key: `y:${(entry.yahoo ?? entry.sym).toUpperCase()}`,
    sym: entry.sym,
    name: entry.name,
    kind: entry.kind,
    yahoo: entry.yahoo ?? entry.sym,
  };
}

/** Pick 4 relevant peer entries for internal cross-links on an asset page. */
export function peerEntriesFor(entry: AssetPageEntry): AssetPageEntry[] {
  if (entry.peers?.length) {
    return entry.peers.map((s) => BY_SLUG.get(s)).filter((x): x is AssetPageEntry => !!x && x.slug !== entry.slug).slice(0, 4);
  }
  const sameGroup = ASSET_CATALOG.filter((a) => a.kind === entry.kind && a.group === entry.group && a.slug !== entry.slug);
  const picks = sameGroup.slice(0, 3);
  const sp = BY_SLUG.get('sp500');
  if (sp && sp.slug !== entry.slug && !picks.some((p) => p.slug === sp.slug)) picks.push(sp);
  return picks.slice(0, 4);
}

/* ── Canonical Comparison Pages (/compare/<slug>/) ──────────────────────── */

export type ComparePageEntry = {
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  syms: string[];
  range: '1M' | '3M' | '6M' | 'YTD' | '1Y' | '5Y';
  category: 'Benchmarks' | 'Crypto' | 'Stocks' | 'ETFs' | 'Commodities';
  blurb: string;
};

export const COMPARE_CATALOG: ComparePageEntry[] = [
  {
    slug: 'btc-vs-gold',
    title: 'Bitcoin vs Gold: Performance, Volatility & Correlation',
    shortTitle: 'Bitcoin vs Gold',
    description: 'Compare Bitcoin (BTC) vs Gold futures side by side: total return, annualized volatility, maximum drawdown, and daily correlation on Market Check.',
    syms: ['c:bitcoin', 'GC=F'],
    range: '1Y',
    category: 'Benchmarks',
    blurb: 'The classic digital store-of-value vs physical safe-haven matchup. Compare how Bitcoin and Gold stack up on raw return, worst drawdown, and whether they actually move together.',
  },
  {
    slug: 'btc-vs-sp500',
    title: 'Bitcoin vs S&P 500: Return, Risk & Correlation',
    shortTitle: 'Bitcoin vs S&P 500',
    description: 'Live side-by-side comparison of Bitcoin vs the S&P 500 index: percent return, volatility, max drawdown, and daily correlation over 1M, 1Y, and 5Y.',
    syms: ['c:bitcoin', '^GSPC'],
    range: '1Y',
    category: 'Benchmarks',
    blurb: 'See how Bitcoin performs relative to the flagship US equity benchmark across risk-on rallies and market drawdowns.',
  },
  {
    slug: 'stocks-vs-bitcoin-vs-gold',
    title: 'S&P 500 vs Bitcoin vs Gold: Cross-Asset Comparison',
    shortTitle: 'S&P 500 vs BTC vs Gold',
    description: 'Compare US stocks (S&P 500), Bitcoin, and Gold on one rebased chart with volatility, drawdown, and correlation scorecard.',
    syms: ['^GSPC', 'c:bitcoin', 'GC=F'],
    range: '1Y',
    category: 'Benchmarks',
    blurb: 'Three major asset classes on one chart: equities, crypto, and precious metals compared on return, bumpiness, and diversification value.',
  },
  {
    slug: 'spy-vs-qqq',
    title: 'SPY vs QQQ: S&P 500 vs Nasdaq-100 ETF Comparison',
    shortTitle: 'SPY vs QQQ',
    description: 'Compare SPY (S&P 500) and QQQ (Nasdaq-100) side by side: live returns, annualized volatility, maximum drawdown, and daily correlation.',
    syms: ['SPY', 'QQQ'],
    range: '1Y',
    category: 'ETFs',
    blurb: 'Broad US large-cap exposure (SPY) vs concentrated Nasdaq-100 tech growth (QQQ). Check whether QQQ’s extra upside came with deeper drawdowns.',
  },
  {
    slug: 'voo-vs-vti',
    title: 'VOO vs VTI: Vanguard S&P 500 vs Total Stock Market',
    shortTitle: 'VOO vs VTI',
    description: 'Compare Vanguard S&P 500 ETF (VOO) vs Vanguard Total Stock Market ETF (VTI): performance, volatility, drawdown, and correlation.',
    syms: ['VOO', 'VTI'],
    range: '5Y',
    category: 'ETFs',
    blurb: 'One of the most common long-term investing debates: the 500 largest US companies (VOO) vs the entire US stock market including mid- and small-caps (VTI).',
  },
  {
    slug: 'voo-vs-spy',
    title: 'VOO vs SPY: Comparing the Two Largest S&P 500 ETFs',
    shortTitle: 'VOO vs SPY',
    description: 'Compare VOO and SPY price returns, volatility, drawdown, and correlation over 1 year and 5 years.',
    syms: ['VOO', 'SPY'],
    range: '1Y',
    category: 'ETFs',
    blurb: 'Both track the S&P 500 index, so their price paths track almost identically—use this scorecard to verify tracking behavior and check fee drag in our calculators.',
  },
  {
    slug: 'spy-vs-iwm',
    title: 'SPY vs IWM: Large-Cap vs Small-Cap US Stocks',
    shortTitle: 'SPY vs IWM',
    description: 'Compare S&P 500 (SPY) vs Russell 2000 small-caps (IWM): return, volatility, max drawdown, and correlation.',
    syms: ['SPY', 'IWM'],
    range: '1Y',
    category: 'ETFs',
    blurb: 'Compare mega-cap US leaders (SPY) against domestic small-cap stocks (IWM) to gauge market breadth and rate sensitivity.',
  },
  {
    slug: 'spy-vs-dia',
    title: 'SPY vs DIA: S&P 500 vs Dow Jones ETF Comparison',
    shortTitle: 'SPY vs DIA',
    description: 'Compare SPY (S&P 500) and DIA (Dow Jones 30) on performance, volatility, drawdown, and daily correlation.',
    syms: ['SPY', 'DIA'],
    range: '1Y',
    category: 'ETFs',
    blurb: 'Market-cap-weighted S&P 500 (SPY) vs the 30 price-weighted blue chips of the Dow (DIA).',
  },
  {
    slug: 'spy-vs-tlt',
    title: 'SPY vs TLT: US Stocks vs 20+ Year Treasury Bonds',
    shortTitle: 'SPY vs TLT',
    description: 'Compare S&P 500 (SPY) vs long-term US Treasury bonds (TLT) to see returns, drawdowns, and whether bonds are hedging stocks.',
    syms: ['SPY', 'TLT'],
    range: '1Y',
    category: 'ETFs',
    blurb: 'Track the classic stock-bond relationship: check whether long Treasuries (TLT) are moving opposite to stocks (SPY) or positively correlated.',
  },
  {
    slug: 'qqq-vs-smh',
    title: 'QQQ vs SMH: Nasdaq-100 vs Semiconductor ETF',
    shortTitle: 'QQQ vs SMH',
    description: 'Compare Invesco QQQ vs VanEck Semiconductor ETF (SMH): return, volatility, drawdown, and correlation.',
    syms: ['QQQ', 'SMH'],
    range: '1Y',
    category: 'ETFs',
    blurb: 'Compare diversified big-tech exposure (QQQ) against pure-play chipmakers (SMH) leading the AI hardware cycle.',
  },
  {
    slug: 'bnd-vs-agg',
    title: 'BND vs AGG: Core US Bond Market ETFs Compared',
    shortTitle: 'BND vs AGG',
    description: 'Compare Vanguard Total Bond Market (BND) vs iShares Core US Aggregate Bond (AGG) side by side.',
    syms: ['BND', 'AGG'],
    range: '1Y',
    category: 'ETFs',
    blurb: 'Two flagship investment-grade US bond ETFs compared on price return, volatility, and drawdown.',
  },
  {
    slug: 'vti-vs-vea',
    title: 'VTI vs VEA: US Stocks vs International Developed Markets',
    shortTitle: 'VTI vs VEA',
    description: 'Compare US total stock market (VTI) vs international developed stocks (VEA): performance, volatility, and correlation.',
    syms: ['VTI', 'VEA'],
    range: '1Y',
    category: 'ETFs',
    blurb: 'Measure US equity leadership against developed international markets across Europe, Japan, Canada, and Australia.',
  },
  {
    slug: 'nvda-vs-amd',
    title: 'NVDA vs AMD: NVIDIA vs AMD Stock Comparison',
    shortTitle: 'NVDA vs AMD',
    description: 'Compare NVIDIA (NVDA) and AMD stock performance, volatility, max drawdown, and daily correlation on Market Check.',
    syms: ['NVDA', 'AMD'],
    range: '1Y',
    category: 'Stocks',
    blurb: 'The two biggest GPU and AI accelerator rivals compared on total return, swing size, and how tightly their daily moves track each other.',
  },
  {
    slug: 'nvda-vs-avgo',
    title: 'NVDA vs AVGO: NVIDIA vs Broadcom Stock Comparison',
    shortTitle: 'NVDA vs AVGO',
    description: 'Compare NVIDIA (NVDA) vs Broadcom (AVGO): return, volatility, drawdown, and correlation.',
    syms: ['NVDA', 'AVGO'],
    range: '1Y',
    category: 'Stocks',
    blurb: 'Compare GPUs (NVIDIA) vs custom AI silicon and networking (Broadcom) side by side.',
  },
  {
    slug: 'aapl-vs-msft',
    title: 'AAPL vs MSFT: Apple vs Microsoft Stock Comparison',
    shortTitle: 'AAPL vs MSFT',
    description: 'Compare Apple (AAPL) and Microsoft (MSFT) performance, volatility, worst drop, and correlation over 1Y and 5Y.',
    syms: ['AAPL', 'MSFT'],
    range: '1Y',
    category: 'Stocks',
    blurb: 'Two of the largest companies in the world compared on return consistency, volatility, and drawdown depth.',
  },
  {
    slug: 'amzn-vs-googl',
    title: 'AMZN vs GOOGL: Amazon vs Alphabet Stock Comparison',
    shortTitle: 'AMZN vs GOOGL',
    description: 'Compare Amazon (AMZN) and Alphabet (GOOGL): performance, volatility, drawdown, and daily correlation.',
    syms: ['AMZN', 'GOOGL'],
    range: '1Y',
    category: 'Stocks',
    blurb: 'Cloud and digital-ads giants AWS/Amazon vs Google/Alphabet compared across returns and risk metrics.',
  },
  {
    slug: 'tsla-vs-nvda',
    title: 'TSLA vs NVDA: Tesla vs NVIDIA Stock Comparison',
    shortTitle: 'TSLA vs NVDA',
    description: 'Compare Tesla (TSLA) vs NVIDIA (NVDA) stock return, volatility, worst drop, and correlation.',
    syms: ['TSLA', 'NVDA'],
    range: '1Y',
    category: 'Stocks',
    blurb: 'Two of the most actively traded mega-cap growth stocks compared on raw upside and stomach-churning drawdowns.',
  },
  {
    slug: 'meta-vs-nflx',
    title: 'META vs NFLX: Meta vs Netflix Stock Comparison',
    shortTitle: 'META vs NFLX',
    description: 'Compare Meta Platforms (META) vs Netflix (NFLX): performance, volatility, drawdown, and correlation.',
    syms: ['META', 'NFLX'],
    range: '1Y',
    category: 'Stocks',
    blurb: 'Compare social/advertising giant Meta against streaming leader Netflix on return and volatility.',
  },
  {
    slug: 'coin-vs-mstr',
    title: 'COIN vs MSTR: Coinbase vs Strategy vs Bitcoin',
    shortTitle: 'COIN vs MSTR vs BTC',
    description: 'Compare Coinbase (COIN), Strategy (MSTR), and spot Bitcoin (BTC): returns, volatility, max drawdown, and correlation.',
    syms: ['COIN', 'MSTR', 'c:bitcoin'],
    range: '1Y',
    category: 'Stocks',
    blurb: 'See how crypto equity proxies Coinbase and Strategy behave compared to holding Bitcoin directly—including leverage-like volatility.',
  },
  {
    slug: 'lly-vs-nvo',
    title: 'LLY vs NVO: Eli Lilly vs Novo Nordisk Comparison',
    shortTitle: 'LLY vs NVO',
    description: 'Compare Eli Lilly (LLY) and Novo Nordisk (NVO) stock performance, volatility, and correlation.',
    syms: ['LLY', 'NVO'],
    range: '1Y',
    category: 'Stocks',
    blurb: 'Compare the two global GLP-1 pharmaceutical leaders side by side on return and drawdown.',
  },
  {
    slug: 'jpm-vs-gs',
    title: 'JPM vs GS: JPMorgan vs Goldman Sachs Comparison',
    shortTitle: 'JPM vs GS',
    description: 'Compare JPMorgan Chase (JPM) vs Goldman Sachs (GS): performance, volatility, drawdown, and daily correlation.',
    syms: ['JPM', 'GS'],
    range: '1Y',
    category: 'Stocks',
    blurb: 'Universal banking powerhouse JPMorgan vs investment-banking heavyweight Goldman Sachs.',
  },
  {
    slug: 'wmt-vs-cost',
    title: 'WMT vs COST: Walmart vs Costco Stock Comparison',
    shortTitle: 'WMT vs COST',
    description: 'Compare Walmart (WMT) and Costco (COST) stock returns, volatility, worst drawdown, and correlation.',
    syms: ['WMT', 'COST'],
    range: '1Y',
    category: 'Stocks',
    blurb: 'Two defensive retail giants compared on return stability, volatility, and drawdowns.',
  },
  {
    slug: 'ko-vs-pep',
    title: 'KO vs PEP: Coca-Cola vs PepsiCo Stock Comparison',
    shortTitle: 'KO vs PEP',
    description: 'Compare Coca-Cola (KO) and PepsiCo (PEP) price returns, volatility, drawdown, and correlation.',
    syms: ['KO', 'PEP'],
    range: '1Y',
    category: 'Stocks',
    blurb: 'The classic consumer-staples rivalry compared on price stability and correlation.',
  },
  {
    slug: 'xom-vs-cvx',
    title: 'XOM vs CVX: ExxonMobil vs Chevron Stock Comparison',
    shortTitle: 'XOM vs CVX',
    description: 'Compare ExxonMobil (XOM) vs Chevron (CVX) alongside WTI crude oil performance, volatility, and correlation.',
    syms: ['XOM', 'CVX', 'CL=F'],
    range: '1Y',
    category: 'Stocks',
    blurb: 'See how US energy supermajors ExxonMobil and Chevron track crude oil prices with lower volatility.',
  },
  {
    slug: 'big-tech',
    title: 'Big Tech Stock Race: AAPL vs MSFT vs NVDA vs GOOGL vs AMZN',
    shortTitle: 'Big Tech Race',
    description: 'Compare Apple, Microsoft, NVIDIA, Alphabet, and Amazon side by side on one live chart with volatility and correlation matrix.',
    syms: ['AAPL', 'MSFT', 'NVDA', 'GOOGL', 'AMZN'],
    range: '1Y',
    category: 'Stocks',
    blurb: 'Five mega-cap technology leaders head-to-head on return, volatility, worst drop, and pairwise correlation.',
  },
  {
    slug: 'btc-vs-eth',
    title: 'Bitcoin vs Ethereum (BTC vs ETH) Performance & Correlation',
    shortTitle: 'Bitcoin vs Ethereum',
    description: 'Compare Bitcoin (BTC) and Ethereum (ETH) side by side: percent return, annualized volatility, drawdown, and daily correlation.',
    syms: ['c:bitcoin', 'c:ethereum'],
    range: '1Y',
    category: 'Crypto',
    blurb: 'The two largest cryptocurrencies compared on relative performance, drawdown resilience, and how tightly ETH tracks BTC.',
  },
  {
    slug: 'eth-vs-sol',
    title: 'Ethereum vs Solana (ETH vs SOL) Comparison',
    shortTitle: 'Ethereum vs Solana',
    description: 'Compare Ethereum (ETH) vs Solana (SOL) live returns, volatility, worst drop, and daily correlation.',
    syms: ['c:ethereum', 'c:solana'],
    range: '1Y',
    category: 'Crypto',
    blurb: 'Smart-contract layer-1 leaders Ethereum and Solana head-to-head across return, volatility, and drawdowns.',
  },
  {
    slug: 'crypto-majors',
    title: 'Crypto Majors: BTC vs ETH vs SOL vs XRP',
    shortTitle: 'Crypto Majors',
    description: 'Compare Bitcoin, Ethereum, Solana, and XRP on one rebased chart with volatility, drawdown, and correlation matrix.',
    syms: ['c:bitcoin', 'c:ethereum', 'c:solana', 'c:ripple'],
    range: '1Y',
    category: 'Crypto',
    blurb: 'Compare the four most-watched major cryptocurrencies side by side across returns, swings, and correlation.',
  },
  {
    slug: 'gold-vs-silver',
    title: 'Gold vs Silver: Precious Metals Performance & Volatility',
    shortTitle: 'Gold vs Silver',
    description: 'Compare Gold and Silver futures side by side: total return, annualized volatility, worst drop, and correlation.',
    syms: ['GC=F', 'SI=F'],
    range: '1Y',
    category: 'Commodities',
    blurb: 'Gold’s steady store-of-value profile vs Silver’s higher-beta industrial and precious-metal swings.',
  },
  {
    slug: 'gld-vs-slv',
    title: 'GLD vs SLV: Gold ETF vs Silver ETF Comparison',
    shortTitle: 'GLD vs SLV',
    description: 'Compare SPDR Gold Shares (GLD) vs iShares Silver Trust (SLV) side by side on performance, volatility, and correlation.',
    syms: ['GLD', 'SLV'],
    range: '1Y',
    category: 'Commodities',
    blurb: 'The two most popular precious-metals ETFs compared on return, volatility, and drawdown depth.',
  },
  {
    slug: 'gold-vs-oil',
    title: 'Gold vs Crude Oil: Safe Haven vs Energy Benchmark',
    shortTitle: 'Gold vs Crude Oil',
    description: 'Compare Gold futures vs WTI Crude Oil futures: return, volatility, maximum drawdown, and correlation.',
    syms: ['GC=F', 'CL=F'],
    range: '1Y',
    category: 'Commodities',
    blurb: 'Compare inflation-hedge bullion against economically sensitive WTI crude oil.',
  },
  {
    slug: 'btc-vs-nasdaq',
    title: 'Bitcoin vs Nasdaq: Crypto vs Tech Stocks Comparison',
    shortTitle: 'Bitcoin vs Nasdaq',
    description: 'Compare Bitcoin (BTC) vs Nasdaq Composite side by side to test how closely crypto moves with tech stocks.',
    syms: ['c:bitcoin', '^IXIC'],
    range: '1Y',
    category: 'Benchmarks',
    blurb: 'Check whether Bitcoin is trading like high-beta tech or decoupling from the Nasdaq Composite.',
  },
];

const COMPARE_BY_SLUG = new Map<string, ComparePageEntry>(COMPARE_CATALOG.map((c) => [c.slug, c]));

export function compareEntryBySlug(slug: string): ComparePageEntry | null {
  return COMPARE_BY_SLUG.get(slug.toLowerCase()) ?? null;
}

/** Find curated comparison pages that feature a given asset query (e.g. "NVDA", "c:bitcoin"). */
export function comparisonsForAsset(query: string, limit = 4): ComparePageEntry[] {
  const q = query.toLowerCase();
  return COMPARE_CATALOG.filter((c) => c.syms.some((s) => s.toLowerCase() === q)).slice(0, limit);
}
