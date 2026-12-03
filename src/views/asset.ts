/**
 * Dedicated full-page Asset View (/asset/<slug>/):
 * Full-width interactive chart, multi-timeframe chips, live key statistics,
 * portfolio position, related ranked headlines, company/coin profile,
 * peer comparison links, and 1-click backtester jump.
 */
import type { CryptoTf } from '../../functions/_shared/cryptoUniverse';
import type { EquityTf } from '../../functions/_shared/equityUniverse';
import {
  avatar,
  coinForPair,
  externalLinks,
  KIND_LABEL,
  lookup,
  priceText,
  unitSuffix,
  type Priced,
} from '../data/assets';
import { coinGeckoBars, coinGeckoCandles, coinOf, rangeStart, verifiedPair, yahooBars, type ChartMeta, type DailyRange } from '../data/history';
import { crypto, equities, quotes, wantQuotes } from '../data/market';
import { news } from '../data/news';
import { boards } from '../data/newsboard';
import { profileFor } from '../data/profiles';
import { data, isWatched, pref, setPref, toggleWatch } from '../data/user';
import { esc, frame, html, on, raw, render } from '../lib/dom';
import { compact, dir, money, pct, price as fmtPrice, quantity, signedMoney } from '../lib/format';
import { icon } from '../lib/icons';
import { rangeBar } from '../lib/spark';
import { Scope } from '../lib/store';
import type { View } from '../router';
import { assetEntryBySlug, assetRefFromEntry, comparisonsForAsset, peerEntriesFor } from '../site/catalog';
import { adSlot, pushAds } from '../ui/ads';
import { createChart, type Chart, type ChartLine, type ChartPoint } from '../ui/chart';
import { assetQuery } from '../ui/drawer';
import { openHoldingForm } from '../ui/holding';
import { toast } from '../ui/toast';
import { relatedNewsHtml, warmRelatedNews } from './parts/relatedNews';

type RangeId = '1D' | '5D' | '7D' | '1M' | '3M' | '6M' | 'YTD' | '1Y' | '5Y';
type Spec = { id: RangeId; range: string; interval: string; bar: string; lookback?: string; start?: DailyRange; days?: number };

const YAHOO_RANGES: Spec[] = [
  { id: '1D', range: '1d', interval: '5m', bar: '5-min' },
  { id: '5D', range: '5d', interval: '15m', bar: '15-min' },
  { id: '1M', range: '1mo', interval: '60m', bar: 'hour' },
  { id: '6M', range: '6mo', interval: '1d', bar: 'day', lookback: '2y', start: '6M' },
  { id: 'YTD', range: 'ytd', interval: '1d', bar: 'day', lookback: '2y', start: 'YTD' },
  { id: '1Y', range: '1y', interval: '1d', bar: 'day', lookback: '2y', start: '1Y' },
  { id: '5Y', range: '5y', interval: '1wk', bar: 'week', lookback: '10y', start: '5Y' },
];

const COIN_RANGES: Spec[] = [
  { id: '1D', days: 1, range: '1d', interval: '15m', bar: '15-min' },
  { id: '7D', days: 7, range: '5d', interval: '60m', bar: 'hour' },
  { id: '1M', days: 30, range: '1mo', interval: '60m', bar: 'hour' },
  { id: '3M', days: 90, range: '3mo', interval: '1d', bar: 'day', lookback: '2y', start: '3M' },
  { id: '1Y', days: 365, range: '1y', interval: '1d', bar: 'day', lookback: '2y', start: '1Y' },
];

const BENCHMARKS: [string, string][] = [
  ['^GSPC', 'S&P 500'],
  ['^IXIC', 'Nasdaq'],
  ['BTC-USD', 'Bitcoin'],
  ['ETH-USD', 'Ether'],
  ['GC=F', 'Gold'],
];
const COMPARE_COLOUR = '#a78bfa';
const AVERAGES = [50, 200];

const daily = (spec: Spec) => spec.bar === 'day' || spec.bar === 'week';
const fmtShort = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });
const fmtDayTime = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
const fmtDay = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' });
const fmtDayYear = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
const fmtMonthYear = new Intl.DateTimeFormat(undefined, { month: 'short', year: '2-digit' });
const DAY = 86_400_000;
const tipTime = (ms: number, span: number): string => (span <= 45 * DAY ? fmtDayTime.format(ms) : fmtDayYear.format(ms));
const axisTime = (ms: number, span: number): string => (span <= 1.5 * DAY ? fmtShort.format(ms) : span <= 200 * DAY ? fmtDay.format(ms) : fmtMonthYear.format(ms));

function slugFromPath(pathname: string): string {
  const m = pathname.match(/^\/asset\/([^/]+)\/?$/i);
  return m?.[1]?.toLowerCase() ?? '';
}

function stat(label: string, value: string, extra = ''): string {
  return `<div class="stat"><dt>${esc(label)}</dt><dd class="num">${value}${extra}</dd></div>`;
}

function changeChips(p: Priced): string {
  const chip = (label: string, v: number | null | undefined) =>
    v == null ? '' : `<span class="chg-chip ${dir(v)}"><em>${label}</em><b class="num">${pct(v)}</b></span>`;
  if (p.coin) {
    const tfs: CryptoTf[] = ['1h', '4h', '8h', '24h', '7d', '30d', '1y'];
    return tfs.map((tf) => chip(tf, p.coin!.ch[tf])).join('');
  }
  if (p.equity) {
    const tfs: [EquityTf, string][] = [['24h', '1D'], ['7d', '1W'], ['30d', '1M'], ['ytd', 'YTD'], ['1y', '1Y']];
    return tfs.map(([tf, label]) => chip(label, p.equity!.ch[tf])).join('');
  }
  return '';
}

export const assetView: View = {
  mount(el) {
    const scope = new Scope();
    const slug = slugFromPath(location.pathname);
    const entry = assetEntryBySlug(slug);
    if (!entry) {
      el.innerHTML = `<section class="page-intro notfound"><h1>Asset not found</h1><p>We could not find a dedicated page for that symbol.</p><p><a class="btn btn-primary" href="/markets/">Browse Markets</a></p></section>`;
      return () => scope.dispose();
    }

    const ref = assetRefFromEntry(entry);
    const isCoin = !!ref.cg || (ref.kind === 'crypto' && !!ref.yahoo && !!coinForPair(ref.yahoo));
    const specs = isCoin ? COIN_RANGES : YAHOO_RANGES;
    let rangeId: RangeId = isCoin ? '7D' : '1Y';
    let mode: 'line' | 'candle' = pref('chart.mode', 'line') === 'candle' ? 'candle' : 'line';
    let showVol = pref('chart.vol', true);
    let showAvg = pref('chart.avg', false);
    let cmpSym = '';
    let meta: ChartMeta | null = null;
    let chartSource = '';
    let token = 0;

    const marketTab = ref.kind === 'crypto' ? 'crypto' : ref.kind === 'etf' ? 'etfs' : 'stocks';
    const peers = peerEntriesFor(entry);
    const curatedComps = comparisonsForAsset(entry.query, 4);
    const pr = profileFor(ref);

    el.innerHTML = `
      <nav class="crumbs" aria-label="Breadcrumb">
        <a href="/">Overview</a><span>/</span>
        <a href="/markets/?tab=${marketTab}">Markets</a><span>/</span>
        <span>${esc(entry.group)}</span><span>/</span>
        <span aria-current="page">${esc(entry.sym)}</span>
      </nav>
      <div class="asset-head card" data-head></div>
      <div class="asset-layout">
        <div class="asset-main">
          <div class="card asset-chart-card">
            <div class="sheet-chart-bar">
              <div class="seg" role="group" aria-label="Chart range" data-ranges></div>
              <div class="chart-tools" data-tools></div>
            </div>
            <div class="asset-chart" data-chart></div>
            <p class="chart-hint faint">Press and drag across the chart to measure any move between two dates.</p>
          </div>
          <div class="card asset-stats-card">
            <div class="card-head"><h2 class="card-title">Key statistics</h2><span class="card-sub" data-source></span></div>
            <div class="card-body"><dl class="sheet-stats" data-stats></dl></div>
          </div>
          <div data-position></div>
          ${
            pr
              ? `<section class="card asset-about">
                  <div class="card-head"><h2 class="card-title">About ${esc(entry.name)}</h2></div>
                  <div class="card-body">
                    <p>${esc(pr.purpose)}</p>
                    <dl class="about-facts">
                      ${pr.founded ? `<div><dt>Started</dt><dd>${esc(pr.founded)}</dd></div>` : ''}
                      ${
                        pr.founders?.length
                          ? `<div><dt>${pr.founders.length > 1 ? 'Founders' : 'Founded by'}</dt><dd>${pr.founders
                              .map((f) => (f.x ? `<a href="https://x.com/${encodeURIComponent(f.x.replace(/^@/, ''))}" target="_blank" rel="noopener noreferrer">${esc(f.name)}</a>` : esc(f.name)))
                              .join(', ')}</dd></div>`
                          : pr.founder
                            ? `<div><dt>Founded by</dt><dd>${esc(pr.founder)}</dd></div>`
                            : ''
                      }
                      <div><dt>Category</dt><dd>${esc(KIND_LABEL[ref.kind])} · ${esc(entry.group)}</dd></div>
                    </dl>
                  </div>
                </section>`
              : ''
          }
          <section class="card asset-peers">
            <div class="card-head"><h2 class="card-title">Compare ${esc(entry.sym)} side by side</h2></div>
            <div class="card-body">
              <div class="asset-peer-links">
                ${curatedComps.map((c) => `<a class="btn btn-outline btn-sm" href="/compare/${esc(c.slug)}/">${esc(c.shortTitle)} →</a>`).join('')}
                ${peers
                  .filter((p) => !curatedComps.some((c) => c.syms.includes(p.query)))
                  .map(
                    (p) =>
                      `<a class="btn btn-outline btn-sm" href="/compare/?s=${encodeURIComponent(entry.query)},${encodeURIComponent(p.query)}&r=1Y">${esc(entry.sym)} vs ${esc(p.sym)} →</a>`,
                  )
                  .join('')}
              </div>
              <div class="asset-peer-pages">
                <span class="muted">Explore peers:</span>
                ${peers.map((p) => `<a class="chip-toggle" href="/asset/${esc(p.slug)}/">${esc(p.sym)} · ${esc(p.name)}</a>`).join('')}
              </div>
            </div>
          </section>
        </div>
        <aside class="asset-side">
          <div class="card asset-news-card" data-news></div>
          <div class="card asset-cta-card">
            <h3>What if you invested in ${esc(entry.sym)}?</h3>
            <p class="muted">Test a lump-sum or monthly dollar-cost averaging strategy using real historical prices.</p>
            <a class="btn btn-primary btn-sm" href="/tools/?s=${encodeURIComponent(entry.query)}">${icon.chart(14)} Run backtest</a>
          </div>
          <div class="card asset-ext-card">
            <div class="sheet-links"><span class="muted">External links</span>${externalLinks(ref)
              .map((l) => `<a class="btn btn-ghost btn-sm" href="${esc(l.href)}" target="_blank" rel="noopener noreferrer">${esc(l.label)} ${icon.external(13)}</a>`)
              .join('')}</div>
          </div>
          ${adSlot('asset-sidebar')}
        </aside>
      </div>
      ${adSlot('asset-foot')}
    `;

    const $ = (sel: string) => el.querySelector<HTMLElement>(sel)!;
    const chart: Chart = createChart($('[data-chart]'));
    scope.add(() => chart.destroy());

    const specFor = () => specs.find((s) => s.id === rangeId) ?? specs[0]!;
    const benchmarksFor = () => {
      const coin = coinOf(ref);
      const own = (ref.yahoo ?? (coin ? `${coin.symbol}-USD` : '')).toUpperCase();
      return BENCHMARKS.filter(([sym]) => sym !== own);
    };

    function paintHeadAndStats(): void {
      const p = lookup(ref);
      const watched = isWatched(ref.key);
      const d = dir(p.change);
      const abs = p.price != null && p.prevClose != null ? p.price - p.prevClose : null;
      const exchange = meta?.exchange && !p.coin ? ` · ${esc(meta.exchange)}` : '';
      render(
        $('[data-head]'),
        html`<div class="asset-head-top">
            <div class="sheet-id">
              ${raw(avatar(ref, p.image, 50))}
              <div class="sheet-names">
                <h1>${entry!.name} <span class="asset-h1-sym">${entry!.sym}</span></h1>
                <p><span class="tag">${KIND_LABEL[ref.kind]}</span><span class="tag">${entry!.group}</span><span class="muted">${raw(exchange ? exchange.slice(3) : '')}</span></p>
              </div>
            </div>
            <div class="asset-head-actions">
              <button type="button" class="btn btn-outline btn-sm${watched ? ' is-on' : ''}" data-act="watch" aria-pressed="${watched}">${raw(watched ? icon.starFill(15) : icon.star(15))} ${watched ? 'Watching' : 'Watch'}</button>
              <button type="button" class="btn btn-outline btn-sm" data-act="hold">${raw(icon.plus(15))} Portfolio</button>
              <a class="btn btn-outline btn-sm" href="/compare/?s=${encodeURIComponent(assetQuery(ref))},%5EGSPC">${raw(icon.chart(15))} Compare</a>
              <button type="button" class="icon-btn" data-act="share" title="Copy page link" aria-label="Copy page link">${raw(icon.link(16))}</button>
            </div>
          </div>
          <div class="sheet-price">
            <div class="sheet-price-main">
              <strong class="num" data-flash="${ref.key}">${priceText(ref, p.price)}<small>${unitSuffix(ref)}</small></strong>
              <span class="pill ${d} num">${pct(p.change)}</span>
              ${raw(abs != null && !ref.cg && ref.kind !== 'index' ? `<span class="num ${d}">${signedMoney(abs, Math.abs(abs) < 1 ? 4 : 2)}</span>` : '')}
              <span class="muted">${p.coin ? '24h' : 'today'}</span>
            </div>
            <div class="sheet-chips">${raw(changeChips(p))}</div>
          </div>`,
      );

      const rows: string[] = [];
      const u = (v: number | null | undefined) => (v == null ? '—' : priceText(ref, v));
      if (p.coin) {
        const c = p.coin;
        rows.push(stat('Market cap', compact(c.marketCap), c.rank ? ` <span class="muted">#${c.rank}</span>` : ''));
        rows.push(stat('24h volume', compact(c.volume)));
        if (c.low24 != null && c.high24 != null) rows.push(stat('24h range', `${fmtPrice(c.low24)} – ${fmtPrice(c.high24)}`, rangeBar(c.low24, c.high24, c.price)));
        if (c.ath != null) rows.push(stat('All-time high', fmtPrice(c.ath), c.athChange != null ? ` <span class="${dir(c.athChange)}">${pct(c.athChange, 1)}</span>` : ''));
        if (c.supply != null) rows.push(stat('Circulating supply', `${quantity(Math.round(c.supply))} ${esc(c.symbol)}`));
      } else {
        if (p.marketCap != null) rows.push(stat(ref.kind === 'etf' ? 'Assets under management' : 'Market cap', compact(p.marketCap)));
        rows.push(stat('Previous close', u(p.prevClose ?? meta?.prevClose)));
        if (meta?.dayLow != null && meta.dayHigh != null) rows.push(stat('Day range', `${u(meta.dayLow)} – ${u(meta.dayHigh)}`, rangeBar(meta.dayLow, meta.dayHigh, p.price)));
        const lo = p.equity?.low52 ?? meta?.low52 ?? null;
        const hi = p.equity?.high52 ?? meta?.high52 ?? null;
        if (lo != null && hi != null) rows.push(stat('52-week range', `${u(lo)} – ${u(hi)}`, rangeBar(lo, hi, p.price)));
        if (meta?.volume != null && meta.volume > 0 && ref.kind !== 'index' && ref.kind !== 'fx') rows.push(stat('Volume today', quantity(meta.volume)));
        rows.push(stat(ref.kind === 'etf' ? 'Fund group' : 'Sector / Group', esc(entry!.group)));
      }
      render($('[data-stats]'), rows.join(''));
      render($('[data-source]'), html`Price: ${p.source}${chartSource && chartSource !== p.source ? ` · Chart: ${chartSource}` : ''}`);

      const h = data.get().holdings.find((x) => x.ref.key === ref.key);
      if (h) {
        const val = p.price != null ? h.qty * p.price : null;
        const gain = p.price != null && h.cost != null ? (p.price - h.cost) * h.qty : null;
        const gainPct = p.price != null && h.cost ? (p.price / h.cost - 1) * 100 : null;
        render(
          $('[data-position]'),
          html`<div class="position">
            <div><span class="muted">You hold</span><strong class="num">${quantity(h.qty)} ${ref.sym}</strong></div>
            <div><span class="muted">Worth</span><strong class="num">${money(val)}</strong></div>
            ${raw(gain != null ? `<div><span class="muted">Gain</span><strong class="num ${dir(gain)}">${signedMoney(gain)} <small>${pct(gainPct)}</small></strong></div>` : '')}
            <button type="button" class="btn btn-ghost btn-sm" data-act="hold">${raw(icon.edit(14))} Edit</button>
          </div>`,
        );
      } else {
        render($('[data-position]'), '');
      }

      render($('[data-news]'), `<div class="card-body">${relatedNewsHtml(ref, 6)}</div>`);
    }

    function paintControls(): void {
      const spec = specFor();
      render(
        $('[data-ranges]'),
        specs.map((s) => `<button type="button" class="seg-btn${s.id === rangeId ? ' is-on' : ''}" data-range="${s.id}" aria-pressed="${s.id === rangeId}">${s.id}</button>`).join(''),
      );
      const btn = (tool: string, onState: boolean, label: string, title: string, disabled = false) =>
        `<button type="button" class="chip-btn${onState ? ' is-on' : ''}" data-tool="${tool}" aria-pressed="${onState}" title="${esc(title)}"${disabled ? ' disabled' : ''}>${label}</button>`;
      const options = benchmarksFor()
        .map(([sym, label]) => `<option value="${esc(sym)}"${sym === cmpSym ? ' selected' : ''}>${esc(label)}</option>`)
        .join('');
      render(
        $('[data-tools]'),
        `<div class="seg" role="group" aria-label="Chart type">
          <button type="button" class="seg-btn${mode === 'line' ? ' is-on' : ''}" data-tool="mode" data-value="line" aria-pressed="${mode === 'line'}">${icon.chart(14)}<span>Line</span></button>
          <button type="button" class="seg-btn${mode === 'candle' ? ' is-on' : ''}" data-tool="mode" data-value="candle" aria-pressed="${mode === 'candle'}"${cmpSym ? ' disabled' : ''}><span>Candles</span></button>
        </div>
        ${btn('vol', showVol && !cmpSym, 'Volume', 'Show volume', !!cmpSym)}
        ${btn('avg', showAvg && daily(spec), `${AVERAGES.join('/')} ${spec.bar === 'week' ? 'wk' : 'd'} avg`, '50 and 200 moving averages', !daily(spec) || !!cmpSym)}
        <label class="chip-select${cmpSym ? ' is-on' : ''}"><span>vs</span><select data-tool="cmp" aria-label="Benchmark overlay"><option value="">Benchmark…</option>${options}</select></label>`,
      );
    }

    async function loadChart(): Promise<void> {
      const t = (token += 1);
      const spec = specFor();
      paintControls();
      $('[data-chart]').classList.add('is-loading');

      const loadPrimary = async (): Promise<{ points: ChartPoint[]; history?: ChartPoint[]; meta: ChartMeta | null; source: string } | null> => {
        const coin = coinOf(ref);
        if (coin || ref.cg) {
          const days = spec.days ?? 7;
          const pair = await verifiedPair(ref).catch(() => null);
          if (pair && (mode === 'candle' || showVol || (showAvg && daily(spec)))) {
            const y = await yahooBars(pair, spec.lookback ?? spec.range, spec.interval).catch(() => null);
            if (y) {
              if (spec.lookback && spec.start) {
                const from = rangeStart(spec.start);
                const shown = y.bars.filter((b) => b.t >= from);
                return { points: shown.length >= 2 ? shown : y.bars, history: y.bars, meta: y.meta, source: 'Yahoo Finance' };
              }
              return { points: y.bars, meta: y.meta, source: 'Yahoo Finance' };
            }
          }
          if (mode === 'candle' && ref.cg) {
            const c = await coinGeckoCandles(ref.cg, days).catch(() => null);
            if (c) return { points: c, meta: null, source: 'CoinGecko' };
          }
          if (ref.cg) {
            const pts = await coinGeckoBars(ref.cg, days).catch(() => null);
            if (pts) return { points: pts, meta: null, source: 'CoinGecko' };
          }
          if (pair) {
            const y = await yahooBars(pair, spec.range, spec.interval).catch(() => null);
            if (y) return { points: y.bars, meta: y.meta, source: 'Yahoo Finance' };
          }
          return null;
        }
        if (!ref.yahoo) return null;
        const y = await yahooBars(ref.yahoo, spec.lookback ?? spec.range, spec.interval).catch(() => null);
        if (!y) return null;
        if (spec.lookback && spec.start) {
          const from = rangeStart(spec.start);
          const shown = y.bars.filter((b) => b.t >= from);
          return { points: shown.length >= 2 ? shown : y.bars, history: y.bars, meta: y.meta, source: 'Yahoo Finance' };
        }
        return { points: y.bars, meta: y.meta, source: 'Yahoo Finance' };
      };

      const [res, cmp] = await Promise.all([
        loadPrimary(),
        cmpSym ? yahooBars(cmpSym, spec.range, spec.interval).catch(() => null) : Promise.resolve(null),
      ]);
      if (t !== token) return;
      $('[data-chart]').classList.remove('is-loading');
      if (!res || res.points.length < 2) {
        chartSource = '';
        chart.clear('Chart data is temporarily unavailable. Try another timeframe.');
      } else {
        if (res.meta) meta = res.meta;
        chartSource = res.source;
        const p = lookup(ref);
        const points = res.points.map((x) => ({ ...x }));
        const last = points[points.length - 1];
        if (p.price != null && last && Math.abs(p.price / last.v - 1) < 0.15) last.v = p.price;
        const compare: ChartLine[] = [];
        if (cmpSym && cmp && cmp.bars.length > 1) {
          const label = BENCHMARKS.find(([s]) => s === cmpSym)?.[1] ?? cmpSym;
          compare.push({ label, colour: COMPARE_COLOUR, points: cmp.bars });
        }
        chart.set(points, {
          baseline: rangeId === '1D' && !p.coin ? (p.prevClose ?? res.meta?.prevClose ?? null) : null,
          formatValue: (v) => priceText(ref, v),
          formatTime: tipTime,
          formatAxisTime: axisTime,
          mode,
          volume: showVol,
          averages: showAvg && daily(spec) ? AVERAGES : [],
          barName: spec.bar,
          history: res.history,
          compare,
          label: ref.sym,
        });
      }
      paintHeadAndStats();
    }

    if (ref.yahoo && !ref.cg) wantQuotes('asset-page', [ref.yahoo]);
    warmRelatedNews(ref);
    const repaint = frame(paintHeadAndStats);
    scope.add(
      crypto.subscribe(repaint),
      equities.subscribe(repaint),
      quotes.subscribe(repaint),
      data.subscribe(repaint),
      boards.subscribe(repaint),
      news.subscribe(repaint),
      () => wantQuotes('asset-page', []),
      on(el, 'click', '[data-range]', (_e, b) => {
        rangeId = b.dataset.range as RangeId;
        void loadChart();
      }),
      on(el, 'click', 'button[data-tool]', (_e, b) => {
        if (b.hasAttribute('disabled')) return;
        const which = b.dataset.tool;
        if (which === 'mode') {
          mode = b.dataset.value === 'candle' ? 'candle' : 'line';
          setPref('chart.mode', mode);
          if (mode === 'candle') cmpSym = '';
        } else if (which === 'vol') {
          showVol = !showVol;
          setPref('chart.vol', showVol);
        } else if (which === 'avg') {
          showAvg = !showAvg;
          setPref('chart.avg', showAvg);
          if (showAvg) cmpSym = '';
        }
        void loadChart();
      }),
      on(el, 'change', 'select[data-tool="cmp"]', (_e, sel) => {
        cmpSym = (sel as HTMLSelectElement).value;
        if (cmpSym) mode = 'line';
        void loadChart();
      }),
      on(el, 'click', '[data-act]', (_e, b) => {
        const act = b.dataset.act;
        if (act === 'watch') {
          const res = toggleWatch(ref);
          toast(res === 'full' ? 'Your watchlist is full.' : res ? `${ref.sym} added to watchlist.` : `${ref.sym} removed from watchlist.`, res === 'full' ? 'bad' : 'info');
        } else if (act === 'hold') {
          openHoldingForm(ref);
        } else if (act === 'share') {
          navigator.clipboard?.writeText(location.href).then(
            () => toast('Page link copied.', 'good'),
            () => toast(location.href),
          );
        }
      }),
    );

    paintHeadAndStats();
    void loadChart();
    pushAds(el);
    return () => scope.dispose();
  },
};
