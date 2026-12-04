/** The overview: the whole market on one page, with the visitor's own things up top. */
import { Scope } from '../lib/store';
import type { View } from '../router';
import { adSlot, pushAds } from '../ui/ads';
import { mountBestBuys } from './parts/bestbuys';
import { mountBrief } from './parts/brief';
import { mountGame } from './parts/game';
import { mountMovers } from './parts/movers';
import { mountPulse } from './parts/pulse';
import { mountTables } from './parts/tables';
import { mountTiles } from './parts/tiles';
import { mountTopNews } from './parts/topnews';

export const overviewView: View = {
  mount(el) {
    const scope = new Scope();
    el.innerHTML = `
      <header class="ov-masthead">
        <div class="ov-mast-title">
          <h1>Market Check</h1>
          <p>Live stocks, ETFs, crypto, commodities &amp; ranked news — free, fast, no account required.</p>
        </div>
        <nav class="ov-quick" aria-label="Quick navigation">
          <a class="chip-toggle" href="#ov-key">Key markets</a>
          <a class="chip-toggle" href="#ov-news">Top stories</a>
          <a class="chip-toggle" href="#ov-tables">Market caps</a>
          <a class="chip-toggle" href="/compare/">Compare</a>
          <a class="chip-toggle" href="/tools/">Calculators</a>
          <a class="chip-toggle" href="/learn/">Academy</a>
        </nav>
      </header>

      <section class="ov-top">
        <div class="card brief" id="ov-brief"></div>
        <div class="card day" id="ov-day"></div>
      </section>

      <section id="ov-key" aria-label="Key markets">
        <div class="section-title"><h2>Key markets</h2><p>Crypto, metals, oil and the main US indexes</p></div>
        <div class="tiles tiles-hero" id="ov-hero"></div>
      </section>

      <section id="ov-news" aria-label="Top ranked stories"></section>

      <section class="card best" id="ov-best" aria-label="Yesterday’s best buys"></section>

      <section class="pulse" id="ov-pulse" aria-label="Market pulse"></section>

      <section id="ov-tables" class="ov-tables">
        <div class="card" id="ov-crypto"></div>
        <div class="card" id="ov-equity"></div>
      </section>

      <section aria-label="Indexes and funds">
        <div class="section-title"><h2>Indexes and funds</h2><p>Benchmarks, bonds, real estate, chips and metals</p></div>
        <div class="tiles tiles-index" id="ov-index"></div>
      </section>

      <section class="card call" id="ov-call" aria-label="Daily call"></section>

      <section class="ov-movers">
        <div class="card panel" id="ov-left"></div>
        <div class="card panel" id="ov-right"></div>
        <div class="card bubble-card" id="ov-bubbles"></div>
      </section>

      <section class="ov-academy card" aria-labelledby="ov-acad-h">
        <div class="ov-acad-head">
          <div>
            <span class="lrn-eyebrow">Free Beginner-to-Pro Curriculum · 8 Courses · 40 Lessons</span>
            <h2 id="ov-acad-h">Market Check Investing Academy</h2>
            <p>Master stocks, ETFs, Treasury yields, Layer 1/Layer 2 crypto, technical analysis, options, futures &amp; perps, and DIY diversification—backed by 37 primary SEC, Fed, OCC &amp; university sources.</p>
          </div>
          <a class="btn btn-primary" href="/learn/">Explore all 8 courses →</a>
        </div>
        <div class="ov-acad-grid">
          <a class="ov-acad-card" href="/learn/foundations/" style="--course-color:#2fd480">
            <span class="lrn-stage-tag">Stage 1 · Beginner</span>
            <strong>Investing Foundations &amp; Money Safety</strong>
            <span>Emergency reserves, compounding, fees, order types &amp; avoiding costly mistakes.</span>
          </a>
          <a class="ov-acad-card" href="/learn/crypto-fundamentals/" style="--course-color:#f5b942">
            <span class="lrn-stage-tag">Stage 4 · Intermediate</span>
            <strong>Crypto Deep Dive: L1 vs. L2 &amp; Stablecoins</strong>
            <span>Bitcoin, Ethereum rollups, FDV tokenomics, Spot ETFs &amp; hardware-wallet security.</span>
          </a>
          <a class="ov-acad-card" href="/learn/portfolio-mastery/" style="--course-color:#2ec4b6">
            <span class="lrn-stage-tag">Stage 8 · Pro</span>
            <strong>Be Your Own Financial Advisor</strong>
            <span>True correlation, 3-Fund &amp; Core-Satellite blueprints, rebalancing, taxes &amp; IPS.</span>
          </a>
        </div>
      </section>

      <section class="nl-promo card" aria-labelledby="ov-nl-h">
        <div>
          <span class="lrn-eyebrow">Free Personalized Monday Briefing</span>
          <h2 id="ov-nl-h">Get Your Custom 10-Asset Weekly Market Digest</h2>
          <p>Pick up to 10 stocks, ETFs, crypto, or commodities for weekly prices &amp; matched news—plus day-by-day Best Trades from last week, top ranked financial stories, Fear &amp; Greed, and Fed dates.</p>
        </div>
        <div class="nl-promo-actions">
          <a class="btn btn-primary" href="/newsletter/">Build My Free Digest →</a>
        </div>
      </section>

      ${adSlot('overview-mid')}

      ${adSlot('overview-foot')}
    `;
    const $ = (id: string) => el.querySelector<HTMLElement>(`#${id}`)!;
    mountBrief($('ov-brief'), $('ov-day'), scope);
    mountTiles($('ov-hero'), $('ov-index'), scope);
    mountTopNews($('ov-news'), scope);
    mountBestBuys($('ov-best'), scope);
    mountPulse($('ov-pulse'), scope);
    mountTables($('ov-crypto'), $('ov-equity'), scope);
    mountGame($('ov-call'), scope);
    mountMovers($('ov-left'), $('ov-right'), $('ov-bubbles'), scope);
    pushAds(el);
    return () => scope.dispose();
  },
};
