import './styles/index.css';
import { startAlertMonitor } from './data/alerts';
import { startMarketData } from './data/market';
import { bootstrap } from './data/user';
import { startVisitTracking } from './data/visit';
import { startRouter, viewForPath, type View, type ViewId } from './router';
import { reportAuthError } from './ui/auth';
import { openFromLocation } from './ui/drawer';
import { startLearnEnhancements } from './ui/learn';
import { startShell } from './ui/shell';
import { assetView } from './views/asset';
import { compareView } from './views/compare';
import { heatmapView } from './views/heatmap';
import { marketsView } from './views/markets';
import { newsView } from './views/news';
import { newsletterView } from './views/newsletter';
import { overviewView } from './views/overview';
import { portfolioView } from './views/portfolio';
import { toolsView } from './views/tools';
import { crypto, equities } from './data/market';

const views: Record<ViewId, () => View> = {
  overview: () => overviewView,
  markets: () => marketsView,
  heatmap: () => heatmapView,
  compare: () => compareView,
  tools: () => toolsView,
  portfolio: () => portfolioView,
  news: () => newsView,
  asset: () => assetView,
  newsletter: () => newsletterView,
};

function boot(): void {
  const host = document.getElementById('view');
  if (!host) return;
  startShell();
  startMarketData();
  startAlertMonitor();
  void bootstrap().then(startVisitTracking);

  // Text pages (About, Privacy, Investing Academy…) keep their server-written content; enhance Learn interactivity when present.
  if (viewForPath(location.pathname)) startRouter(host, views);
  else startLearnEnhancements();

  // ?q=SYMBOL opens that asset. Wait for the feeds so the symbol can be recognised.
  if (new URL(location.href).searchParams.get('q')) {
    let opened = false;
    const tryOpen = () => {
      if (opened) return;
      if (crypto.get().status === 'loading' || equities.get().status === 'loading') return;
      opened = true;
      openFromLocation();
    };
    crypto.subscribe(tryOpen);
    equities.subscribe(tryOpen);
    setTimeout(() => {
      if (!opened) {
        opened = true;
        openFromLocation();
      }
    }, 6000);
  }
  window.addEventListener('popstate', () => openFromLocation());
  reportAuthError();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
