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
          <a class="chip-toggle" href="/heatmap/">Heat map</a>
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
