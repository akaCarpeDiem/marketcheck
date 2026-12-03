/**
 * Stage 7 & Stage 8 + Final Capstone Exam of the Market Check Investing Academy:
 *   Course 7: Futures, Perpetual Swaps & Leverage Mechanics
 *   Course 8: Be Your Own Financial Advisor: Diversification, Allocation & Lifetime Strategy
 */
import type { Course, CourseQuiz } from './types';

export const COURSE_7: Course = {
  slug: 'futures-and-perps',
  stage: 7,
  title: 'Futures, Perpetual Swaps & Leverage Mechanics',
  shortTitle: 'Futures & Perps',
  level: 'advanced',
  color: '#fb923c',
  tagline: 'Decode regulated futures, crypto perps, funding rates, margin, and exact liquidation math.',
  description:
    'Whether you see "S&P 500 futures up 0.6% overnight" in morning headlines or hear crypto traders talk about "perps and funding rates," understanding derivative leverage mechanics protects you from blowups and lets you read global market positioning like a pro.',
  outcomes: [
    'Understand regulated futures contracts (ES/MES, NQ, GC, CL), notional leverage, expiration rolls, and daily mark-to-market',
    'Explain how crypto Perpetual Futures ("Perps") track spot prices without expiring via periodic Funding Rates',
    'Calculate exact liquidation prices and distinguish Isolated Margin from Cross Margin',
    'Read Open Interest, futures Basis, and liquidation cascades to spot crowded leverage',
    'Distinguish institutional hedging from retail over-leveraging—and enforce strict leverage guardrails',
  ],
  lessons: [
    {
      slug: 'regulated-futures-contracts-explained',
      title: 'Regulated Futures Contracts: ES, NQ, Gold & Crude Oil',
      summary:
        'What futures contracts are, why farmers, airlines, and institutions created them, how tick size and notional value create built-in leverage, and how daily mark-to-market works.',
      minutes: 9,
      keyTakeaways: [
        'A futures contract is a legally binding, exchange-standardized agreement to buy or sell an underlying asset (index, gold, oil, Treasuries, Bitcoin) at a set price on a future expiration date.',
        'Unlike options, BOTH sides of a futures contract have an obligation—gains and losses are settled in cash every single day (Mark-to-Market).',
        'Futures carry large built-in notional leverage: posting ~$13,000 initial margin on 1 E-mini S&P 500 (ES) contract controls roughly $300,000+ of stock index exposure (~20x+ notional leverage).',
        'Micro futures (MES, MNQ, MGC) are 1/10th the size of standard E-mini contracts, giving experienced traders granular risk control.',
      ],
      sections: [
        {
          heading: 'Why Futures Exist & Why Overnight Headlines Quote Them',
          body: [
            'Futures began in 19th-century Chicago agriculture so farmers and grain buyers could lock in predictable prices months before harvest. Today, CME Group regulated futures run nearly 23 hours a day (Sunday 6:00 PM to Friday 5:00 PM ET) across stock indexes, Treasury bonds, gold, oil, currencies, and Bitcoin.',
            'When morning news says "S&P 500 futures are down 0.8% before the bell," they are quoting the live E-mini S&P 500 futures contract (ES), which continuously absorbs overnight global news before the New York Stock Exchange opens at 9:30 AM ET.',
          ],
        },
        {
          heading: 'Major Regulated Futures Contracts & Notional Size',
          body: [
            'The #1 danger for beginners in futures is confusing the small Initial Margin deposit with the massive Notional Value you actually control. One point on a full E-mini S&P 500 contract moves your cash balance by $50 instantly:',
          ],
          table: {
            caption: 'Key CME Group regulated futures specifications (illustrative)',
            headers: ['Contract (Symbol)', 'Underlying', 'Multiplier / Size', '1-Point / Tick Value', 'Why Size Matters'],
            rows: [
              ['E-mini S&P 500 (ES)', 'S&P 500 Index', '$50 × Index price', '$12.50 per 0.25 tick ($50/pt)', 'At index 6,000, 1 contract = $300,000 notional'],
              ['Micro E-mini S&P (MES)', 'S&P 500 Index', '$5 × Index price', '$1.25 per 0.25 tick ($5/pt)', '1/10th ES size (~$30,000 notional)'],
              ['E-mini Nasdaq-100 (NQ)', 'Nasdaq-100 Index', '$20 × Index price', '$5.00 per 0.25 tick ($20/pt)', 'High volatility; 100-pt swing = $2,000/contract'],
              ['Gold Futures (GC / MGC)', 'Physical Gold', '100 troy oz (Micro: 10 oz)', '$10/tick (Micro: $1/tick)', 'Heavily traded macro hedge'],
              ['WTI Crude Oil (CL / MCL)', 'Crude Oil', '1,000 barrels (Micro: 100)', '$10/tick (Micro: $1/tick)', 'Physically settled if held past notice—roll early!'],
            ],
          },
          callout: {
            type: 'warning',
            title: 'Margin Is NOT Your Maximum Loss',
            text: 'In regulated futures, initial margin is a performance bond—not a stop-loss. During an extreme overnight gap (like a Sunday crisis shock), a leveraged futures account can lose MORE than the entire deposit, leaving you legally owing a negative balance to your broker.',
          },
        },
        {
          heading: 'Expiration, Cash vs. Physical Settlement & Contango',
          body: [
            'Stock index futures (ES, NQ) are cash-settled quarterly (March, June, September, December). Physical commodity futures like crude oil (CL) require delivery if held past First Notice Day—retail traders ALWAYS close or roll to the next contract month well beforehand.',
            'Because futures reflect financing rates and storage costs until expiration, futures prices normally differ slightly from spot prices: Contango (futures > spot, normal for gold/indexes due to interest rates) vs. Backwardation (spot > futures, signaling tight immediate physical supply).',
          ],
        },
        {
          heading: 'Tax Note: Section 1256 (60/40) Treatment',
          body: [
            'In the U.S., regulated exchange-traded futures (such as CME ES/MES/GC) generally qualify for IRS Section 1256 tax treatment: 60% of gains are taxed at favorable long-term capital gains rates and 40% at short-term rates regardless of holding period, with year-end mark-to-market reporting. Always verify specifics with a tax professional.',
          ],
        },
      ],
      practice: [
        {
          label: 'Track S&P 500, Nasdaq, Gold & Oil Live',
          href: '/',
          note: 'See how major equity indexes and commodities move together across sessions.',
        },
      ],
      sources: ['cme-institute', 'cftc-futures', 'finra-margin'],
    },
    {
      slug: 'crypto-perpetual-futures-and-funding-rates',
      title: 'Crypto Perpetual Futures ("Perps") & Funding Rates',
      summary:
        'How perpetual swaps eliminated expiration dates, how the Funding Rate tether forces perp prices to hug spot prices, and how funding reveals crowded retail sentiment.',
      minutes: 8,
      keyTakeaways: [
        'Perpetual futures ("perps") are derivative contracts with NO expiration date—originally popularized in crypto markets and representing the majority of global crypto trading volume.',
        'Without an expiration date to force convergence, perps use a periodic Funding Rate payment directly between longs and shorts (typically every 1 to 8 hours) to keep perp price glued to spot price.',
        'Positive funding (perp > spot) means longs pay shorts—signaling crowded bullish leverage; negative funding (perp < spot) means shorts pay longs—signaling heavy bearish positioning.',
        'Holding a leveraged long perp during euphoric bull markets can quietly bleed 30%–100%+ annualized in funding payments alone, even if price moves sideways.',
      ],
      sections: [
        {
          heading: 'How a Futures Contract Works Without Ever Expiring',
          body: [
            'Traditional futures converge to spot price because they expire on a fixed date. Crypto perpetual swaps (invented conceptually by economist Robert Shiller and popularized by crypto exchanges) have no maturity date—you can theoretically hold a position indefinitely as long as you maintain margin.',
            'To stop a Bitcoin perp from drifting permanently to $110,000 while spot Bitcoin trades at $100,000, exchanges enforce a Funding Rate mechanism every 8 hours (or hourly on newer venues). The exchange does not keep this fee—traders on the crowded side pay traders on the opposite side directly.',
          ],
        },
        {
          heading: 'Reading Funding Rates Like a Contrarian Radar',
          body: [
            'Even if you NEVER trade perpetual swaps—and most long-term investors should not—watching aggregate Bitcoin and Ethereum funding rates gives you an extraordinary read on market euphoria and panic:',
          ],
          table: {
            caption: 'How Perpetual Swap Funding Rates work (standard 8-hour intervals = 3x/day)',
            headers: ['Funding Rate (per 8h)', 'Annualized Cost', 'Who Pays Whom', 'Market Sentiment Signal'],
            rows: [
              ['+0.01% (Baseline)', '~10.95% / yr', 'Longs pay Shorts', 'Normal healthy crypto market baseline'],
              ['+0.05% to +0.15%+', '55% – 164%+ / yr', 'Longs pay Shorts heavily', 'Overheated euphoria; high risk of long-squeeze flush'],
              ['0.00% (Neutral)', '0%', 'Balanced', 'Calm, uncrowded derivatives positioning'],
              ['−0.02% to −0.10%', '−22% to −110% / yr', 'Shorts pay Longs', 'Acute fear/bearish crowding; fuel for violent short squeezes'],
            ],
          },
          callout: {
            type: 'example',
            title: 'Worked Example: The Hidden Cost of Holding a Leveraged Long',
            text: 'Suppose you open a $50,000 notional BTC perp long ($10,000 margin at 5x leverage) when funding is +0.05% every 8 hours. Every 8 hours, $25 ($50,000 × 0.05%) is deducted straight from your margin—$75/day, or $2,250/month! Even if Bitcoin stays flat, funding slowly eats your margin and pushes your liquidation price closer.',
          },
        },
        {
          heading: 'Cash-and-Carry Basis Arbitrage (How Institutions Use Perps)',
          body: [
            'When retail traders crowd into leveraged longs and push funding to +40% annualized, institutional market makers buy $1 million of Spot Bitcoin and simultaneously short $1 million of Bitcoin Perps. Their net price exposure is zero (delta-neutral), and they passively collect that +40% annualized funding paid by retail speculators. Notice who sits on each side of that trade.',
          ],
        },
        {
          heading: 'Regulatory & Counterparty Awareness',
          body: [
            'High-leverage offshore crypto perpetual exchanges are restricted in the U.S. and several other jurisdictions and carry severe exchange counterparty and auto-deleveraging (ADL) risks. Regulated venues like Coinbase Derivatives and CME offer CFTC-regulated U.S. crypto futures with strict clearinghouse protections.',
          ],
        },
      ],
      practice: [
        {
          label: 'Check Live Crypto Sentiment & Market Movers',
          href: '/markets/',
          note: 'Monitor 24-hour volatility across BTC, ETH, SOL, and major altcoins.',
        },
      ],
      sources: ['bis-perps', 'cftc-futures', 'cme-institute'],
    },
    {
      slug: 'margin-cross-vs-isolated-liquidation-math',
      title: 'Margin, Cross vs. Isolated & Exact Liquidation Math',
      summary:
        'Why 10x, 20x, and 50x leverage mathematically destroy accounts even when your directional call is right—with exact liquidation math and Cross vs. Isolated margin rules.',
      minutes: 8,
      keyTakeaways: [
        'At 10x leverage, a mere ~9%–10% move against you wipes out 100% of your position margin (liquidation); at 50x leverage, a tiny ~1.5%–2% wiggle wipes you out instantly.',
        'Isolated Margin walls off only the specific collateral assigned to one trade; Cross Margin shares your entire account balance as collateral—meaning one runaway loss can drain your entire account.',
        'Exchanges liquidate positions using Mark Price (a composite index across major exchanges) rather than Last Price to reduce single-exchange manipulation wicks.',
        'High leverage turns normal daily market volatility into guaranteed mathematical ruin over enough trades.',
      ],
      sections: [
        {
          heading: 'The Brutal Liquidation Table Every Trader Must Memorize',
          body: [
            'Before anyone ever touches a leverage slider, they need to see how little price movement it takes to be forcibly liquidated (minus exchange fees and maintenance margin buffer):',
          ],
          table: {
            caption: 'Approximate adverse move needed to trigger 100% liquidation (before funding fees)',
            headers: ['Leverage Multiple', 'Collateral for $10,000 Position', 'Approx. Move to Liquidation', 'Survival Reality in Stocks / Crypto'],
            rows: [
              ['1x (Spot / Unleveraged)', '$10,000', 'Asset must go to $0 (−100%)', 'Zero liquidation risk; can ride out cycles'],
              ['2x Leverage', '$5,000', '~45% – 48% adverse move', 'Survives routine pullbacks; vulnerable in deep bear markets'],
              ['5x Leverage', '$2,000', '~18% – 19% adverse move', 'Frequently liquidated during normal crypto corrections'],
              ['10x Leverage', '$1,000', '~8.5% – 9.5% adverse move', 'Routine single-week swing wipes account to zero'],
              ['20x Leverage', '$500', '~4.0% – 4.5% adverse move', 'Single CPI print or Sunday wick liquidates you'],
              ['50x Leverage', '$200', '~1.3% – 1.6% adverse move', 'Pure casino noise—virtually guaranteed wipeout'],
            ],
          },
        },
        {
          heading: 'Isolated Margin vs. Cross Margin',
          body: [
            'Every margin platform—whether brokerage stock margin, futures, or crypto perps—offers two collateral modes:',
          ],
          bullets: [
            'Isolated Margin: Only the exact margin you assign to Trade A is at risk for Trade A. If Trade A blows up, the rest of your account balance remains untouched. Safer for containing single-trade mistakes.',
            'Cross Margin: Your entire account balance backs all open positions simultaneously. That pushes your liquidation price further away—great for hedged portfolios, but catastrophic for undisciplined traders because one stubborn losing trade will silently drain every dollar in the account.',
          ],
          callout: {
            type: 'rule',
            title: 'Never Add Collateral to Save a Bad Leveraged Trade',
            text: 'Moving extra cash into a losing leveraged position to avoid liquidation ("averaging down on margin") is how a planned 2% loss snowballs into a 100% account wipeout. Always use a hard stop-loss placed well BEFORE the liquidation price.',
          },
        },
        {
          heading: 'Stock Brokerage Margin Calls (Reg T)',
          body: [
            'In a standard U.S. stock margin account under Federal Reserve Regulation T, brokers allow up to 2x overnight buying power (50% initial margin) and typically require 25%–30% maintenance margin—while charging steep floating margin interest (often 8%–12% APR). If your stocks fall below maintenance margin, the broker can sell ANY of your holdings without asking permission and at the worst possible price.',
          ],
        },
        {
          heading: 'Why Unleveraged Compounding Beats Leveraged Gambling',
          body: [
            'If you get liquidated for −100%, no future rally matters—your shares are gone permanently. Unleveraged investors who hold quality diversified ETFs and core assets can survive every 30%–50% drawdown and capture every recovery.',
          ],
        },
      ],
      practice: [
        {
          label: 'Calculate Safe Position Size Without Over-Leveraging',
          href: '/tools/',
          note: 'Always anchor position size to max acceptable dollar loss—never max allowed leverage.',
        },
      ],
      sources: ['finra-margin', 'bis-perps', 'cftc-futures'],
    },
    {
      slug: 'open-interest-basis-liquidation-cascades',
      title: 'Open Interest, Futures Basis & Liquidation Cascades',
      summary:
        'How to read Open Interest and price together, understand why flash crashes happen when leveraged traders get liquidated in domino chains, and avoid getting caught in cascades.',
      minutes: 7,
      keyTakeaways: [
        'Open Interest (OI) counts the total number of active, unsettled futures or option contracts currently open—not daily trading volume.',
        'Price rising + Open Interest rising signals fresh capital entering new longs; Price rising + Open Interest falling signals a short squeeze (shorts buying to close).',
        'A Liquidation Cascade happens when falling prices trigger forced margin sells, which push prices even lower, triggering the next tier of forced liquidations in a violent domino flush.',
        'Major liquidation flushes often reset excess leverage and mark cleaner structural bottoms once Open Interest drops sharply.',
      ],
      sections: [
        {
          heading: 'Volume vs. Open Interest',
          body: [
            'Volume counts every contract traded today, even if one day trader opens and closes the same contract 50 times. Open Interest counts net active positions currently held open across the market. Every open contract has one buyer (long) and one seller (short)—so OI rises when new money opens fresh positions and falls when existing traders close out.',
          ],
          table: {
            caption: 'Interpreting Price and Open Interest together',
            headers: ['Price Direction', 'Open Interest', 'What Is Actually Happening'],
            rows: [
              ['Rising', 'Rising', 'New money opening fresh longs—strong trend conviction (watch if funding gets frothy)'],
              ['Rising', 'Falling', 'Short covering / short squeeze—rally fueled by closing shorts rather than fresh buyers'],
              ['Falling', 'Rising', 'Aggressive new short sellers entering—strong bearish pressure'],
              ['Falling', 'Falling', 'Long liquidation flush—trapped longs exiting or getting forcibly liquidated'],
            ],
          },
        },
        {
          heading: 'Anatomy of a Liquidation Cascade ("Flash Flush")',
          body: [
            'Picture Bitcoin grinding slowly upward for three weeks while Open Interest climbs to record highs and funding turns heavily positive. Thousands of traders sit at 10x–20x leverage with liquidation levels clustered just 5%–8% below current price.',
            'One unexpected macro headline drops spot price 4%. That hits the 20x longs—exchanges automatically dump their collateral via market sell orders, knocking price down another 4%. Now the 10x longs liquidate—dumping hundreds of millions more in seconds. Within 15 minutes, price plunges 12% while billions in Open Interest vanish, then snaps partway back once forced selling exhausts itself.',
          ],
          callout: {
            type: 'tip',
            title: 'Why Patient Spot Investors Love Liquidation Flushes',
            text: 'If you hold unleveraged spot investments or keep dry powder ready for scheduled buys, a violent leverage flush is not a reason to panic—it is often the market shaking out over-leveraged gamblers at discounted prices.',
          },
        },
        {
          heading: 'Reading Futures Basis (Annualized Premium)',
          body: [
            'Futures Basis is the percentage gap between a dated futures contract (e.g., 3-month CME future) and the spot price. Annualized basis around the risk-free Treasury rate (~4%–5%) is completely normal. Annualized basis surging to 15%–30%+ warns that speculative leverage is running hot.',
          ],
        },
      ],
      practice: [
        {
          label: 'Compare BTC & ETH Drawdowns Historically',
          href: '/compare/btc-vs-eth/',
          note: 'Observe how sharp drawdown resets look over multi-year cycles.',
        },
      ],
      sources: ['bis-perps', 'cme-institute', 'cftc-futures'],
    },
    {
      slug: 'hedging-vs-speculating-leverage-rules',
      title: 'Hedging vs. Speculating: Responsible Leverage Rules',
      summary:
        'How professionals use derivatives to REDUCE portfolio risk (hedging) rather than multiply it—and a strict decision checklist for whether you need leverage at all.',
      minutes: 7,
      keyTakeaways: [
        'Hedging uses a derivative to offset an existing real-world risk (like locking in a commodity price or temporarily protecting a concentrated stock holding); speculating uses leverage to bet on direction.',
        'For 95% of individual wealth-builders, 0x leverage (100% cash-paid diversified assets) produces higher realized lifetime wealth than leveraged trading because it eliminates blowup risk.',
        'Leveraged daily-reset ETFs (like 3x TQQQ or SQQQ) suffer "volatility decay" in choppy markets and are NOT long-term buy-and-hold substitutes for index funds.',
        'If an experienced investor ever uses derivatives, keeping effective total portfolio leverage ≤ 1.5x–2x with hard stops and isolated risk is mandatory.',
      ],
      sections: [
        {
          heading: 'How Institutions Actually Use Derivatives: Risk Reduction',
          body: [
            'Retail marketing sells futures, options, and perps as get-rich-quick multipliers. In reality, the majority of institutional derivative volume exists to REDUCE risk: airlines hedge jet fuel with crude oil futures, pension funds hedge interest-rate duration with Treasury futures, and exporters hedge euro/yen currency swings.',
            'The difference between hedging and gambling is simple: a hedge makes your total net worth LESS volatile. Speculative leverage makes your total net worth MORE volatile.',
          ],
        },
        {
          heading: 'The Hidden Trap of 2x and 3x Leveraged ETFs (Volatility Decay)',
          body: [
            'Many retail investors avoid margin accounts and instead buy 3x leveraged ETFs (such as TQQQ or SOXL) thinking they are a safe "3x long-term index." Because leveraged ETFs rebalance daily to maintain 3x daily exposure, math works fiercely against them in volatile sideways markets.',
          ],
          callout: {
            type: 'example',
            title: 'Worked Example: Why 3x Daily ETFs Bleed in Choppy Markets',
            text: 'Suppose an index starts at 100, drops −10% to 90 on Day 1, and rallies +11.11% back to 100.00 on Day 2 (0% net change). A 3x daily ETF drops −30% to 70 on Day 1, then rallies +33.33% on Day 2—ending at just 93.33 (−6.67% loss even though the underlying index finished completely flat!). Over months of choppy action plus ~0.95% fees and financing costs, volatility decay compounds severely.',
          },
        },
        {
          heading: 'The Self-Directed Leverage Decision Gate',
          body: [
            'Before using ANY leveraged product (futures, perps, margin, or 3x ETFs), verify every box below:',
          ],
          bullets: [
            'Core wealth (90%–100% of long-term net worth) sits untouched in unleveraged, diversified investments.',
            'You can state your exact dollar risk, stop-loss price, funding/borrowing cost, and liquidation price before entering.',
            'You use isolated risk and never risk more than 1% of total capital on a leveraged trade.',
            'You accept that sitting at 1x unleveraged cash-paid ownership is a superpower—not a limitation.',
          ],
        },
      ],
      practice: [
        {
          label: 'Compare Core Unleveraged ETFs Like SPY vs. QQQ',
          href: '/compare/spy-vs-qqq/',
          note: 'See how unleveraged core indexes compound without volatility decay.',
        },
      ],
      sources: ['cftc-futures', 'finra-margin', 'sec-etfs', 'cme-institute'],
    },
  ],
};

export const QUIZ_7: CourseQuiz = {
  slug: 'futures-and-perps',
  courseSlug: 'futures-and-perps',
  title: 'Futures, Perps & Leverage Quiz',
  level: 'advanced',
  description:
    'Verify your understanding of regulated futures, perpetual swap funding rates, Cross vs. Isolated margin, liquidation math, and leveraged ETF decay.',
  questions: [
    {
      q: 'If the S&P 500 trades at 6,000, roughly what notional dollar value does ONE standard E-mini S&P 500 (ES, $50 multiplier) futures contract control?',
      options: ['$6,000', '$30,000', '$300,000', '$3,000,000'],
      answer: 2,
      explain: 'Notional value = Index Price × Multiplier = 6,000 × $50 = $300,000 (a Micro MES contract is 1/10th that size at $30,000).',
    },
    {
      q: 'How do crypto perpetual futures ("perps") stay anchored close to the spot price despite having no expiration date?',
      options: [
        'Central banks buy and sell them every morning',
        'A periodic Funding Rate payment directly between longs and shorts incentivizes traders to close any gap between perp and spot price',
        'Exchanges automatically convert them into gold every 30 days',
        'They reset their price to $1.00 at midnight UTC',
      ],
      answer: 1,
      explain:
        'When perps trade above spot, positive funding makes longs pay shorts; when perps trade below spot, negative funding makes shorts pay longs, continually pulling perp price back toward spot.',
    },
    {
      q: 'Approximately what adverse percentage move will liquidate a 10x leveraged position (before fees)?',
      options: ['~1% move', '~9%–10% move', '~50% move', '~90% move'],
      answer: 1,
      explain:
        'At 10x leverage you only put up 10% collateral, so an adverse move of roughly 8.5%–10% (factoring in maintenance margin) wipes out your collateral and triggers forced liquidation.',
    },
    {
      q: 'What is the critical risk difference between Isolated Margin and Cross Margin?',
      options: [
        'Isolated Margin allows unlimited negative balances while Cross Margin does not',
        'Isolated Margin limits a trade’s loss to the collateral assigned to that single position, whereas Cross Margin puts your entire account balance at risk to back an open loss',
        'Cross Margin charges zero interest or funding fees',
        'Isolated Margin is only available on Treasury bills',
      ],
      answer: 1,
      explain:
        'Isolated margin walls off risk to one trade; Cross margin shares your full account balance as collateral, which can drain your entire account if a single losing trade runs away.',
    },
    {
      q: 'Price drops sharply while Open Interest ALSO drops sharply. What does that combination typically indicate?',
      options: [
        'A long liquidation flush where existing leveraged longs are being closed or forcibly liquidated',
        'Thousands of brand-new unleveraged investors buying for the first time',
        'A dividend payout',
        'Zero market participation',
      ],
      answer: 0,
      explain:
        'Falling price paired with falling Open Interest indicates existing long positions are exiting or getting forcibly liquidated.',
    },
    {
      q: 'Why can a 3x daily-reset leveraged ETF lose significant money over several months even if its underlying index finishes completely flat?',
      options: [
        'Because daily compounding of large up-and-down swings creates mathematical volatility decay (plus fees and financing costs)',
        'Because ETFs are legally banned from holding stocks overnight',
        'Because dividends are subtracted from 3x ETFs',
        'Because 3x ETFs only move on Mondays',
      ],
      answer: 0,
      explain:
        'Daily leveraged resets magnify drawdowns disproportionately during choppy back-and-forth swings (volatility drag).',
    },
  ],
};

export const COURSE_8: Course = {
  slug: 'portfolio-mastery',
  stage: 8,
  title: 'Be Your Own Financial Advisor: Diversification & Lifetime Strategy',
  shortTitle: 'Be Your Own Advisor',
  level: 'pro',
  color: '#2ec4b6',
  tagline: 'Assemble everything into a resilient, tax-smart, low-fee portfolio you can run confidently for life.',
  description:
    'This is the capstone course designed for anyone with significant savings who wants to invest confidently and safely without surrendering 1% a year to an AUM advisor. Master true cross-asset diversification, battle-tested portfolio blueprints, rebalancing discipline, tax-location strategy, and your own one-page Investment Policy Statement.',
  outcomes: [
    'Use asset correlation—not just owning 20 similar tickers—to genuinely reduce portfolio drawdowns',
    'Select and customize proven core blueprints (3-Fund, Core-Satellite, All-Weather) for your age and risk tolerance',
    'Rebalance mechanically to "buy low, sell high" automatically and stay calm through 30%+ bear markets',
    'Optimize taxes using asset location, long-term capital gains rules, wash-sale awareness, and tax-loss harvesting',
    'Write your personal one-page Investment Policy Statement (IPS) and know the exact moments when hiring a flat-fee fiduciary CFP IS worthwhile',
  ],
  lessons: [
    {
      slug: 'asset-allocation-and-correlation',
      title: 'Asset Allocation & True Correlation: Why Diversification Works',
      summary:
        'Why owning 15 tech stocks is NOT diversification, how correlation coefficients (−1 to +1) control portfolio drawdowns, and why asset allocation drives ~90% of risk.',
      minutes: 8,
      keyTakeaways: [
        'Asset allocation—the split between equities, high-quality bonds/cash, and optional real assets/alternatives—explains the vast majority of a portfolio’s long-term volatility and drawdown behavior.',
        'True diversification requires combining assets with low or negative correlation (correlation closer to 0 or negative), not collecting ten tickers that all crash on the same afternoon.',
        'Owning VOO + QQQ + AAPL + MSFT + NVDA feels diversified on screen, yet all five are heavily correlated U.S. mega-cap tech exposures.',
        'Adding high-quality bonds, international stocks, cash/T-Bills, or modest gold measurably shrinks maximum drawdowns while keeping strong long-term compound returns.',
      ],
      sections: [
        {
          heading: 'Diworsification vs. True Diversification',
          body: [
            'Many self-directed investors open a brokerage account and buy 15 different stocks and 6 overlapping ETFs—yet when a recession or tech selloff arrives, every single line turns deep red together. That is false diversification.',
            'True diversification pairs distinct economic engines that thrive in different environments: stocks thrive in growth/disinflation; short-term T-Bills and high-quality Treasuries shine in deflationary crashes and recessions; TIPS and gold cushion inflationary shocks; international equities hedge single-country stagnation.',
          ],
        },
        {
          heading: 'Reading Asset Correlation (−1.0 to +1.0)',
          body: [
            'Correlation measures how tightly two assets move together: +1.00 means they move in lockstep; 0.00 means independent movement; −1.00 means exact opposites. You do not need negative correlation to benefit—even combining positive-return assets with correlations between 0.0 and +0.5 smooths your wealth curve meaningfully.',
          ],
          table: {
            caption: 'Typical long-run relationships across core asset sleeves',
            headers: ['Asset Sleeve', 'Primary Economic Driver', 'Typical Role in Portfolio', 'Historical Correlation to U.S. Stocks'],
            rows: [
              ['U.S. Broad Stocks (VTI / VOO)', 'Corporate profit growth', 'Primary long-term wealth compounding engine', '1.00 (Benchmark)'],
              ['International Stocks (VXUS)', 'Global GDP & non-USD currencies', 'Eliminates single-country home bias', 'High (~0.75 – 0.85), diverges over decades'],
              ['U.S. Investment-Grade Bonds (BND / Treasuries)', 'Interest rates & safety demand', 'Income & recession shock absorber', 'Low / variable (−0.30 to +0.40)'],
              ['Short-Term T-Bills / Cash (SGOV)', 'Fed short-term policy rate', 'Zero-drawdown dry powder & liquidity', 'Near 0.00'],
              ['Physical Gold (IAU / GLD)', 'Real yields, USD, crisis hedging', 'Inflation / monetary tail-risk ballast', 'Very low (~0.00 to +0.15)'],
              ['Bitcoin (BTC / IBIT)', 'Global liquidity & digital scarcity', 'Optional high-volatility asymmetric satellite', 'Variable (~0.20 to +0.60 in risk-off shocks)'],
            ],
          },
          callout: {
            type: 'tip',
            title: 'Test Real Correlations Before You Build',
            text: 'Use Market Check’s Compare tool (/compare/) to inspect side-by-side return curves, volatility, correlation, and maximum drawdowns between any two ETFs, stocks, gold, or Bitcoin.',
          },
        },
        {
          heading: 'Risk Capacity vs. Risk Tolerance',
          body: [
            'Risk Capacity is mathematical: a 30-year-old with a stable income, 6-month emergency fund, and 30-year horizon has huge capacity to endure a 40% stock drop. Risk Tolerance is emotional: if seeing your $100,000 drop to $65,000 will make you lose sleep and sell everything at the bottom, you need a more balanced stock/bond split regardless of your age.',
            'The "best" allocation is never the one that looks smartest on a backtest—it is the highest-growth allocation you can hold without flinching during a nasty 18-month bear market.',
          ],
        },
      ],
      practice: [
        {
          label: 'Run Side-by-Side Correlation & Drawdown Checks',
          href: '/compare/',
          note: 'Compare SPY, QQQ, TLT, GLD, and BTC across real historical windows.',
        },
      ],
      sources: ['sec-asset-alloc', 'bogleheads', 'mit-ocw', 'cfa-ips'],
    },
    {
      slug: 'proven-portfolio-blueprints',
      title: 'Proven Portfolio Blueprints: 3-Fund, Core-Satellite & All-Weather',
      summary:
        'Concrete, transparent, ultra-low-cost portfolio architectures used by millions of self-directed investors—with exact example weights across risk profiles.',
      minutes: 9,
      keyTakeaways: [
        'Simplicity wins: a 3-Fund Portfolio (U.S. Total Stock + International Total Stock + Total Bond Market) owns over 15,000 global stocks and bonds for ~0.04% a year and beats ~85%+ of complex active portfolios.',
        'Core-Satellite puts 80%–95% of your money in boring, diversified index funds ("Core") and caps high-conviction individual stocks, gold, or crypto inside a strict 5%–20% ("Satellite") bucket.',
        'Target-Date Index Funds (like Vanguard or Fidelity Freedom Index) automate global diversification and gradual bond gliding inside one single ticker if you want zero maintenance.',
        'Never copy an exact percentage blindly—adapt your stock/bond ratio to your time horizon and ability to tolerate drawdowns.',
      ],
      sections: [
        {
          heading: 'Blueprint 1: The Bogleheads Three-Fund Portfolio',
          body: [
            'Built around Vanguard founder Jack Bogle’s principles, the Three-Fund Portfolio is the gold standard of DIY investing. With just three ultra-low-cost ETFs—for example, VTI (Total U.S. Stock Market), VXUS (Total International Stock Market), and BND (Total U.S. Bond Market)—you own virtually every public company on Earth plus investment-grade bonds, with near-zero fees, zero manager risk, and effortless annual rebalancing.',
          ],
          table: {
            caption: 'Illustrative Three-Fund allocations by investor profile (educational examples, not personal advice)',
            headers: ['Profile', 'U.S. Total Stock (e.g., VTI)', 'Int’l Stock (e.g., VXUS)', 'Bonds / T-Bills (e.g., BND/SGOV)', 'Typical Historical Worst Drawdown'],
            rows: [
              ['Aggressive Growth (15+ yr horizon)', '65%', '25%', '10%', 'Severe (~−40% to −50%)'],
              ['Classic Balanced (7–15 yr horizon)', '50%', '20%', '30%', 'Moderate (~−25% to −35%)'],
              ['Conservative / Near-Retirement', '35%', '15%', '50%', 'Milder (~−15% to −22%)'],
            ],
          },
        },
        {
          heading: 'Blueprint 2: Core-Satellite (For Investors Who Want Individual Stocks, Gold or Crypto)',
          body: [
            'What if you love researching AI companies, want a 5% gold hedge, or believe deeply in Bitcoin—yet still want ironclad financial safety? Use a Core-Satellite structure:',
          ],
          bullets: [
            'Core Sleeve (80% – 90% of portfolio): Low-cost diversified global index ETFs + high-quality bonds/Treasuries. This sleeve alone guarantees your long-term financial independence stays on track.',
            'Satellite Sleeve (10% – 20% max, with no single stock/coin > 5%): High-conviction individual stocks, sector ETFs, physical gold (IAU/GLDM), or Spot Bitcoin/Ethereum (IBIT/ETHA).',
            'Hard rule: if a satellite position triples and swells from 5% to 15%, trim profits back toward your target and funnel them into your rock-solid Core.',
          ],
        },
        {
          heading: 'Blueprint 3: All-Weather / Inflation-Resilient Portfolio',
          body: [
            'Inspired by institutional risk-parity frameworks (popularized by Bridgewater’s All-Weather concept), this style spreads risk across four macro seasons—growth, recession, inflation, and deflation—by pairing broad stocks (e.g., 40%–50%), intermediate/long Treasuries & TIPS (35%–45%), and gold/commodities (10%–15%). It gives up some upside in booming bull markets in exchange for noticeably calmer rides during inflationary or recessionary shocks.',
          ],
          callout: {
            type: 'tip',
            title: 'The 1-Fund Zero-Maintenance Option',
            text: 'If you want the simplest possible global equity portfolio in one ticket, VT (Vanguard Total World Stock ETF) holds ~9,500 U.S. and international stocks automatically weighted by global market cap for 0.07%/yr. Pair VT with BND or T-Bills to dial in your exact risk level in two tickers total.',
          },
        },
        {
          heading: 'Avoiding Hidden Overlap When Mixing ETFs',
          body: [
            'Before finalizing your lineup, inspect your total portfolio weights in one view. Ensure that every ticker plays a clear, distinct job—if you cannot explain in one sentence why an ETF is in your portfolio, simplify it away.',
          ],
        },
      ],
      practice: [
        {
          label: 'Build & Review Your Portfolio Allocation',
          href: '/portfolio/',
          note: 'Enter your real or planned holdings privately in your browser to see exact weights.',
        },
      ],
      sources: ['bogleheads', 'sec-asset-alloc', 'spiva', 'cfa-ips'],
    },
    {
      slug: 'rebalancing-and-surviving-crashes',
      title: 'Rebalancing, Drawdown Math & Staying Calm in Crashes',
      summary:
        'How scheduled rebalancing forces you to buy low and sell high automatically, what real bear markets feel like, and your pre-written crash survival protocol.',
      minutes: 8,
      keyTakeaways: [
        'Rebalancing means restoring your portfolio back to its target percentages when markets drift—automatically trimming assets that soared and buying assets that went on sale.',
        'You do not need to rebalance weekly: once or twice a year on a fixed calendar date, OR whenever any sleeve drifts by ±5 percentage points (5/25 threshold bands), captures nearly all the benefit with minimal taxes.',
        'In taxable accounts, rebalance first with NEW cash deposits and reinvested dividends so you avoid triggering unnecessary capital gains taxes.',
        'Expect a 10% correction roughly every 1–2 years and a 20%–35%+ bear market once every 5–7 years—they are the normal entry fee for long-term equity returns, not signs the system is broken.',
      ],
      sections: [
        {
          heading: 'How Rebalancing Enforces "Buy Low, Sell High" Automatically',
          body: [
            'Suppose your target is 70% Stocks / 30% Bonds on a $100,000 portfolio ($70k stocks, $30k bonds). A sharp bear market drops stocks 30% while Treasuries hold steady. Your portfolio is now $79,000 ($49k stocks = 62%, $30k bonds = 38%).',
            'Rebalancing mechanically shifts ~$6,300 from bonds (which held up high) into stocks (which are 30% cheaper) to restore 70/30. When stocks eventually recover, you own MORE shares than you started with and bounce back faster. In raging bull markets, rebalancing does the reverse—trimming euphoric stocks before the next downturn.',
          ],
        },
        {
          heading: 'Three Clean Rebalancing Methods',
          body: [
            'Pick ONE rule in advance and write it into your plan so you never guess based on scary news:',
          ],
          table: {
            caption: 'Comparing simple, effective rebalancing schedules',
            headers: ['Method', 'How It Works', 'Best For'],
            rows: [
              ['Cash-Flow Rebalancing', 'Direct all new monthly deposits & dividends into whichever sleeve is below target', 'Taxable accounts during working years (zero capital gains triggered)'],
              ['Annual / Semi-Annual Calendar', 'Rebalance on fixed date (e.g., January 15 & July 15)', 'IRAs / 401(k)s where trades have zero tax cost'],
              ['5% Drift Bands', 'Rebalance only when any major sleeve drifts ±5% from target (e.g., 70% hits 75% or 65%)', 'Volatile sleeves like crypto/gold—captures extreme spikes & dips'],
            ],
          },
        },
        {
          heading: 'Your Crash Survival Playbook',
          body: [
            'During a −30% bear market, financial media will broadcast confident experts predicting another −50% collapse. Remember that every single bear market in U.S. history looked like "this time is different" in real time—1974, 1987, 2000, 2008, March 2020, 2022—and every single one eventually recovered to new highs for diversified index investors.',
          ],
          bullets: [
            'Check your emergency fund first—confirm your next 6 months of bills are safe in cash.',
            'Do NOT sell diversified index funds after a big drop; paper losses only become permanent when you sell.',
            'Keep automated paycheck contributions running so every deposit buys more shares per dollar.',
            'Rebalance calmly according to your pre-written bands, then close the brokerage app.',
          ],
          callout: {
            type: 'rule',
            title: 'The Sequence-of-Returns Warning Near Retirement',
            text: 'A 35% crash at age 32 is a gift because you are still buying shares cheaply. A 35% crash the year you retire and start withdrawing 4% per year can permanently damage a 100%-stock portfolio. That is why holding 3–5 years of spending in safe bonds/T-Bills ("a bond tent") becomes critical as you approach retirement.',
          },
        },
      ],
      practice: [
        {
          label: 'Set Calm Price Alerts Instead of Refreshing All Day',
          href: '/portfolio/',
          note: 'Use browser-local price alerts so you check markets on your terms.',
        },
      ],
      sources: ['sec-asset-alloc', 'bogleheads', 'vanguard-dca'],
    },
    {
      slug: 'tax-smart-investing-basics',
      title: 'Tax-Smart Investing: Asset Location, Capital Gains & Wash Sales',
      summary:
        'Keep far more of what you earn legally: short-term vs. long-term capital gains rates, tax-efficient asset location, the 30-day Wash-Sale Rule, and Tax-Loss Harvesting.',
      minutes: 9,
      keyTakeaways: [
        'In U.S. taxable accounts, selling a winning asset held ≤ 1 year triggers Short-Term Capital Gains taxed at ordinary income rates (up to 37%); holding > 1 year qualifies for much lower Long-Term Capital Gains rates (0%, 15%, or 20%).',
        'Asset Location puts tax-inefficient income generators (taxable bonds, REITs, high-turnover funds) inside tax-advantaged accounts (401k/IRA) and tax-efficient broad stock index ETFs inside taxable brokerage accounts.',
        'Tax-Loss Harvesting sells a losing position in a taxable account to offset capital gains (plus up to $3,000/yr of ordinary income) while immediately switching into a similar—but NOT "substantially identical"—ETF to stay invested.',
        'The IRS Wash-Sale Rule disallows a tax loss if you buy the same or a substantially identical security within 30 days BEFORE or AFTER the sale (across ALL accounts, including IRAs).',
      ],
      sections: [
        {
          heading: 'The One-Year Clock That Saves Thousands in Taxes',
          body: [
            'Frequent short-term trading is doubly expensive: you pay bid-ask spreads AND you hand the IRS your highest marginal tax bracket on every win. Waiting just 366 days (more than one year from purchase date) drops your federal tax rate dramatically—for many middle-income households, all the way down to 0% or 15%.',
            'When selling partial shares in a taxable brokerage account, enable Specific Identification (SpecID) cost-basis accounting rather than default FIFO ("First In, First Out"), so you can intentionally sell your highest-cost or long-term tax lots first to minimize the tax bill.',
          ],
        },
        {
          heading: 'Asset Location: Putting the Right Asset in the Right Account',
          body: [
            'Asset Allocation decides WHAT you own; Asset Location decides WHERE you hold each piece to minimize lifetime tax drag:',
          ],
          table: {
            caption: 'General U.S. Asset Location guidelines (verify with a CPA for your bracket)',
            headers: ['Account Type', 'Tax Rule', 'Best Assets to Hold Here'],
            rows: [
              ['Roth IRA / Roth 401(k) / HSA', '100% tax-free growth & qualified withdrawals', 'Highest expected long-term growth assets (broad equities, small-cap, or Spot BTC ETF if held)'],
              ['Traditional 401(k) / Traditional IRA', 'Tax-deferred; withdrawals taxed as ordinary income', 'Tax-inefficient income assets: bond funds (BND), REITs, active funds'],
              ['Taxable Brokerage Account', 'Long-term cap gains (0%/15%/20%) + qualified dividends; step-up basis at death', 'Ultra-tax-efficient broad stock ETFs (VTI, VOO, VXUS), U.S. Treasuries (state-tax exempt), or Munis (top tax brackets)'],
            ],
          },
        },
        {
          heading: 'Tax-Loss Harvesting & the 30-Day Wash-Sale Rule',
          body: [
            'Even bear markets have a silver lining in taxable accounts. Suppose you bought $20,000 of VOO (S&P 500) and a market dip pulls it to $16,000 (−$4,000 paper loss). You can sell VOO, realize the $4,000 capital loss for tax purposes, and immediately buy $16,000 of VTI (Total U.S. Stock Market, tracking a different index: CRSP U.S. Total Market instead of S&P 500).',
            'You stay 100% invested for the rebound, capture a $4,000 tax deduction to offset gains or up to $3,000 of ordinary income per year (with unused losses carrying forward indefinitely), and steer clear of the IRS 30-day Wash-Sale Rule.',
          ],
          callout: {
            type: 'warning',
            title: 'Watch Automatic Dividend Reinvestment (DRIP) Around Wash Sales',
            text: 'The Wash-Sale window spans 61 days total: 30 days BEFORE the sale, the sale day, and 30 days AFTER—and applies across your taxable account, your IRA, and your spouse’s accounts. Turn off DRIP on a position if you plan to harvest a loss on it.',
          },
        },
        {
          heading: 'Crypto & Wash-Sale Caution',
          body: [
            'Every crypto-to-crypto swap (such as trading ETH for SOL or USDC) is a taxable disposal event in the U.S.—not just cashing out to your bank account! Keep clean transaction logs or use a dedicated crypto tax tracker, and stay aware that U.S. tax legislation around crypto reporting (Form 1099-DA) and wash-sale rules continues to evolve.',
          ],
        },
      ],
      practice: [
        {
          label: 'Export Your Portfolio CSV for Clean Recordkeeping',
          href: '/portfolio/',
          note: 'Keep local backups of your cost basis and holding weights.',
        },
      ],
      sources: ['irs-capgains', 'irs-ira', 'bogleheads'],
    },
    {
      slug: 'writing-your-ips-and-diy-checklist',
      title: 'Writing Your Investment Policy Statement (IPS) & DIY Advisor Checklist',
      summary:
        'Put everything together: how to write a 1-page Investment Policy Statement like institutional endowments, run a 30-minute quarterly checkup, and know when a flat-fee fiduciary IS worth hiring.',
      minutes: 9,
      keyTakeaways: [
        'An Investment Policy Statement (IPS) is your personal written constitution—drafted while markets are calm—specifying your goals, target asset allocation, rebalancing bands, and strict "never do" rules.',
        'Running a clean DIY index portfolio takes roughly 30 minutes per quarter—saving $100,000 to $300,000+ in lifetime 1% AUM advisor fees on a growing six- or seven-figure portfolio.',
        'If you ever face complex estate planning, equity-compensation taxes (ISOs/RSUs), business exits, or retirement withdrawal sequencing, hire an advice-only / hourly Fee-Only Fiduciary CFP®—paying a transparent flat fee rather than 1% of your net worth every year forever.',
        'Congratulations: by mastering foundations, valuation, bonds, crypto, charts, options, leverage mechanics, and asset allocation, you now possess a complete, institutional-grade investing toolkit.',
      ],
      sections: [
        {
          heading: 'Your One-Page Investment Policy Statement (IPS) Template',
          body: [
            'Every university endowment and pension fund operates under a written IPS so trustees never make panicked decisions during a crisis. Copy these six sections into a single document and review it once a year:',
          ],
          table: {
            caption: 'The 6-part Personal Investment Policy Statement (IPS)',
            headers: ['IPS Section', 'What to Write Down Clearly'],
            rows: [
              ['1. Mission & Time Horizon', 'e.g., "Grow long-term retirement & financial-independence capital over a 20-year horizon while keeping 6 months of expenses in liquid T-Bills."'],
              ['2. Target Asset Allocation', 'Exact percentages summing to 100% (e.g., 55% U.S. Total Stock, 20% Int’l Stock, 20% Bonds/Treasuries, 5% Gold/BTC satellite).'],
              ['3. Permitted Vehicles & Fee Cap', 'Low-cost broad index ETFs (≤ 0.15% ER), U.S. Treasuries, max 5% per individual stock/crypto, zero high-load funds or 3x daily ETFs.'],
              ['4. Contribution & Deployment Rule', 'Auto-invest $X on the 1st of every month regardless of headlines; deploy windfalls via lump-sum or fixed 3–6 month schedule.'],
              ['5. Rebalancing Rule', 'Rebalance with new cash monthly; full rebalance annually on Jan 15 or when any sleeve drifts ±5% from target.'],
              ['6. Behavioral Guardrails', '48-hour waiting rule before any non-IPS change; never sell core index funds during a >15% market drop; zero margin/naked options.'],
            ],
          },
        },
        {
          heading: 'The 30-Minute Quarterly Self-Directed Review',
          body: [
            'Being your own financial advisor does NOT mean staring at red and green ticks all day. Four times a year, run one calm 30-minute checklist:',
          ],
          bullets: [
            'Verify emergency fund still covers 3–6 months of current expenses and earns competitive yield.',
            'Compare actual portfolio weights against your IPS targets—rebalance only if a band is crossed.',
            'Check expense ratios and cash sweep balances so idle dividends are not sitting uninvested at 0.01%.',
            'Scan once a year in November/December for any tax-loss harvesting opportunities or retirement contribution room remaining before Dec 31.',
          ],
        },
        {
          heading: 'When Hiring a Financial Advisor ACTUALLY Makes Sense—and How to Choose One',
          body: [
            'DIY investing easily handles 90% of wealth building, saving you a fortune in 1% AUM fees. However, specific complex life events—selling a business, navigating startup stock options (ISOs/AMT), coordinating Social Security & Roth conversion ladders, special-needs trusts, or managing a sudden seven-figure inheritance—genuinely benefit from expert advice.',
            'When you want advice, insist on three words: Fee-Only Fiduciary CFP® (findable via NAPFA, XY Planning Network, or Garrett Planning Network). Ask for an hourly or flat project fee ($1,500–$4,000 for a full plan review) instead of surrendering 1% of your portfolio every single year forever. And always confirm in writing that they act as a fiduciary 100% of the time and earn zero commissions from products they recommend.',
          ],
          callout: {
            type: 'tip',
            title: 'Educational Reminder',
            text: 'Everything in the Market Check Investing Academy is independent educational information—not personalized financial, tax, or legal advice. Always adapt principles to your personal income stability, family obligations, debt, and local tax law.',
          },
        },
        {
          heading: 'Ready for the Final Capstone Exam?',
          body: [
            'You have covered the full journey—from protecting your first $10,000 and reading SEC filings to Treasury yields, Layer 1/Layer 2 crypto, candlesticks, option Greeks, perpetual swaps, and building your own IPS. Take the Course 8 quiz and the 12-question Investing Academy Capstone Exam to lock in everything you learned.',
          ],
        },
      ],
      practice: [
        {
          label: 'Take the 12-Question Final Capstone Exam',
          href: '/learn/quiz/capstone/',
          note: 'Test your full Beginner-to-Pro mastery across all 8 courses.',
        },
        {
          label: 'Track Your Real Portfolio Privately on Market Check',
          href: '/portfolio/',
          note: 'Monitor allocation, alerts, and live P&L with zero account needed.',
        },
      ],
      sources: ['cfa-ips', 'cfp-fiduciary', 'bogleheads', 'sec-asset-alloc', 'sec-fees'],
    },
  ],
};

export const QUIZ_8: CourseQuiz = {
  slug: 'portfolio-mastery',
  courseSlug: 'portfolio-mastery',
  title: 'Portfolio Mastery & DIY Advisor Quiz',
  level: 'pro',
  description:
    'Test your mastery of asset correlation, core portfolio blueprints, rebalancing discipline, tax location, wash-sale rules, and Investment Policy Statements.',
  questions: [
    {
      q: 'Why does holding 10 different U.S. mega-cap tech stocks fail to provide true portfolio diversification?',
      options: [
        'Because tech stocks cannot be held in a brokerage account',
        'Because they share very high positive correlation and respond to the same economic and interest-rate shocks together',
        'Because tech stocks never pay dividends',
        'Because 10 stocks is too many to track',
      ],
      answer: 1,
      explain:
        'True diversification combines distinct asset sleeves with low or modest correlation (e.g., global stocks, high-quality bonds/Treasuries, cash, or gold)—not many look-alike tickers.',
    },
    {
      q: 'What are the three core building blocks of the classic Bogleheads Three-Fund Portfolio?',
      options: [
        'Bitcoin, Ethereum, and Solana',
        'Total U.S. Stock Market, Total International Stock Market, and Total Bond Market index funds',
        '3x Leveraged Nasdaq, Crude Oil Futures, and Weekly Call Options',
        'Checking account, Savings account, and Gold bars',
      ],
      answer: 1,
      explain:
        'Combining Total U.S. Stocks (e.g., VTI), Total International Stocks (VXUS), and Total Investment-Grade Bonds (BND) gives global diversification for roughly 0.04%/yr.',
    },
    {
      q: 'What is the most tax-efficient way to rebalance a growing taxable brokerage account?',
      options: [
        'Sell the entire portfolio to cash every Friday and re-buy on Monday',
        'Direct new cash deposits and dividends into whichever asset sleeve has drifted below its target weight',
        'Always sell your biggest long-term winner every month',
        'Never rebalance at all',
      ],
      answer: 1,
      explain:
        'Cash-flow rebalancing restores your target allocation without realizing taxable capital gains.',
    },
    {
      q: 'Under the IRS Wash-Sale Rule, if you sell VOO at a loss in a taxable account to harvest a tax deduction, what triggers a disallowed wash sale?',
      options: [
        'Buying a different broad index ETF like VTI that tracks a different index',
        'Buying VOO (or a substantially identical S&P 500 fund) within 30 days BEFORE or AFTER the sale—even inside your IRA or via automatic DRIP',
        'Waiting 45 days before buying VOO again',
        'Holding VOO for longer than one year',
      ],
      answer: 1,
      explain:
        'The 61-day Wash-Sale window (30 days before through 30 days after) applies across all your accounts, including IRAs and automatic dividend reinvestments.',
    },
    {
      q: 'In general U.S. Asset Location strategy, where do tax-inefficient bond funds or REITs (which pay ordinary-income distributions) typically fit best?',
      options: [
        'Inside a tax-advantaged account like a Traditional 401(k) or IRA',
        'Only in a regular taxable checking account',
        'Inside a crypto hardware wallet',
        'Asset location never affects after-tax wealth',
      ],
      answer: 0,
      explain:
        'Sheltering ordinary-income bond interest and REIT distributions inside tax-advantaged retirement accounts minimizes annual tax drag.',
    },
    {
      q: 'If you decide you want professional help for a complex tax or estate question, which advisor compensation model minimizes conflicts of interest and avoids lifelong 1% wealth drag?',
      options: [
        'A commission-based broker earning upfront 5.75% sales loads',
        'A Fee-Only Fiduciary CFP® charging a transparent flat project or hourly fee',
        'An anonymous social-media group charging 20% of profits upfront',
        'A 1.50% annual AUM advisor using 1.2% active mutual funds',
      ],
      answer: 1,
      explain:
        'An hourly or flat-fee Fee-Only Fiduciary is legally obligated to act in your best interest, earns zero product commissions, and avoids compounding a 1% AUM fee against your net worth forever.',
    },
  ],
};

export const CAPSTONE_EXAM: CourseQuiz = {
  slug: 'capstone',
  title: 'Investing Academy Final Capstone Exam',
  level: 'pro',
  description:
    'The comprehensive 12-question Beginner-to-Pro assessment spanning all 8 courses: foundations, valuation, bonds, crypto, technical analysis, options, futures/perps, and portfolio strategy. Score 75%+ to pass.',
  questions: [
    {
      q: 'Over 30 years on a $100,000 portfolio earning 7% gross, roughly how much of your ending wealth is consumed by a 1.00% annual AUM fee compared to a 0.03% index portfolio?',
      options: ['Exactly 1% (~$1,000)', 'About 5% (~$35,000)', 'Nearly 25% (~$180,000+)', 'Zero—fees do not compound'],
      answer: 2,
      explain:
        'Ongoing annual fees compound against your balance every single year, consuming roughly a quarter of ending wealth over 30 years.',
    },
    {
      q: 'Two companies both trade at $50 per share. Company A has 100M shares and $0 debt; Company B has 1B shares and $20B net debt. Which statement is true?',
      options: [
        'Both companies cost the same because both trade at $50',
        'Company A’s Market Cap is $5B while Company B’s Market Cap is $50B and Enterprise Value is $70B',
        'Company A is 10x larger than Company B',
        'Debt reduces Enterprise Value below Market Cap',
      ],
      answer: 1,
      explain:
        'Market Cap = Price × Shares ($5B vs. $50B), and Enterprise Value adds net debt ($50B + $20B = $70B).',
    },
    {
      q: 'When the 10-Year U.S. Treasury yield jumps sharply from 3.5% to 4.5%, what typically happens to an existing 20-year Treasury bond ETF (duration ~16 years)?',
      options: [
        'Its price jumps roughly +16%',
        'Its price falls roughly −16%',
        'Its price stays fixed at $100',
        'Its coupon doubles automatically',
      ],
      answer: 1,
      explain:
        'Bond prices move inversely to yields scaled by duration: −16 × (+1%) ≈ −16%.',
    },
    {
      q: 'Why do Ethereum Layer 2 rollups (Arbitrum, Optimism, Base) exist alongside Ethereum Layer 1?',
      options: [
        'To mine Bitcoin faster',
        'To execute fast, penny-cheap transactions off-chain while anchoring cryptographic settlement security to Ethereum Layer 1',
        'To eliminate smart contracts',
        'To guarantee FDIC insurance on crypto balances',
      ],
      answer: 1,
      explain:
        'L2 rollups scale throughput and slash gas fees while inheriting Ethereum L1’s decentralized security.',
    },
    {
      q: 'An altcoin shows a $100M Circulating Market Cap and a $2.0B Fully Diluted Valuation (FDV). What is the single biggest tokenomics risk?',
      options: [
        'The token has zero supply left to mine',
        '95% of total supply is still locked and will create heavy dilution/selling pressure as it unlocks',
        'The token is over-collateralized by U.S. Treasuries',
        'The token is too large to trade on exchanges',
      ],
      answer: 1,
      explain:
        'Only 5% of total supply is circulating today; unlocking the remaining 95% requires massive fresh capital just to keep price flat.',
    },
    {
      q: 'On a stock chart, price breaks above a 6-month horizontal resistance ceiling on 2.5x average volume, closes near the high, and later pulls back to hold that old ceiling. What technical concept is this?',
      options: [
        'Death Cross',
        'Support/Resistance Polarity Flip confirmed by volume',
        'Bearish divergence',
        'Contango roll drag',
      ],
      answer: 1,
      explain:
        'High-volume breakouts that hold the former resistance ceiling as new support illustrate the classic Polarity Principle.',
    },
    {
      q: 'You buy an Out-of-the-Money Call option 2 days before earnings with Implied Volatility at a 52-week high. Earnings are mildly positive and the stock rises +2% (versus a ±7% expected move). Why does your Call likely drop sharply?',
      options: [
        'Because Theta and Earnings IV Crush wipe out extrinsic value faster than Delta gains from the +2% move',
        'Because Calls lose money whenever a stock rises',
        'Because stock splits happen on earnings day',
        'Because options cannot be sold after earnings',
      ],
      answer: 0,
      explain:
        'When actual movement is smaller than the priced-in expected move, the post-earnings collapse in Implied Volatility crushes extrinsic premium.',
    },
    {
      q: 'What makes a Covered Call + Cash-Secured Put fundamentally safer than selling naked Calls?',
      options: [
        'Covered calls and cash-secured puts have 0% risk of losing money',
        'Naked short Calls carry theoretically unlimited upside loss, whereas covered calls are backed by owned shares and cash-secured puts are backed by full cash',
        'Naked calls are exempt from margin',
        'Covered calls have infinite upside',
      ],
      answer: 1,
      explain:
        'Uncovered ("naked") short calls have unbounded loss potential because a stock can rise indefinitely, whereas covered/cash-secured positions are fully collateralized.',
    },
    {
      q: 'In crypto perpetual swaps, sustained high positive funding rates (e.g., +0.08% every 8 hours) mean:',
      options: [
        'Shorts are paying longs and everyone is terrified',
        'Longs are paying heavy periodic fees to shorts—signaling crowded bullish leverage vulnerable to a long liquidation flush',
        'The perpetual contract expires tomorrow morning',
        'Spot Bitcoin is trading 50% above perps',
      ],
      answer: 1,
      explain:
        'High positive funding indicates crowded leveraged longs paying shorts every 8 hours—both draining long margin and increasing flush risk.',
    },
    {
      q: 'Which statement about leverage and margin is mathematically TRUE?',
      options: [
        'A 20x leveraged trade requires roughly a 50% drop to be liquidated',
        'A 3x daily-reset ETF always delivers exactly 3x the multi-year return of its index',
        'A 20x leveraged trade can be 100% liquidated by a routine ~4%–4.5% adverse swing, and Cross Margin can drain the entire account balance',
        'Initial margin is always the maximum possible loss in regulated futures',
      ],
      answer: 2,
      explain:
        '20x leverage puts up just 5% collateral—leaving only ~4%–4.5% before maintenance liquidation—and Cross Margin exposes the entire account.',
    },
    {
      q: 'Holding a winning stock ETF in a U.S. taxable account for 13 months instead of 11 months before selling:',
      options: [
        'Increases your tax rate automatically',
        'Shifts the gain from ordinary-income Short-Term Capital Gains rates to lower Long-Term Capital Gains rates (0%/15%/20%)',
        'Triggers a Wash Sale',
        'Makes dividends non-qualified',
      ],
      answer: 1,
      explain:
        'Holding longer than 12 months qualifies realized profits for favorable long-term capital gains tax rates.',
    },
    {
      q: 'What is the primary purpose of writing a one-page Investment Policy Statement (IPS) BEFORE investing a large sum of money?',
      options: [
        'It is legally required by the SEC to open a brokerage account',
        'It commits you in advance—while calm—to your target allocation, fee cap, rebalancing rules, and crash behavior so emotions never hijack your wealth',
        'It guarantees positive returns every single calendar year',
        'It replaces the need for an emergency fund',
      ],
      answer: 1,
      explain:
        'A written IPS acts as your behavioral guardrail, keeping you disciplined through both euphoric bubbles and terrifying bear markets.',
    },
  ],
};
