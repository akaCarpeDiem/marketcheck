/**
 * The list of pages and the HTML document around each one. Bundled and run by
 * scripts/build.mjs at build time; nothing here runs in the browser.
 */
import { footerHtml, tabbarHtml, topbarHtml, type NavId } from './shell';
import { ASSET_CATALOG, COMPARE_CATALOG, comparisonsForAsset, peerEntriesFor } from './catalog';
import { buildLearnPages } from './learnPages';
import { profileFor } from '../data/profiles';
import { TOPICS } from '../../functions/_shared/newsTopics';

const SITE = 'https://marketcheck.money';
const GA_ID = 'G-EN7YS4P0XE';

/**
 * AdSense review hygiene toggle:
 * Keep all 205+ /asset/<slug>/ pages live (200 OK) for users, while keeping
 * sitemap.xml and AdSense scripts laser-focused on our 20 enriched flagship
 * assets + Investing Academy + Comparisons + Tools during AdSense review.
 * Flip to `true` after approval to re-index all long-tail asset pages.
 */
const INDEX_LONGTAIL_ASSETS = false;

const FLAGSHIP_ASSET_SLUGS = new Set([
  'btc',
  'eth',
  'sol',
  'sp500',
  'nasdaq',
  'gold',
  'oil',
  'spy',
  'qqq',
  'voo',
  'vti',
  'tlt',
  'gld',
  'nvda',
  'aapl',
  'msft',
  'amzn',
  'googl',
  'meta',
  'tsla',
]);

export type Page = {
  /** URL path, with trailing slash. */
  path: string;
  /** File written under dist/. */
  file: string;
  /** App view that takes over <main>, or "static" for text pages. */
  view: NavId | 'asset' | 'newsletter' | 'static' | 'notfound';
  title: string;
  description: string;
  /** Text shown inside <main> before the app starts (and to crawlers). */
  body: string;
  /** false keeps the page out of the sitemap and tells robots not to index it. */
  index?: boolean;
  /**
   * App pages only: a written guide shown below the live view ("how to read this page").
   * It sits outside <main>, so it stays when the app takes over, and is hidden
   * when the visitor moves to a different app page without a reload.
   */
  guide?: string;
  /** Optional extra JSON-LD script tags for rich results. */
  jsonLd?: string;
  /** Optional custom OG/Twitter image path (defaults to /og-share.png?v=6). */
  ogImage?: string;
  /**
   * false leaves the AdSense loader off this page. The headlines listing is
   * mostly third-party links, so it carries no ads. The 404 page skips the
   * loader too: no ad slots, and ad code on an error page is thin inventory.
   */
  ads?: boolean;
};

const jsonLdTag = (obj: unknown): string =>
  `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;

const breadcrumbLd = (items: [string, string][]): string =>
  jsonLdTag({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: `${SITE}${path}`,
    })),
  });

const faqLd = (qa: [string, string][]): string =>
  jsonLdTag({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: qa.map(([q, a]) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  });

const esc = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Intro block for an app page: real text for crawlers and for the moment before the app paints. */
function intro(h1: string, paragraphs: string[]): string {
  return `<section class="page-intro"><h1>${h1}</h1>${paragraphs.map((p) => `<p>${p}</p>`).join('')}</section>
<noscript><p class="page-intro">This page needs JavaScript to load live prices.</p></noscript>`;
}

/** Guide block under an app page: original text that explains the page, with links to the longer guides. */
function guide(h2: string, html: string): string {
  return `<h2>${h2}</h2>${html}`;
}

const APP_PAGES: Page[] = [
  {
    path: '/',
    file: 'index.html',
    view: 'overview',
    title: 'Market Check — Live crypto, stocks, commodities & headlines',
    description:
      'Market Check: free live crypto, stock, ETF, index and commodity prices with headlines that move them. Track a watchlist and portfolio. Not financial advice.',
    body: intro('Market Check', [
      'A free dashboard of live market prices and the headlines that move them: crypto, US stocks and ETFs, indexes, gold, silver and oil, on one page.',
      'See what is moving right now, follow your own watchlist and portfolio, and pick the tiles you care about. Data comes from public third-party sources and may be delayed. Not financial advice.',
    ]),
    guide: guide(
      'How to use this dashboard',
      `<p>The overview is built to answer one question quickly: <em>what is the market doing right now, and does any of it affect me?</em> Read it from top to bottom.</p>
      <ul>
        <li><strong>Top tiles</strong> show a handful of headline prices, such as bitcoin, the S&amp;P 500 and gold, with the change since the previous close (or over the last 24 hours for crypto). Signed-in visitors can choose which six appear.</li>
        <li><strong>Indexes</strong> below them give the broad picture for US stocks. When all of them move together, the move is about the market as a whole; when they split, it is usually about one sector. <a href="/learn/stocks-etfs-indexes/">How the indexes differ</a>.</li>
        <li><strong>Movers</strong> list the biggest gainers and losers over the window you choose. Coins that barely trade, stablecoins and wrapped tokens are filtered out, so a mover has real money behind it.</li>
        <li><strong>The pulse strip</strong> shows market breadth, the <a href="/learn/crypto-fear-and-greed/">Crypto Fear &amp; Greed Index</a> and the dates coming up: holidays, early closes and Federal Reserve decisions. <a href="/learn/market-hours/">Why those dates matter</a>.</li>
        <li><strong>The brief</strong> sums up the day in a few sentences, and tells you what has changed since your last visit.</li>
      </ul>
      <p>Click any price to open the asset, with its chart and its own changes over several windows. The percentage next to a price always has a window: a stock's 1D is measured from the previous official close, while a coin's 24h is a rolling window. <a href="/learn/price-changes/">How each change is measured</a>.</p>
      <p>Every figure comes from public third-party data and can be delayed; the time of the latest update is at the top of the page. Nothing here is a recommendation. New to any of this? Start with the <a href="/learn/">Learn guides</a> or the <a href="/faq/">FAQ</a>.</p>`,
    ),
  },
  {
    path: '/markets/',
    file: 'markets/index.html',
    view: 'markets',
    title: 'Markets: crypto, stocks and ETFs by market cap · Market Check',
    description:
      'Sortable tables of the 250 largest cryptocurrencies, 100+ large US stocks and 50 major ETFs with price, day, week, month and year changes and market cap.',
    body: intro('Markets', [
      'Sortable tables of the 250 largest cryptocurrencies, more than 100 large US-listed stocks and 50 major ETFs, with price, market cap and how far each has moved over a day, a week, a month and a year.',
    ]),
    guide: guide(
      'How to read the markets tables',
      `<p>The tables list three different universes, each sorted by size by default. Click any column heading to sort by it instead, and click a row to open the asset.</p>
      <ul>
        <li><strong>Crypto</strong>: the 250 largest cryptocurrencies by market cap, from CoinGecko. Changes are rolling windows (1h, 24h, 7d, 30d, 1y) because crypto trades around the clock.</li>
        <li><strong>Stocks</strong>: more than 100 large US-listed companies. Changes are measured from official closing prices: 1D from the previous session, 1W and 1M from the close 7 and 30 days earlier.</li>
        <li><strong>ETFs</strong>: 50 major exchange-traded funds, sized by assets under management rather than market cap.</li>
      </ul>
      <p><strong>Why market cap and not price?</strong> Price alone tells you very little about size: a coin at a fraction of a cent can be worth more in total than one priced in the thousands. Market cap multiplies price by the number of shares or coins, so it is the fair way to rank. <a href="/learn/market-cap/">Market cap, explained</a>.</p>
      <p><strong>Reading the columns together.</strong> Sorting by 1D shows today's story; sorting by 1Y shows the longer one. An asset at the top of one and the bottom of the other is a reminder that a single window is rarely the whole picture. Remember that a fall of 50% needs a rise of 100% to recover. <a href="/learn/price-changes/">How changes are measured</a>.</p>
      <p>Changes are price only and do not include dividends. Figures can be delayed or differ from your broker's; see <a href="/sources/">sources and methods</a>. Nothing here is a recommendation to buy or sell.</p>`,
    ),
  },
  {
    path: '/heatmap/',
    ads: false,
    file: 'heatmap/index.html',
    view: 'heatmap',
    title: 'Heat map and bubble map: what is moving · Market Check',
    description:
      'A live heat map and bubble map of crypto, Solana tokens, US stocks and ETFs. Size shows market cap or the size of the move; colour shows direction.',
    body: intro('Heat map', [
      'A live picture of the market. Each bubble or tile is one coin, stock or fund: its size shows market cap or how far it has moved, and its colour shows whether it is up or down.',
    ]),
    guide: guide(
      'How to read the heat map',
      `<p>Each tile or bubble is one coin, stock or fund. Two things are encoded in it:</p>
      <ul>
        <li><strong>Colour</strong> is direction and strength: green is up, red is down, and deeper colours mean bigger moves over the window you picked.</li>
        <li><strong>Size</strong> is your choice: <em>market value</em>, so the biggest assets dominate, or <em>move</em>, so the biggest percentage changes dominate.</li>
      </ul>
      <p><strong>Start with the balance, not the biggest tile.</strong> Sized by value, one very large green tile can sit among dozens of small red ones. A value-weighted index like the S&amp;P 500 could still look fine that day, even though most companies fell. Counting green against red, or switching size to <em>move</em>, shows how broad a move really is.</p>
      <p><strong>Check the window.</strong> A stock that is red on the day can be green on the month. Changing the window is the quickest way to tell a blip from a trend.</p>
      <p><strong>Know what is left out.</strong> Stablecoins, wrapped coins and very thinly traded tokens are excluded, because their moves are either designed to be zero or are too small in money terms to mean anything. Stocks and funds come from the fixed lists on the <a href="/markets/">markets page</a>.</p>
      <p>A heat map shows <em>that</em> prices moved, not <em>why</em>, and says nothing reliable about what happens next. The full guide covers tiles versus bubbles, breadth and the questions a heat map cannot answer: <a href="/learn/heat-map/">How to read a heat map and a bubble map</a>.</p>`,
    ),
  },
  {
    path: '/compare/',
    file: 'compare/index.html',
    view: 'compare',
    title: 'Compare stocks, crypto, funds and gold side by side · Market Check',
    description:
      'Compare up to five stocks, ETFs, coins, indexes or commodities: performance from any start date, volatility, worst drop, best and worst days, and how closely they move together.',
    body: intro('Compare', [
      'Put up to five stocks, funds, coins, indexes or commodities on one chart and see how far each moved over a month, a year or five years, how bumpy the ride was, and whether they tend to rise and fall together.',
    ]),
    guide: guide(
      'How to read a comparison',
      `<p>Every line starts at 0% on the first day of the range, so assets with very different prices can share one chart. A line at +25% means that asset is worth a quarter more than when the range began.</p>
      <ul>
        <li><strong>Return</strong> is the change from the first close in the range to the latest price.</li>
        <li><strong>Volatility</strong> is how widely the daily moves swing, scaled to a year (the standard deviation of daily returns × √252 for stocks, × √365 for crypto, which trades every day). Two assets can end at the same return with very different volatility: one got there smoothly, the other with big swings.</li>
        <li><strong>Worst drop</strong> (maximum drawdown) is the deepest fall from a high to a later low inside the range. It answers “how much could I have been down at the worst moment?” The <em>Below the high</em> chart shows the same thing day by day.</li>
        <li><strong>Correlation</strong> compares daily moves on the days both assets traded. Near +1 they rise and fall together, near 0 they are unrelated, below 0 they tend to move in opposite directions. Mixing assets that are not closely correlated is the idea behind diversification, but correlations can jump suddenly when markets panic.</li>
      </ul>
      <p><strong>Example.</strong> Over a year the S&amp;P 500 might return +12% with 15% volatility while bitcoin returns +12% with 55% volatility: the same destination, a much rougher road. Past moves say nothing certain about future ones, and none of this is advice. More in <a href="/learn/price-changes/">How each change is measured</a>.</p>`,
    ),
  },
  {
    path: '/tools/',
    file: 'tools/index.html',
    view: 'tools',
    title: 'Investment Calculators & What-If DCA Backtester · Market Check',
    description:
      'Free financial calculators backed by live market history: test lump-sum or monthly DCA investing in stocks, ETFs, crypto or gold, calculate inflation-adjusted compound returns, and measure ETF fee drag.',
    body: intro('Calculators & Backtester', [
      'Test a lump-sum or monthly dollar-cost averaging strategy using real historical prices across US stocks, ETFs, cryptocurrencies, indexes and gold.',
      'Project inflation-adjusted compound growth in today’s dollars and calculate how much ETF expense ratios cost over 10 to 30 years.',
    ]),
    guide: guide(
      'How these calculators work',
      `<p>All three tools run locally in your browser using public historical closing prices and standard compounding formulas:</p>
      <ul>
        <li><strong>What-If &amp; DCA Backtester</strong>: invests your starting amount on the first trading day of the selected range, then buys additional units at the closing price roughly once a month. Dividends, taxes and trading commissions are excluded.</li>
        <li><strong>Compound &amp; Inflation Calculator</strong>: compounds monthly at your chosen nominal return, then divides by <code>(1 + inflation)^years</code> so you can see purchasing power in today’s dollars.</li>
        <li><strong>ETF Fee Drag Calculator</strong>: compares two expense ratios on the same gross return to reveal both the direct fees paid and the lost compounding on those fees over time.</li>
      </ul>
      <p>Want to compare two specific assets directly on volatility and correlation? Open the <a href="/compare/">Compare tool</a>, or check individual <a href="/markets/">Markets</a>. For educational guides, visit <a href="/learn/">Learn</a>. Nothing here is financial advice.</p>`,
    ),
    jsonLd: [
      breadcrumbLd([
        ['Overview', '/'],
        ['Calculators & Backtester', '/tools/'],
      ]),
      faqLd([
        [
          'How does the What-If DCA Backtester calculate returns?',
          'It simulates buying your starting lump sum on the first bar of the selected range and investing your monthly contribution at closing prices once per month using historical Yahoo Finance and CoinGecko data, excluding dividends and fees.',
        ],
        [
          'Why does ETF expense ratio matter so much over 20+ years?',
          'Annual fund fees reduce your net return every year, which also eliminates the compound growth those fee dollars would have earned over decades.',
        ],
      ]),
    ].join('\n'),
  },
  {
    path: '/portfolio/',
    ads: false,
    file: 'portfolio/index.html',
    view: 'portfolio',
    title: 'Portfolio and watchlist · Market Check',
    description:
      'Track what you hold and what you watch: live value, day change and profit or loss across stocks, ETFs and crypto. Kept in your browser, or with your account when you sign in.',
    body: intro('Portfolio and watchlist', [
      'Add what you hold to see its live value, how it moved today and your profit or loss. Add anything else to your watchlist. Your lists stay in this browser, or follow your account when you sign in.',
    ]),
    guide: guide(
      'How the portfolio figures are worked out',
      `<p>Enter how many units you hold and, if you like, the average price you paid. Everything else is calculated in your browser from the latest public prices:</p>
      <ul>
        <li><strong>Value</strong> = units × latest price.</li>
        <li><strong>Today</strong> = units × (latest price − previous close). For coins, the previous close is the price 24 hours ago.</li>
        <li><strong>Gain</strong> = value − units × average cost, shown only for holdings where you entered a cost.</li>
        <li><strong>Weight</strong> = the holding's share of the total. A high weight means one asset largely decides how the whole list does.</li>
      </ul>
      <p><strong>Example.</strong> 10 shares bought at $180, closed yesterday at $195, now $198: value $1,980, today +$30, gain +$180 (+10%).</p>
      <p><strong>What is not included.</strong> Dividends, fees, taxes and cash are not counted, and the gain is unrealised until you sell. Use your broker's statements for anything official.</p>
      <p><strong>Your data stays yours.</strong> Market Check never connects to a brokerage, bank or wallet, and holdings are just numbers you type. Without an account they stay in this browser; signed in, they follow you between devices and you can delete them at any time. See the <a href="/privacy/">privacy policy</a>.</p>
      <p>Not sure whether something belongs in the portfolio or the watchlist? Use the watchlist for anything you follow but do not own, so the totals stay honest. More in <a href="/learn/portfolio-tracking/">Tracking a portfolio</a>.</p>`,
    ),
  },
  {
    path: '/news/',
    ads: false,
    file: 'news/index.html',
    view: 'news',
    title: 'News Leaderboard: the biggest money stories, ranked · Market Check',
    description:
      'The money stories getting the most coverage, ranked for the past day, week and month in ten topics. Ranked by how many publishers ran each story, freshness, and public engagement signals. Every link goes to the original publisher.',
    body: intro('News Leaderboard', [
      'The biggest stories of the past day, week or month, ranked by how many outlets covered them and how fresh they are. Pick a topic to see its top 10, or open the front page for the biggest story in each. Every story links to the original publisher.',
      `<span class="topic-list">${TOPICS.map((t) => `<a href="/news/?topic=${t.id}">${t.label.replace(/&/g, '&amp;')}</a>`).join(' · ')}</span>`,
    ]),
    guide: guide(
      'About the News Leaderboard',
      `<p>Instead of a list of random recent headlines, this page ranks the stories that are getting the most attention, in ten topics, like a leaderboard. There are three ranges: <strong>Past Day</strong> (the last 24 hours, filled from the previous two days when a topic is quiet), <strong>Past Week</strong> and <strong>Past Month</strong> (the stories that stayed biggest over those windows). Each story links to the original story on the publisher's site. Market Check does not write, rewrite or summarise articles, and is not affiliated with these publishers.</p>
      <p><strong>How stories are ranked.</strong> Real click counts are not public, so the ranking combines signals that are, with coverage first: how many different publishers ran the story, how fresh it is, how much it is being upvoted and discussed on Hacker News and Reddit, and how much people are searching for it on Google in the US, UK, India, Canada and Australia. A story that shows up in several of these rises. Heat is an absolute 0–100 score (five outlets plus a solid Hacker News thread is a full 100), not a percentage of the #1 story, so a lone article is not marked 100 just because nothing else is on the board. If one source cannot be reached, the ranking uses the others, and the "How ranking works" button says which are working.</p>
      <p><strong>Keeping up.</strong> Tick a story as read, or just open it, and the page tracks how far you are through each topic. That record stays in your browser and is never sent anywhere. Prefer a plain list? The latest headlines are one click away at the bottom of the page.</p>
      <p><strong>Reading the news well.</strong> A big story is not the same as an important or true one. Before reacting, open the story and check the actual numbers against the <a href="/markets/">prices</a>. More tips in <a href="/learn/reading-market-news/">Reading market news</a>. A story appearing here is not an endorsement and nothing on this page is financial advice.</p>`,
    ),
  },
  {
    path: '/newsletter/',
    file: 'newsletter/index.html',
    view: 'newsletter',
    title: 'Weekly Market Digest — Custom 10-Asset Monday Briefing · Market Check',
    description:
      'Build your own free Monday morning financial digest: pick up to 10 stocks, ETFs, crypto, or commodities for weekly prices and matched headlines, plus day-by-day Best Trades, weekly movers, and Fed dates.',
    body: intro('Market Check Weekly Digest', [
      'A free, customizable Monday morning email briefing covering up to 10 assets of your choice—with weekly price moves and asset-specific news—alongside global macro pulse, day-by-day verified Best Trades from last week, top ranked financial stories, upcoming Federal Reserve dates, and a weekly Investing Academy lesson.',
      'Double opt-in, 1-click preference editing, and 1-click unsubscribe anytime. Educational market data only; not financial advice.',
    ]),
    guide: guide(
      'How the Weekly Market Digest works',
      `<p>Every Monday morning before U.S. stock markets open, Market Check compiles a single snapshot of the past week across stocks, ETFs, crypto, commodities, and ranked financial news—and builds a personalized briefing around the exact assets and extra sections you selected.</p>
      <ul>
        <li><strong>Up to 10 personal assets:</strong> Track any mix of stocks, ETFs, cryptocurrencies, indexes, or commodities from our 205+ asset catalog, complete with 7-day returns and matched headlines from the Past-Week News Leaderboard.</li>
        <li><strong>Day-by-Day Best Trades:</strong> See every day’s #1 verified stock trade and #1 verified crypto trade from the previous seven days, plus the single biggest gain of the week.</li>
        <li><strong>Full control:</strong> Toggle any bonus module on or off, import tickers straight from your browser watchlist/portfolio, preview your live email before subscribing, and edit preferences or unsubscribe in one click from any email.</li>
      </ul>
      <p>Not financial advice. Market data comes from public third-party sources and may be delayed. See our <a href="/privacy/">Privacy Policy</a> and <a href="/editorial-policy/">Editorial Policy</a>.</p>`,
    ),
    jsonLd: breadcrumbLd([
      ['Overview', '/'],
      ['Weekly Market Digest', '/newsletter/'],
    ]),
  },
];

const STATIC_META: Record<string, { title: string; description: string }> = {
  about: {
    title: 'About · Market Check',
    description:
      'About Market Check on marketcheck.money: a free dashboard of crypto, stock and commodity prices. Not MarketCheck cars and not a brokerage.',
  },
  sources: {
    title: 'Sources and methods · Market Check',
    description:
      'Where Market Check gets its prices and headlines, how often they refresh, how each change is measured and what the limits are.',
  },
  privacy: {
    title: 'Privacy · Market Check',
    description:
      'What Market Check on marketcheck.money stores, what it does not, and which third parties are involved (Cloudflare, Google Analytics, Google AdSense).',
  },
  terms: {
    title: 'Terms · Market Check',
    description:
      'Terms of use for Market Check on marketcheck.money. Information only; third-party data may be delayed or wrong; not financial advice.',
  },
  contact: {
    title: 'Contact · Market Check',
    description: 'How to reach Market Check on marketcheck.money.',
  },
  faq: {
    title: 'FAQ · Market Check',
    description:
      'Answers to common questions about Market Check: where prices come from, why they can differ from a broker, how portfolio gains are worked out, accounts and data.',
  },
  'editorial-policy': {
    title: 'Editorial & Fact-Checking Policy · Market Check',
    description:
      'How Market Check researches, writes, verifies, reviews, and corrects every Investing Academy course and financial guide on marketcheck.money.',
  },
  'learn/heat-map': {
    title: 'How to read a heat map and a bubble map · Market Check',
    description:
      'What size and colour mean on a market heat map, tiles versus bubbles, how to spot weak breadth, and what a heat map cannot tell you.',
  },
  'learn/price-changes': {
    title: 'Price changes explained: 1h, 24h, 1D, 1W, YTD · Market Check',
    description:
      'How percentage changes are measured for crypto and stocks, rolling versus close-to-close windows, and why a price can differ from your broker.',
  },
  'learn/market-cap': {
    title: 'Market cap explained: stocks, crypto and funds · Market Check',
    description:
      'How market cap is measured for companies, cryptocurrencies and ETFs, circulating supply versus fully diluted value, and why a low price is not cheap.',
  },
  'learn/crypto-fear-and-greed': {
    title: 'The Crypto Fear & Greed Index explained · Market Check',
    description:
      'What the Crypto Fear & Greed Index measures, who publishes it, how to read the number and its limits as a sentiment gauge.',
  },
  'learn/stocks-etfs-indexes': {
    title: 'Stocks, ETFs and indexes: what is the difference? · Market Check',
    description:
      'Owning a company, owning a fund and watching an index, and how the S&P 500, Nasdaq-100 and Dow Jones Industrial Average are built.',
  },
  'learn/market-hours': {
    title: 'US market hours, holidays and Fed days · Market Check',
    description:
      'Regular, pre-market and after-hours trading, holidays and early closes, Federal Reserve decision days, options expiration and why crypto never closes.',
  },
  'learn/portfolio-tracking': {
    title: 'Tracking a portfolio: value, day change, profit or loss · Market Check',
    description:
      'The arithmetic behind a portfolio tracker: value, day change, cost basis, unrealised gain and weight, with a worked example and what it leaves out.',
  },
  'learn/reading-market-news': {
    title: 'How to read market news · Market Check',
    description:
      'Habits for reading financial headlines: check the numbers, tell reporting from opinion, distrust single-cause explanations and compare sources.',
  },
};

export function sitePages(opts: { content: Record<string, string> }): Page[] {
  const pages = [...APP_PAGES, ...buildLearnPages()];

  // Dedicated canonical comparison landing pages (/compare/<slug>/).
  for (const c of COMPARE_CATALOG) {
    const path = `/compare/${c.slug}/`;
    const otherLinks = COMPARE_CATALOG.filter((x) => x.slug !== c.slug && x.category === c.category)
      .slice(0, 5)
      .map((x) => `<a href="/compare/${x.slug}/">${esc(x.shortTitle)}</a>`)
      .join(' · ');
    pages.push({
      path,
      file: `compare/${c.slug}/index.html`,
      view: 'compare',
      title: `${c.title} · Market Check`,
      description: c.description,
      body: intro(esc(c.title), [esc(c.blurb)]),
      guide: guide(
        `About ${esc(c.shortTitle)}`,
        `<p>${esc(c.blurb)}</p>
        <p>Every line on the performance chart starts at 0% on the first day of the chosen window so assets with different prices can be compared fairly. Check the <strong>Scorecard</strong> for annualized volatility and worst drawdown, and the <strong>Correlation</strong> grid to see whether their daily moves track each other or diversify each other.</p>
        ${otherLinks ? `<p><strong>More ${esc(c.category.toLowerCase())} comparisons:</strong> ${otherLinks}</p>` : ''}
        <p>Want to test a monthly dollar-cost averaging plan instead? Try the <a href="/tools/">What-If Backtester</a>. Third-party data may be delayed; not financial advice.</p>`,
      ),
      jsonLd: [
        breadcrumbLd([
          ['Overview', '/'],
          ['Compare', '/compare/'],
          [c.shortTitle, path],
        ]),
        faqLd([
          [
            `How do I compare ${c.shortTitle} fairly?`,
            `Market Check rebases each asset to 0% at the start of your chosen range (1M to 5Y) and compares total return, annualized volatility, maximum drawdown, and daily return correlation side by side.`,
          ],
          [
            'Does this comparison include dividends or trading fees?',
            'No. Charts and scorecards are based on public closing prices and exclude dividends, interest, taxes, and brokerage fees.',
          ],
        ]),
      ].join('\n'),
    });
  }

  // Dedicated indexable asset pages (/asset/<slug>/).
  const kindWord: Record<string, string> = {
    stock: 'US stock',
    etf: 'exchange-traded fund (ETF)',
    crypto: 'cryptocurrency',
    index: 'market index',
    future: 'commodity futures benchmark',
    fx: 'currency pair',
  };
  for (const a of ASSET_CATALOG) {
    const path = `/asset/${a.slug}/`;
    const isFlagship = FLAGSHIP_ASSET_SLUGS.has(a.slug);
    const shouldIndex = isFlagship || INDEX_LONGTAIL_ASSETS;
    const peers = peerEntriesFor(a);
    const comps = comparisonsForAsset(a.query, 3);
    const kw = kindWord[a.kind] ?? 'asset';
    const marketTab = a.kind === 'crypto' ? 'crypto' : a.kind === 'etf' ? 'etfs' : 'stocks';
    const peerLinks = peers.map((p) => `<a href="/asset/${p.slug}/">${esc(p.name)} (${esc(p.sym)})</a>`).join(', ');
    const compLinks = comps.map((c) => `<a href="/compare/${c.slug}/">${esc(c.shortTitle)}</a>`).join(' · ');
    const prof = profileFor({
      key: a.query,
      kind: a.kind,
      sym: a.sym,
      name: a.name,
      yahoo: a.yahoo,
    });
    const founderText = prof?.founders?.length
      ? prof.founders.map((f) => f.name).join(', ')
      : prof?.founder ?? '';
    const profileHtml = prof
      ? `<p><strong>Background on ${esc(a.name)}:</strong> ${esc(prof.purpose)}${prof.founded ? ` Established: ${esc(prof.founded)}.` : ''}${founderText ? ` Creator / Issuer: ${esc(founderText)}.` : ''}</p>`
      : '';
    const academyLink =
      a.kind === 'crypto'
        ? '<a href="/learn/crypto-fundamentals/">Crypto From Zero to Deep Understanding (Stage 4)</a>'
        : a.kind === 'future'
          ? '<a href="/learn/bonds-and-macro/gold-silver-oil-and-commodities/">Gold, Silver, Oil &amp; Commodities (Stage 3)</a>'
          : a.slug === 'tlt'
            ? '<a href="/learn/bonds-and-macro/bonds-101-duration-and-yield/">Bonds 101 &amp; Duration Math (Stage 3)</a>'
            : '<a href="/learn/stocks-and-etfs/decoding-every-number-on-a-quote/">Decoding Every Number on an Asset Quote (Stage 2)</a>';
    pages.push({
      path,
      file: `asset/${a.slug}/index.html`,
      view: 'asset',
      index: shouldIndex,
      ads: shouldIndex,
      title: `${a.name} (${a.sym}) Live Price, Chart, Stats & News · Market Check`,
      description: `Track ${a.name} (${a.sym}) live price, interactive candlestick and line charts, 50/200-day moving averages, key statistics, and ranked news headlines on Market Check.`,
      body: intro(`${esc(a.name)} (${esc(a.sym)})`, [
        `Live price, interactive chart, multi-timeframe returns, key statistics, and ranked headlines for ${esc(a.name)} (${esc(a.sym)}), a ${kw} in ${esc(a.group)}.`,
        prof ? prof.purpose : '',
        peerLinks ? `Related assets: ${peerLinks}.` : '',
      ].filter(Boolean)),
      guide: guide(
        `How to evaluate ${esc(a.name)} (${esc(a.sym)}) on Market Check`,
        `${profileHtml}
        <p>Use the chart above to inspect ${esc(a.name)} across multiple timeframes, switch between line and candlestick views, overlay 50-day and 200-day moving averages, or compare ${esc(a.sym)} directly against benchmarks like the S&amp;P 500, Bitcoin, or Gold.</p>
        ${compLinks ? `<p><strong>Popular comparisons:</strong> ${compLinks}</p>` : ''}
        <p><strong>Learn more in the Academy:</strong> Read ${academyLink} or explore our <a href="/learn/technical-analysis/">Charts &amp; Technical Analysis</a> course.</p>
        <p>You can add ${esc(a.sym)} to your browser-local <a href="/portfolio/">watchlist or portfolio</a> without creating an account, run a historical lump-sum or monthly <a href="/tools/?s=${encodeURIComponent(a.query)}">What-If backtest</a>, or browse all tracked <a href="/markets/?tab=${marketTab}">Markets</a>. Prices come from public third-party feeds and may be delayed; nothing here is financial advice.</p>`,
      ),
      jsonLd: [
        breadcrumbLd([
          ['Overview', '/'],
          ['Markets', `/markets/?tab=${marketTab}`],
          [`${a.name} (${a.sym})`, path],
        ]),
        faqLd([
          [
            `Where does Market Check get ${a.name} (${a.sym}) price data?`,
            a.kind === 'crypto'
              ? 'Cryptocurrency prices, 24h volume, and market cap come from CoinGecko public market feeds, with interactive historical charts backed by CoinGecko and Yahoo Finance.'
              : 'US stock, ETF, index, and commodity futures prices and historical charts come from Yahoo Finance public market data feeds and may be delayed.',
          ],
          [
            `Can I compare ${a.sym} against Bitcoin, Gold, or the S&P 500?`,
            `Yes. Use the benchmark overlay inside the ${a.sym} chart or open the Compare tool to measure relative return, annualized volatility, maximum drawdown, and daily correlation.`,
          ],
        ]),
      ].join('\n'),
    });
  }

  for (const [name, meta] of Object.entries(STATIC_META)) {
    const body = opts.content[name];
    if (!body) continue;
    const isLearn = name.startsWith('learn/');
    const path = `/${name}/`;
    const extraLd = isLearn
      ? [
          breadcrumbLd([
            ['Overview', '/'],
            ['Learn', '/learn/'],
            [meta.title.replace(/ · Market Check$/, ''), path],
          ]),
          jsonLdTag({
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: meta.title.replace(/ · Market Check$/, ''),
            description: meta.description,
            url: `${SITE}${path}`,
            dateModified: '2026-12-03',
            author: { '@type': 'Organization', name: 'Market Check Editorial Team', url: `${SITE}/editorial-policy/` },
            publisher: { '@type': 'Organization', name: 'Market Check', logo: { '@type': 'ImageObject', url: `${SITE}/market-check-logo.png` } },
          }),
        ].join('\n')
      : undefined;
    const learnHead = isLearn
      ? `<p class="meta">By <strong>Market Check Editorial Team</strong> · Reviewed December 2026 · Part of <a href="/learn/">Market Check Investing Academy</a> (<a href="/editorial-policy/">Editorial standards</a>)</p>`
      : '';
    pages.push({
      path,
      file: `${name}/index.html`,
      view: 'static',
      title: meta.title,
      description: meta.description,
      body: `<article class="prose">${learnHead}${body}</article>`,
      jsonLd: extraLd,
    });
  }
  pages.push({
    path: '/404.html',
    file: '404.html',
    view: 'notfound',
    title: 'Page not found · Market Check',
    description: 'That page does not exist.',
    index: false,
    ads: false,
    body: `<section class="page-intro notfound"><p class="eyebrow">404</p><h1>That page isn’t here</h1><p>The address may be mistyped, or the page may have moved.</p><p><a class="btn btn-primary" href="/">Go to the dashboard</a></p></section>`,
  });
  return pages;
}

const JSON_LD = `<script type="application/ld+json">{"@context":"https://schema.org","@type":"Organization","name":"Market Check","url":"${SITE}/","logo":"${SITE}/market-check-logo.png","description":"Free market dashboard for crypto, stocks, ETFs, commodities and ranked news on marketcheck.money."}</script>
<script type="application/ld+json">{"@context":"https://schema.org","@type":"WebSite","name":"Market Check","url":"${SITE}/","potentialAction":{"@type":"SearchAction","target":"${SITE}/?q={search_term_string}","query-input":"required name=search_term_string"}}</script>
<script type="application/ld+json">{"@context":"https://schema.org","@type":"WebApplication","name":"Market Check","url":"${SITE}/","applicationCategory":"FinanceApplication","operatingSystem":"Web","browserRequirements":"Requires JavaScript for live prices","offers":{"@type":"Offer","price":"0","priceCurrency":"USD"},"description":"A free dashboard showing crypto prices, US stock and ETF prices, commodities and ranked public news headlines, with a watchlist, portfolio tracker, comparison engine, and DCA backtester. Data from public third-party sources and may be delayed. Not a brokerage."}</script>`;

export function documentHtml(
  page: Page,
  assets: { js: string; css: string; adsenseClient: string },
): string {
  const url = page.path === '/404.html' ? `${SITE}/` : `${SITE}${page.path}`;
  const nav: NavId | null = page.path.startsWith('/learn/')
    ? 'learn'
    : page.view === 'static' || page.view === 'notfound' || page.view === 'asset' || page.view === 'newsletter'
      ? null
      : page.view;
  const title = esc(page.title);
  const desc = esc(page.description);
  const ogImg = page.ogImage ? `${SITE}${page.ogImage}` : `${SITE}/og-share.png?v=6`;
  const adsense = page.ads !== false && /^ca-pub-\d+$/.test(assets.adsenseClient)
    ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${assets.adsenseClient}" crossorigin="anonymous"></script>`
    : '';
  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());

  gtag('config', '${GA_ID}');
</script>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<title>${title}</title>
<meta name="description" content="${desc}" />
<meta name="robots" content="${page.index === false ? 'noindex' : 'index,follow,max-image-preview:large'}" />
<link rel="canonical" href="${url}" />
<meta name="theme-color" content="#080a0f" />
<script>try{var t=localStorage.getItem('mc-theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}</script>
<link rel="preload" href="/fonts/inter-400.woff2" as="font" type="font/woff2" crossorigin />
<link rel="preload" href="/fonts/inter-600.woff2" as="font" type="font/woff2" crossorigin />
<link rel="stylesheet" href="${assets.css}" />
<link rel="icon" type="image/png" href="/favicon.png?v=6" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png?v=6" />
<link rel="manifest" href="/site.webmanifest" />
<link rel="alternate" type="application/rss+xml" title="Market Check — Top Ranked Money News" href="${SITE}/api/rss" />
<meta property="og:type" content="${page.path.startsWith('/learn/') ? 'article' : 'website'}" />
<meta property="og:site_name" content="Market Check" />
<meta property="og:url" content="${url}" />
<meta property="og:title" content="${title}" />
<meta property="og:description" content="${desc}" />
<meta property="og:image" content="${ogImg}" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="${title}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${title}" />
<meta name="twitter:description" content="${desc}" />
<meta name="twitter:image" content="${ogImg}" />
${page.path === '/' ? JSON_LD : ''}
${page.jsonLd ?? ''}
${adsense}
</head>
<body>
<a class="skip" href="#view">Skip to content</a>
<div id="app" data-view="${page.view}">
  <div class="tickerbar" id="ticker" aria-label="Latest headlines"></div>
  <header class="topbar" id="topbar">${topbarHtml(nav)}</header>
  <main id="view" class="view view-${page.view}" tabindex="-1">${page.body}</main>
${page.guide ? `  <section class="page-guide" id="page-guide" data-for="${page.view}" data-path="${page.path}" aria-label="About this page"><div class="prose">${page.guide}</div></section>
` : ''}  <footer class="foot" id="foot">${footerHtml()}</footer>
  <nav class="tabbar" id="tabbar" aria-label="Sections">${tabbarHtml(nav)}</nav>
</div>
<script type="module" src="${assets.js}"></script>
</body>
</html>
`;
}
