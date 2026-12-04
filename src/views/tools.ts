/**
 * Tools & Calculators (/tools/):
 *  1) "What If I Invested..." Lump Sum & DCA Historical Backtester (real market data)
 *  2) Compound Growth & Real Purchasing Power (Inflation-Adjusted) Calculator
 *  3) ETF Expense Ratio & Fee Drag Calculator
 */
import { avatar, lookup, priceText, refFromYahoo, stockLogo, type AssetRef } from '../data/assets';
import { dailyHistory, type DailyRange } from '../data/history';
import { trackEvent } from '../lib/analytics';
import { compoundSchedule, feeDragComparison, simulateBacktest } from '../lib/calculators';
import { esc, on, render } from '../lib/dom';
import { dir, money, pct, quantity, signedMoney } from '../lib/format';
import { icon } from '../lib/icons';
import { Scope } from '../lib/store';
import { setQuery, type View } from '../router';
import { adSlot, pushAds } from '../ui/ads';
import { createChart, type Chart } from '../ui/chart';
import { assetQuery, refFromQuery } from '../ui/drawer';
import { openSearch } from '../ui/search';
import { toast } from '../ui/toast';

type ToolTab = 'dca' | 'compound' | 'fees';

const QUICK_ASSETS: { label: string; q: string }[] = [
  { label: 'S&P 500', q: '^GSPC' },
  { label: 'Bitcoin', q: 'c:bitcoin' },
  { label: 'NVIDIA', q: 'NVDA' },
  { label: 'QQQ', q: 'QQQ' },
  { label: 'Gold', q: 'GC=F' },
  { label: 'Apple', q: 'AAPL' },
  { label: 'Ethereum', q: 'c:ethereum' },
];

const DCA_RANGES: DailyRange[] = ['6M', 'YTD', '1Y', '5Y'];
const BENCHMARKS: { label: string; q: string }[] = [
  { label: 'None', q: '' },
  { label: 'S&P 500', q: '^GSPC' },
  { label: 'Gold', q: 'GC=F' },
  { label: 'Bitcoin', q: 'c:bitcoin' },
];

const KNOWN: Record<string, [string, string]> = {
  '^GSPC': ['S&P 500', 'S&P 500 index'],
  '^IXIC': ['Nasdaq', 'Nasdaq Composite'],
  'GC=F': ['Gold', 'Gold futures'],
  'SI=F': ['Silver', 'Silver futures'],
  'CL=F': ['WTI Oil', 'Crude oil futures'],
};

function resolveRef(q: string): AssetRef {
  const k = KNOWN[q.toUpperCase()];
  if (k) return refFromYahoo(q.toUpperCase(), k[0], k[1]);
  return refFromQuery(q) ?? refFromYahoo(q);
}

const dayFmt = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

function compoundSvg(rows: ReturnType<typeof compoundSchedule>): string {
  if (!rows.length) return '';
  const w = 680;
  const h = 230;
  const pad = { l: 12, r: 64, t: 14, b: 26 };
  const maxVal = Math.max(1, rows[rows.length - 1]!.nominal);
  const bw = (w - pad.l - pad.r) / rows.length;
  const y = (v: number) => h - pad.b - (v / maxVal) * (h - pad.t - pad.b);

  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => {
    const val = maxVal * f;
    const py = y(val);
    const lbl = val >= 1e6 ? `$${(val / 1e6).toFixed(1)}M` : val >= 1e3 ? `$${Math.round(val / 1e3)}k` : `$${Math.round(val)}`;
    return `<line x1="${pad.l}" x2="${w - pad.r}" y1="${py}" y2="${py}" stroke="var(--line)" stroke-dasharray="${f === 0 ? '' : '3 3'}"/><text x="${w - pad.r + 6}" y="${py}" dy="0.32em" fill="var(--text-3)" font-size="11">${lbl}</text>`;
  });

  const bars = rows
    .map((r, i) => {
      const x = pad.l + i * bw + Math.max(1, bw * 0.12);
      const barW = Math.max(3, bw * 0.76);
      const yNom = y(r.nominal);
      const yCon = y(r.contributed);
      const y0 = y(0);
      return `<g>
        <rect x="${x.toFixed(1)}" y="${yNom.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(0, y0 - yNom).toFixed(1)}" rx="2" fill="var(--brand)" opacity="0.82"/>
        <rect x="${x.toFixed(1)}" y="${yCon.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(0, y0 - yCon).toFixed(1)}" rx="2" fill="#8b7cf6" opacity="0.9"/>
        <title>Year ${r.year}: Nominal ${money(r.nominal, 0)} · Today's dollars ${money(r.real, 0)} · Contributed ${money(r.contributed, 0)}</title>
      </g>`;
    })
    .join('');

  const realPts = rows
    .map((r, i) => `${(pad.l + (i + 0.5) * bw).toFixed(1)},${y(r.real).toFixed(1)}`)
    .join(' ');

  const step = Math.max(1, Math.ceil(rows.length / 8));
  const xLabels = rows
    .filter((_, i) => i === 0 || i === rows.length - 1 || (i + 1) % step === 0)
    .map((r) => `<text x="${(pad.l + (r.year - 0.5) * bw).toFixed(1)}" y="${h - 6}" text-anchor="middle" fill="var(--text-3)" font-size="11">Yr ${r.year}</text>`)
    .join('');

  return `<svg class="calc-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Compound growth chart">
    ${ticks.join('')}
    ${bars}
    <polyline fill="none" stroke="var(--warn)" stroke-width="2.2" stroke-linejoin="round" points="${realPts}" />
    ${xLabels}
  </svg>
  <div class="calc-legend">
    <span><i style="background:#8b7cf6"></i>Total contributed</span>
    <span><i style="background:var(--brand)"></i>Nominal value</span>
    <span><i style="background:var(--warn)"></i>Inflation-adjusted (today’s dollars)</span>
  </div>`;
}

export const toolsView: View = {
  mount(el) {
    const scope = new Scope();
    const url = new URL(location.href);
    let tab: ToolTab = (url.searchParams.get('tool') as ToolTab) || 'dca';
    if (!['dca', 'compound', 'fees'].includes(tab)) tab = 'dca';

    // Tool 1: DCA Backtester state
    let dcaQuery = url.searchParams.get('s') || '^GSPC';
    let dcaRange: DailyRange = (DCA_RANGES as string[]).includes(url.searchParams.get('r') ?? '')
      ? (url.searchParams.get('r') as DailyRange)
      : '5Y';
    let dcaInitial = Math.max(0, Number(url.searchParams.get('init') ?? 1000) || 1000);
    let dcaMonthly = Math.max(0, Number(url.searchParams.get('mo') ?? 250));
    let dcaBench = url.searchParams.get('b') ?? '';
    let dcaToken = 0;

    // Tool 2: Compound state
    let cmpInit = 10_000;
    let cmpMonthly = 500;
    let cmpRate = 8;
    let cmpInf = 2.8;
    let cmpYears = 20;

    // Tool 3: ETF Fee drag state
    let feeInit = 25_000;
    let feeMonthly = 500;
    let feeGross = 8;
    let feeLow = 0.03;
    let feeHigh = 0.75;
    let feeYears = 25;

    el.innerHTML = `
      <div class="page-head">
        <div>
          <h1>Calculators &amp; Backtester</h1>
          <p>Zero-fluff financial tools backed by live historical prices: test lump-sum or monthly investing, check inflation-adjusted compounding, and measure ETF fee drag.</p>
        </div>
        <div class="page-tools">
          <div class="seg" role="tablist" aria-label="Calculator" data-tool-tabs></div>
        </div>
      </div>

      <section class="tool-pane" data-pane="dca">
        <div class="card tool-controls">
          <div class="tool-asset-row">
            <div class="tool-asset-picked" data-dca-asset></div>
            <button type="button" class="btn btn-outline btn-sm" data-dca="pick">${icon.search(14)} Change asset</button>
            <button type="button" class="btn btn-ghost btn-sm" data-dca="share">${icon.link(14)} Copy link</button>
          </div>
          <div class="tool-quick">
            <span class="faint">Popular:</span>
            <div class="seg seg-scroll" data-dca-quick></div>
          </div>
          <div class="tool-inputs">
            <label class="field"><span class="field-label">Starting amount ($)</span><input class="input num" type="number" min="0" step="100" value="${dcaInitial}" data-dca-in="init" /></label>
            <label class="field"><span class="field-label">Monthly contribution ($)</span><input class="input num" type="number" min="0" step="50" value="${dcaMonthly}" data-dca-in="mo" /></label>
            <label class="field"><span class="field-label">Compare benchmark</span>
              <select class="input" data-dca-in="bench">${BENCHMARKS.map((b) => `<option value="${esc(b.q)}"${b.q === dcaBench ? ' selected' : ''}>${esc(b.label)}</option>`).join('')}</select>
            </label>
            <div class="field"><span class="field-label">Timeframe</span><div class="seg" role="group" aria-label="Backtest timeframe" data-dca-ranges></div></div>
          </div>
        </div>
        <div class="pf-stats tool-stats" data-dca-stats></div>
        <div class="card cmp-main">
          <div class="card-head">
            <h2 class="card-title">Portfolio growth <span class="card-sub" data-dca-sub></span></h2>
          </div>
          <div class="cmp-chart" data-dca-chart></div>
          <p class="chart-hint faint">Uses real historical closing prices. Dividends, taxes and trading fees are not included. Past performance does not guarantee future results.</p>
        </div>
      </section>

      <section class="tool-pane" data-pane="compound" hidden>
        <div class="card tool-controls">
          <div class="tool-inputs tool-inputs-5">
            <label class="field"><span class="field-label">Starting balance ($)</span><input class="input num" type="number" min="0" step="500" value="${cmpInit}" data-cmp-in="init" /></label>
            <label class="field"><span class="field-label">Monthly contribution ($)</span><input class="input num" type="number" min="0" step="50" value="${cmpMonthly}" data-cmp-in="mo" /></label>
            <label class="field"><span class="field-label">Expected return (% / yr)</span><input class="input num" type="number" min="-10" max="40" step="0.5" value="${cmpRate}" data-cmp-in="rate" /></label>
            <label class="field"><span class="field-label">Inflation (% / yr)</span><input class="input num" type="number" min="0" max="20" step="0.1" value="${cmpInf}" data-cmp-in="inf" /></label>
            <label class="field"><span class="field-label">Years</span><input class="input num" type="number" min="1" max="50" step="1" value="${cmpYears}" data-cmp-in="years" /></label>
          </div>
        </div>
        <div class="pf-stats tool-stats" data-cmp-stats></div>
        <div class="card">
          <div class="card-head"><h2 class="card-title">Nominal vs inflation-adjusted balance</h2></div>
          <div class="card-body" data-cmp-chart></div>
        </div>
      </section>

      <section class="tool-pane" data-pane="fees" hidden>
        <div class="card tool-controls">
          <div class="tool-inputs tool-inputs-6">
            <label class="field"><span class="field-label">Starting balance ($)</span><input class="input num" type="number" min="0" step="1000" value="${feeInit}" data-fee-in="init" /></label>
            <label class="field"><span class="field-label">Monthly contribution ($)</span><input class="input num" type="number" min="0" step="50" value="${feeMonthly}" data-fee-in="mo" /></label>
            <label class="field"><span class="field-label">Gross return (% / yr)</span><input class="input num" type="number" min="0" max="30" step="0.5" value="${feeGross}" data-fee-in="gross" /></label>
            <label class="field"><span class="field-label">Low-cost ETF fee (%)</span><input class="input num" type="number" min="0" max="5" step="0.01" value="${feeLow}" data-fee-in="low" /></label>
            <label class="field"><span class="field-label">Higher-fee fund (%)</span><input class="input num" type="number" min="0" max="5" step="0.05" value="${feeHigh}" data-fee-in="high" /></label>
            <label class="field"><span class="field-label">Years</span><input class="input num" type="number" min="1" max="50" step="1" value="${feeYears}" data-fee-in="years" /></label>
          </div>
        </div>
        <div class="pf-stats tool-stats" data-fee-stats></div>
        <div class="card">
          <div class="card-head"><h2 class="card-title">How expense ratios compound over time</h2></div>
          <div class="card-body" data-fee-bars></div>
        </div>
      </section>

      ${adSlot('tools-foot')}
    `;

    const $ = (sel: string) => el.querySelector<HTMLElement>(sel)!;
    const dcaChart: Chart = createChart($('[data-dca-chart]'));
    scope.add(() => dcaChart.destroy());

    const statCard = (label: string, main: string, sub = '', tone = '') =>
      `<div class="card stat-card"><span class="stat-label">${label}</span><strong class="num ${tone}">${main}</strong><span class="stat-sub num ${tone}">${sub}</span></div>`;

    function paintTabs(): void {
      const tabs: { id: ToolTab; label: string }[] = [
        { id: 'dca', label: 'What-If Backtester' },
        { id: 'compound', label: 'Compound & Inflation' },
        { id: 'fees', label: 'ETF Fee Drag' },
      ];
      render(
        $('[data-tool-tabs]'),
        tabs.map((t) => `<button type="button" class="seg-btn${t.id === tab ? ' is-on' : ''}" role="tab" aria-selected="${t.id === tab}" data-tab="${t.id}">${t.label}</button>`).join(''),
      );
      for (const p of el.querySelectorAll<HTMLElement>('[data-pane]')) {
        p.hidden = p.dataset.pane !== tab;
      }
    }

    function syncUrl(): void {
      if (tab === 'dca') {
        setQuery({ tool: 'dca', s: dcaQuery, r: dcaRange, init: String(dcaInitial), mo: String(dcaMonthly), b: dcaBench || null }, { replace: true });
      } else {
        setQuery({ tool: tab, s: null, r: null, init: null, mo: null, b: null }, { replace: true });
      }
    }

    function paintDcaChrome(): void {
      const ref = resolveRef(dcaQuery);
      const p = lookup(ref);
      const img = p.image ?? ((ref.kind === 'stock' || ref.kind === 'etf') && ref.yahoo ? stockLogo(ref.yahoo) : null);
      render(
        $('[data-dca-asset]'),
        `${avatar(ref, img, 30)}<div><strong>${esc(ref.name)}</strong> <span class="tag">${esc(ref.sym)}</span></div>`,
      );
      render(
        $('[data-dca-quick]'),
        QUICK_ASSETS.map((a) => `<button type="button" class="seg-btn${a.q.toLowerCase() === dcaQuery.toLowerCase() ? ' is-on' : ''}" data-quick="${esc(a.q)}">${esc(a.label)}</button>`).join(''),
      );
      render(
        $('[data-dca-ranges]'),
        DCA_RANGES.map((r) => `<button type="button" class="seg-btn${r === dcaRange ? ' is-on' : ''}" data-dca-range="${r}" aria-pressed="${r === dcaRange}">${r}</button>`).join(''),
      );
    }

    async function runDca(): Promise<void> {
      const t = (dcaToken += 1);
      paintDcaChrome();
      const ref = resolveRef(dcaQuery);
      const benchRef = dcaBench && dcaBench.toLowerCase() !== dcaQuery.toLowerCase() ? resolveRef(dcaBench) : null;
      $('[data-dca-chart]').classList.add('is-loading');

      const [hist, benchHist] = await Promise.all([
        dailyHistory(ref, dcaRange).catch(() => null),
        benchRef ? dailyHistory(benchRef, dcaRange).catch(() => null) : Promise.resolve(null),
      ]);
      if (t !== dcaToken) return;
      $('[data-dca-chart]').classList.remove('is-loading');

      const sim = hist ? simulateBacktest(hist.bars, { initial: dcaInitial, monthly: dcaMonthly }) : null;
      if (!sim) {
        dcaChart.clear('Enter a starting or monthly amount, or try another timeframe for this asset.');
        render($('[data-dca-stats]'), '');
        render($('[data-dca-sub]'), '');
        return;
      }

      const benchSim = benchHist ? simulateBacktest(benchHist.bars, { initial: dcaInitial, monthly: dcaMonthly }) : null;
      const compareLines = [
        { label: 'Contributed', colour: '#64748b', points: sim.points.map((p) => ({ t: p.t, v: p.contributed })) },
      ];
      if (benchRef && benchSim) {
        compareLines.push({ label: benchRef.sym, colour: '#a78bfa', points: benchSim.points.map((p) => ({ t: p.t, v: p.value })) });
      }

      dcaChart.set(
        sim.points.map((p) => ({ t: p.t, v: p.value })),
        {
          formatValue: (v) => money(v, 0),
          formatTime: (ms) => dayFmt.format(ms),
          label: ref.sym,
          colour: '#22c7e8',
          compare: benchRef && benchSim ? [{ label: benchRef.sym, colour: '#a78bfa', points: benchSim.points.map((p) => ({ t: p.t, v: p.value })) }] : [],
          baseline: dcaMonthly === 0 ? dcaInitial : null,
        },
      );

      render(
        $('[data-dca-sub]'),
        `${money(dcaInitial, 0)} start${dcaMonthly > 0 ? ` + ${money(dcaMonthly, 0)}/mo` : ''} over ${dcaRange} in ${esc(ref.sym)}`,
      );
      render(
        $('[data-dca-stats]'),
        statCard('Final value', money(sim.finalValue, 0), `${quantity(Number(sim.units.toFixed(4)))} ${esc(ref.sym)}`, dir(sim.profit)) +
          statCard('Total invested', money(sim.totalContributed, 0), `Avg buy ${priceText(ref, sim.avgBuyPrice)}`) +
          statCard('Total profit', signedMoney(sim.profit, 0), pct(sim.returnPct, 1), dir(sim.profit)) +
          statCard(
            'Annualized / Max drop',
            sim.cagrPct != null ? `${pct(sim.cagrPct, 1)} / yr` : '—',
            `Worst drop ${pct(sim.maxDrawdownPct, 1)}`,
            sim.cagrPct != null ? dir(sim.cagrPct) : '',
          ),
      );
      void compareLines;
    }

    function paintCompound(): void {
      const rows = compoundSchedule({
        initial: cmpInit,
        monthly: cmpMonthly,
        annualRatePct: cmpRate,
        inflationPct: cmpInf,
        years: cmpYears,
      });
      const last = rows[rows.length - 1]!;
      const realGain = last.real - last.contributed;
      render(
        $('[data-cmp-stats]'),
        statCard(`Value in ${cmpYears} yrs`, money(last.nominal, 0), `${pct(((last.nominal / Math.max(1, last.contributed)) - 1) * 100, 0)} total growth`, 'up') +
          statCard('In today’s dollars', money(last.real, 0), `After ${cmpInf.toFixed(1)}%/yr inflation`, dir(realGain)) +
          statCard('Total contributed', money(last.contributed, 0), `${money(cmpInit, 0)} + ${money(cmpMonthly, 0)}/mo`) +
          statCard('Compound growth', money(last.interest, 0), `${((last.interest / Math.max(1, last.nominal)) * 100).toFixed(0)}% of final balance`, 'up'),
      );
      render($('[data-cmp-chart]'), compoundSvg(rows));
    }

    function paintFees(): void {
      const res = feeDragComparison({
        initial: feeInit,
        monthly: feeMonthly,
        grossReturnPct: feeGross,
        lowFeePct: feeLow,
        highFeePct: feeHigh,
        years: feeYears,
      });
      const maxVal = Math.max(1, res.lowBalance, res.highBalance);
      render(
        $('[data-fee-stats]'),
        statCard(`Low-cost (${feeLow.toFixed(2)}%)`, money(res.lowBalance, 0), `Net ${(feeGross - feeLow).toFixed(2)}%/yr`, 'up') +
          statCard(`Higher-fee (${feeHigh.toFixed(2)}%)`, money(res.highBalance, 0), `Net ${(feeGross - feeHigh).toFixed(2)}%/yr`) +
          statCard('Lost to fee drag', money(res.lostDollars, 0), `${res.lostPctOfWealth.toFixed(1)}% of potential wealth`, 'down') +
          statCard('Total contributed', money(res.totalContributed, 0), `Over ${feeYears} years`),
      );
      render(
        $('[data-fee-bars]'),
        `<div class="fee-bars">
          <div class="fee-row">
            <div class="fee-label"><strong>Low-cost index (${feeLow.toFixed(2)}% ER)</strong><span class="num up">${money(res.lowBalance, 0)}</span></div>
            <div class="fee-track"><i class="up" style="width:${((res.lowBalance / maxVal) * 100).toFixed(1)}%"></i></div>
          </div>
          <div class="fee-row">
            <div class="fee-label"><strong>Higher-fee fund (${feeHigh.toFixed(2)}% ER)</strong><span class="num">${money(res.highBalance, 0)}</span></div>
            <div class="fee-track"><i class="mid" style="width:${((res.highBalance / maxVal) * 100).toFixed(1)}%"></i></div>
          </div>
          <p class="muted fee-note">A ${(feeHigh - feeLow).toFixed(2)}% annual fee difference costs you <strong class="down">${money(res.lostDollars, 0)}</strong> over ${feeYears} years—not just from the fees paid, but from the compounding those dollars would have earned.</p>
        </div>`,
      );
    }

    let calcTrackTimer: ReturnType<typeof setTimeout> | undefined;
    const trackCalc = (toolName: ToolTab, action: string, immediate = false) => {
      clearTimeout(calcTrackTimer);
      const fire = () => trackEvent('calculator_run', { tool: toolName, action });
      if (immediate) fire();
      else calcTrackTimer = setTimeout(fire, 800);
    };
    scope.add(() => clearTimeout(calcTrackTimer));

    scope.add(
      on(el, 'click', '[data-tab]', (_e, b) => {
        tab = b.dataset.tab as ToolTab;
        paintTabs();
        syncUrl();
        trackCalc(tab, 'tab', true);
        if (tab === 'dca') void runDca();
        else if (tab === 'compound') paintCompound();
        else paintFees();
      }),
      on(el, 'click', '[data-quick]', (_e, b) => {
        dcaQuery = b.dataset.quick!;
        syncUrl();
        trackCalc('dca', 'quick_asset', true);
        void runDca();
      }),
      on(el, 'click', '[data-dca-range]', (_e, b) => {
        dcaRange = b.dataset.dcaRange as DailyRange;
        syncUrl();
        trackCalc('dca', 'range', true);
        void runDca();
      }),
      on(el, 'click', '[data-dca="pick"]', () => {
        openSearch({
          title: 'Choose an asset to backtest',
          pick: (ref) => {
            dcaQuery = assetQuery(ref);
            syncUrl();
            trackCalc('dca', 'search_asset', true);
            void runDca();
          },
        });
      }),
      on(el, 'click', '[data-dca="share"]', () => {
        syncUrl();
        trackCalc('dca', 'share', true);
        navigator.clipboard?.writeText(location.href).then(
          () => toast('Backtest link copied.', 'good'),
          () => toast(location.href),
        );
      }),
      on(el, 'input', '[data-dca-in]', (_e, inp) => {
        const key = inp.dataset.dcaIn;
        const val = (inp as HTMLInputElement | HTMLSelectElement).value;
        if (key === 'init') dcaInitial = Math.max(0, Number(val) || 0);
        else if (key === 'mo') dcaMonthly = Math.max(0, Number(val) || 0);
        else if (key === 'bench') dcaBench = val;
        syncUrl();
        trackCalc('dca', 'input');
        void runDca();
      }),
      on(el, 'change', '[data-dca-in="bench"]', (_e, sel) => {
        dcaBench = (sel as HTMLSelectElement).value;
        syncUrl();
        trackCalc('dca', 'benchmark', true);
        void runDca();
      }),
      on(el, 'input', '[data-cmp-in]', (_e, inp) => {
        const key = inp.dataset.cmpIn;
        const v = Number((inp as HTMLInputElement).value);
        if (!Number.isFinite(v)) return;
        if (key === 'init') cmpInit = Math.max(0, v);
        else if (key === 'mo') cmpMonthly = Math.max(0, v);
        else if (key === 'rate') cmpRate = Math.max(-10, Math.min(40, v));
        else if (key === 'inf') cmpInf = Math.max(0, Math.min(20, v));
        else if (key === 'years') cmpYears = Math.max(1, Math.min(50, Math.round(v)));
        trackCalc('compound', 'input');
        paintCompound();
      }),
      on(el, 'input', '[data-fee-in]', (_e, inp) => {
        const key = inp.dataset.feeIn;
        const v = Number((inp as HTMLInputElement).value);
        if (!Number.isFinite(v)) return;
        if (key === 'init') feeInit = Math.max(0, v);
        else if (key === 'mo') feeMonthly = Math.max(0, v);
        else if (key === 'gross') feeGross = Math.max(0, Math.min(30, v));
        else if (key === 'low') feeLow = Math.max(0, Math.min(5, v));
        else if (key === 'high') feeHigh = Math.max(0, Math.min(5, v));
        else if (key === 'years') feeYears = Math.max(1, Math.min(50, Math.round(v)));
        trackCalc('fees', 'input');
        paintFees();
      }),
    );

    paintTabs();
    paintCompound();
    paintFees();
    if (tab === 'dca') void runDca();
    pushAds(el);
    return () => scope.dispose();
  },
};
