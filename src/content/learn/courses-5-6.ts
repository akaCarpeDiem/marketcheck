/**
 * Stage 5 & Stage 6 of the Market Check Investing Academy:
 *   Course 5: Reading Charts & Technical Analysis
 *   Course 6: Options Trading Demystified
 */
import type { Course, CourseQuiz } from './types';

export const COURSE_5: Course = {
  slug: 'technical-analysis',
  stage: 5,
  title: 'Reading Charts & Technical Analysis',
  shortTitle: 'Charts & TA',
  level: 'intermediate',
  color: '#a78bfa',
  tagline: 'Read price action, trends, moving averages, volume, and momentum with discipline—not astrology.',
  description:
    'Technical analysis is not a crystal ball; it is a visual language for reading supply, demand, trend strength, and risk levels. Learn to read candlestick charts, mark real support and resistance, use the 50-day and 200-day moving averages, decode RSI, MACD, VWAP, and ATR, and combine charts with solid fundamentals.',
  outcomes: [
    'Read OHLC candlestick charts across daily, weekly, and intraday timeframes and spot market structure',
    'Identify horizontal support, resistance, breakouts, and fakeouts without drawing clutter',
    'Use 50-day and 200-day moving averages, EMAs, Golden Crosses, and Death Crosses properly',
    'Interpret volume confirmation alongside RSI, MACD, VWAP, and ATR volatility',
    'Know what Technical Analysis can and cannot do—and turn charts into objective risk management',
  ],
  lessons: [
    {
      slug: 'candlesticks-timeframes-market-structure',
      title: 'Candlestick Charts, Timeframes & Market Structure',
      summary:
        'How to read Open, High, Low, Close (OHLC) candlesticks, why wicks reveal rejected prices, and how higher highs and higher lows define every trend.',
      minutes: 8,
      keyTakeaways: [
        'Each candlestick compresses four prices into one visual bar: Open, High, Low, and Close (OHLC) for that chosen timeframe.',
        'Long upper or lower wicks (shadows) show where buyers or sellers aggressively rejected an extreme price before the candle closed.',
        'Market structure is simpler than complex patterns: uptrends make Higher Highs and Higher Lows (HH/HL); downtrends make Lower Highs and Lower Lows (LH/LL).',
        'Always read charts top-down—check the Weekly and Daily trend before zooming into 15-minute noise.',
      ],
      sections: [
        {
          heading: 'Anatomy of a Candlestick (OHLC)',
          body: [
            'Line charts only connect closing prices, hiding intraday battles between buyers and sellers. Candlestick charts—originating in 18th-century Japanese rice trading—show four exact numbers per period:',
          ],
          bullets: [
            'The Real Body spans between the Open and Close. Green (bullish) means price closed higher than it opened; Red (bearish) means it closed lower.',
            'The Upper Wick stretches from the top of the body to the highest traded price—a long upper wick warns that sellers stepped in and pushed price back down.',
            'The Lower Wick stretches from the bottom of the body to the lowest traded price—a long lower wick ("hammer" or rejection tail) shows buyers aggressively defended lower prices.',
            'A Doji (tiny body with wicks on both sides) signals indecision where buyers and sellers fought to a standstill.',
          ],
        },
        {
          heading: 'Matching Timeframe to Your Holding Horizon',
          body: [
            'One of the fastest ways beginners lose money with charts is checking 5-minute candles on a long-term investment. Zooming too close turns normal market noise into terrifying "crashes." Match your chart timeframe to your actual holding period:',
          ],
          table: {
            caption: 'Choosing the right chart timeframe for your strategy',
            headers: ['Investor / Trader Style', 'Primary Trend Chart', 'Execution / Entry Chart', 'Noise Level'],
            rows: [
              ['Long-term investor (Years)', 'Monthly & Weekly', 'Daily', 'Very low'],
              ['Position / Swing trader (Weeks–Months)', 'Weekly', 'Daily & 4-Hour', 'Low to moderate'],
              ['Short-term swing trader (Days)', 'Daily', '1-Hour & 4-Hour', 'Moderate'],
              ['Intraday trader (Minutes–Hours)', '1-Hour & Daily', '5-Minute & 15-Minute', 'Very high (dominated by algos)'],
            ],
          },
        },
        {
          heading: 'Reading Market Structure Before Any Indicator',
          body: [
            'Before adding a single indicator, trace the major swing peaks and troughs from left to right. As long as an asset keeps printing Higher Highs and Higher Lows, buyers remain in structural control and dips are usually pullbacks inside an uptrend. The moment price breaks below its previous swing low and fails to make a new high (a Break of Structure), trend control is shifting.',
          ],
          callout: {
            type: 'tip',
            title: 'The 5-Second Squint Test',
            text: 'Step back from your screen and squint at a 1-year daily chart. Is price moving from bottom-left to top-right (uptrend), top-left to bottom-right (downtrend), or bouncing sideways in a box (range)? Never overcomplicate an obvious trend.',
          },
        },
        {
          heading: 'Why Closing Prices Matter More Than Intraday Wicks',
          body: [
            'Algorithms routinely push prices briefly above a high or below a low mid-session to trigger stop-losses ("liquidity sweeps") before reversing. Waiting for the Daily or Weekly candle to actually close confirms whether institutions held the breakout.',
          ],
        },
      ],
      practice: [
        {
          label: 'Inspect Daily & Yearly Charts on SPY',
          href: '/asset/spy/',
          note: 'Switch across 1D, 1W, 1M, 3M, 1Y, and 5Y ranges to see multi-timeframe structure.',
        },
      ],
      sources: ['stockcharts-school', 'finra-investing'],
    },
    {
      slug: 'support-resistance-and-breakouts',
      title: 'Support, Resistance, Trendlines & Breakouts',
      summary:
        'Why markets remember prior price zones, how old resistance flips into new support, and how to separate genuine high-volume breakouts from bull traps.',
      minutes: 8,
      keyTakeaways: [
        'Support and resistance are price zones (not razor-thin single pennies) where buyers or sellers repeatedly stepped in with heavy volume.',
        'Polarity Principle: once price decisively breaks above major resistance, that old ceiling frequently flips into new floor support on the retest.',
        'Horizontal levels built on high volume and multiple touches are far more reliable than arbitrary diagonal trendlines.',
        'Breakouts accompanied by expanding volume (1.5x+ average daily volume) have far higher follow-through than low-volume drift breakouts.',
      ],
      sections: [
        {
          heading: 'Why Support and Resistance Actually Work: Human Memory & Order Flow',
          body: [
            'Support and resistance are not magic geometry—they reflect real human psychology and institutional resting orders. Imagine a stock stalls three times at $100 over six months. Sellers who missed selling near $100 set limit sell orders there; buyers who bought at $100 and sat underwater for months eagerly sell at $100 just to "get back to even." That concentrated supply creates Resistance.',
            'Conversely, Support forms where value buyers and institutions previously stepped in aggressively—remembering the price as a bargain and placing fresh limit buy orders if price revisits that zone.',
          ],
        },
        {
          heading: 'Polarity Flip: Resistance Becomes Support',
          body: [
            'When buying demand finally absorbs every seller at $100 and price surges to $112, everyone who sold at $100 feels regret and waits for a pullback to $100 to buy back in. Short sellers trapped at $100 scramble to cover at breakeven if price dips back to $100. That flips old resistance into fresh support—often offering a far cleaner risk/reward entry than chasing the vertical breakout candle.',
          ],
          callout: {
            type: 'example',
            title: 'Defining Risk Around a Key Level',
            text: 'Suppose a stock breaks out above $100 resistance and retests $101. Entering near $101 with an invalidation stop below $96 risks $5/share (~5%) to test upside toward $120 (+19%). Chasing the same stock at $114 with the same $96 invalidation risks $18/share (~16%) for almost no upside left.',
          },
        },
        {
          heading: 'Spotting Real Breakouts vs. Fakeouts (Bull Traps)',
          body: [
            'Many retail traders buy the exact instant price pokes 1% above a prior high—only to watch it slam straight back inside the range (a failed breakout or bull trap). Use four filters to improve breakout quality:',
          ],
          table: {
            caption: 'Healthy breakout checklist vs. high-risk fakeout warning signs',
            headers: ['Factor', 'High-Probability Breakout', 'Suspicious Fakeout'],
            rows: [
              ['Volume on breakout day', 'Strong surge (≥ 1.5x 20-day average)', 'Weak or below-average volume'],
              ['Candle close', 'Strong close near the high of the bar, clearly above zone', 'Long upper wick closing back inside old range'],
              ['Prior consolidation', 'Tight multi-week base ("volatility contraction")', 'Already stretched +25% straight up before hitting level'],
              ['Broader market regime', 'S&P 500 and sector ETF also in uptrends', 'Fighting a heavy market-wide downtrend'],
            ],
          },
        },
        {
          heading: 'Keep Your Charts Clean',
          body: [
            'If a chart looks like a spiderweb of 25 diagonal lines, none of them are meaningful. Mark only the 2 or 3 obvious horizontal zones visible on the Weekly and Daily charts—the ones every institutional desk is watching.',
          ],
        },
      ],
      practice: [
        {
          label: 'Check 52-Week Range & Key Levels on QQQ',
          href: '/asset/qqq/',
          note: 'Spot where current price sits relative to its 52-week high and low.',
        },
      ],
      sources: ['stockcharts-school', 'finra-orders'],
    },
    {
      slug: 'moving-averages-50-200-ema',
      title: 'Moving Averages: 50-Day, 200-Day, EMA & Crosses',
      summary:
        'Why institutional desks watch the 50-day and 200-day Simple Moving Averages, when to use faster EMAs, and how moving averages keep you on the right side of major trends.',
      minutes: 8,
      keyTakeaways: [
        'A Simple Moving Average (SMA) smooths daily noise by averaging closing prices over N trading days; an Exponential Moving Average (EMA) weights recent days more heavily so it reacts faster.',
        'The 200-Day SMA is Wall Street’s classic line separating long-term bull regimes (price above) from bear regimes (price below).',
        'The 50-Day SMA tracks intermediate institutional trend and often acts as dynamic pullback support in healthy uptrends.',
        'Golden Cross (50 SMA crosses above 200 SMA) and Death Cross (50 SMA crosses below 200 SMA) are lagging regime confirmations—never early reversal predictors.',
      ],
      sections: [
        {
          heading: 'SMA vs. EMA: Smoothing vs. Speed',
          body: [
            'A 50-day SMA adds up the past 50 closing prices and divides by 50. Every day carries identical weight, making the 50 SMA and 200 SMA clean, widely watched institutional benchmarks.',
            'An Exponential Moving Average (EMA)—popularly 9 EMA, 20/21 EMA, and 50 EMA—applies exponentially greater weight to the most recent closes. Swing traders favor the 21 EMA to ride fast momentum trends, while long-term investors lean on the 50 SMA and 200 SMA to filter big-picture regime shifts.',
          ],
        },
        {
          heading: 'The Four Moving Averages Worth Knowing',
          body: [
            'You only need a small, consistent set of moving averages—stacking ten lines creates analysis paralysis.',
          ],
          table: {
            caption: 'Standard moving averages and what institutions use them for',
            headers: ['Moving Average', 'Time Horizon', 'Primary Role'],
            rows: [
              ['20 / 21 EMA', '~1 trading month', 'Short-term momentum guide; dynamic support in strong runs'],
              ['50-Day SMA', '~1 quarter (10 weeks)', 'Intermediate institutional trend line & classic pullback zone'],
              ['200-Day SMA', '~1 trading year (40 weeks)', 'Major long-term bull vs. bear market dividing line'],
              ['200-Week SMA', '~4 years (weekly chart)', 'Generational deep-value support during major crashes (stocks & BTC)'],
            ],
          },
        },
        {
          heading: 'Mean Reversion: Avoiding Chasing Overextended Prices',
          body: [
            'Think of the 50-day and 200-day moving averages like rubber bands. When a stock or coin rockets 40%–60% above its 200-day SMA in a matter of weeks, it is statistically stretched—even in a bull market, price tends to either pull back toward the moving average or pause sideways until the average catches up.',
            'On Market Check’s asset pages, you can check at a glance how far an asset currently trades above or below its 50-day and 200-day averages before committing fresh capital.',
          ],
          callout: {
            type: 'warning',
            title: 'Moving Averages Fail in Sideways Markets',
            text: 'In choppy, trendless ranges, price slices back and forth across the 50-day and 200-day SMAs repeatedly ("whipsaws"). Always check the slope of the moving average: a flat horizontal 200 SMA means range-bound chop, not a strong trend.',
          },
        },
        {
          heading: 'Golden Cross & Death Cross in Context',
          body: [
            'Headlines love dramatic "Death Cross" alerts when the 50-day SMA crosses beneath the 200-day SMA. Remember that moving averages are mathematically backward-looking: by the time a Death Cross prints, the market has often already dropped 12%–20%. Treat crosses as broad risk-regime context, not panic sell triggers.',
          ],
        },
      ],
      practice: [
        {
          label: 'Inspect Live 50-Day & 200-Day Moving Averages on SPY',
          href: '/asset/spy/',
          note: 'Check live distance from 50D and 200D averages right on the asset card.',
        },
      ],
      sources: ['stockcharts-school', 'sp-indices'],
    },
    {
      slug: 'volume-rsi-macd-vwap-atr',
      title: 'Volume, Momentum & Volatility: RSI, MACD, VWAP & ATR',
      summary:
        'How to read the four most genuinely useful technical indicators without misreading "overbought" signals in strong bull trends.',
      minutes: 9,
      keyTakeaways: [
        'Volume is fuel: rising prices on expanding volume show institutional accumulation; rallies on shrinking volume warn of fragile demand.',
        'RSI (Relative Strength Index, 0–100) measures speed of recent gains vs. losses—in strong uptrends, RSI can stay "overbought" (>70) for weeks, so never short blindly just because RSI hits 70.',
        'VWAP (Volume-Weighted Average Price) shows the average dollar-weighted price paid by institutions today and is the premier intraday benchmark.',
        'ATR (Average True Range) measures pure volatility in dollars or percent—invaluable for setting realistic stop-loss distances and sizing positions.',
      ],
      sections: [
        {
          heading: 'Volume: The Only Indicator That Is Not Derived From Price',
          body: [
            'Almost every technical indicator (moving averages, RSI, MACD, Bollinger Bands) is just a mathematical remix of past prices. Volume is independent data: it counts how many shares or dollars actually changed hands.',
            'Institutional funds cannot hide their footprints when buying $500 million of stock. Look for heavy volume bars on up-days and breakouts ("accumulation") and lighter volume on calm pullbacks. Conversely, heavy red volume bars breaking below key moving averages ("distribution") warn that big money is heading for the exit.',
          ],
        },
        {
          heading: 'The Four Core Technical Indicators Explained Plainly',
          body: [
            'Rather than crowding your screen with 12 overlapping oscillators that all say the same thing, master four complementary tools—each measuring a distinct market dimension:',
          ],
          table: {
            caption: 'Four complementary indicators and how to use each responsibly',
            headers: ['Indicator', 'Measures', 'Standard Reading', 'Common Rookie Mistake'],
            rows: [
              ['RSI (14-period)', 'Momentum & speed (0–100)', '> 70 strong/stretched; < 30 weak/oversold; 50 midline', 'Selling/shorting a roaring bull market the instant RSI hits 70'],
              ['MACD (12, 26, 9)', 'Trend momentum & shifts', 'MACD line vs. Signal line & Histogram around zero', 'Trading every tiny crossover in a flat sideways market'],
              ['VWAP', 'Volume-weighted intraday average price', 'Above VWAP = buyers control session; below = sellers', 'Using daily VWAP for multi-month investing (use anchored VWAP instead)'],
              ['ATR (14-period)', 'Average daily high-to-low volatility range', 'e.g., ATR = $4.00 means typical daily swing is ~$4', 'Setting a $1 stop-loss on a stock whose normal daily ATR is $4 (guaranteed stop-out)'],
            ],
          },
        },
        {
          heading: 'Spotting Momentum Divergences',
          body: [
            'One of the cleaner uses of RSI or MACD is Divergence: when price makes a fresh new high, but RSI prints a noticeably lower peak (bearish divergence), momentum is quietly tiring beneath the surface. Conversely, bullish divergence occurs when price makes a marginal new low while RSI prints a higher low, signaling selling exhaustion.',
            'Divergence is a yellow caution flag—not an automatic trade trigger on its own. Wait for actual price structure (such as reclaiming a key level or breaking a swing low) to confirm.',
          ],
          callout: {
            type: 'example',
            title: 'Using ATR to Size Risk Properly',
            text: 'Suppose Stock A trades at $100 with a 14-day ATR of $2.00 (calm), while Stock B trades at $100 with an ATR of $8.00 (wild). Setting a 2x ATR stop puts Stock A’s stop at $96 (4% risk) and Stock B’s stop at $84 (16% risk). To risk the exact same $400 on both trades, you would buy 100 shares of Stock A ($10,000) or just 25 shares of Stock B ($2,500).',
          },
        },
        {
          heading: 'Avoid Indicator Multicollinearity',
          body: [
            'Putting RSI, Stochastic, CCI, and Williams %R on the same chart does not give you "four independent confirmations"—all four are momentum oscillators measuring almost identical math. Pick at most one trend tool (moving averages), one momentum tool (RSI or MACD), and volume/ATR.',
          ],
        },
      ],
      practice: [
        {
          label: 'Size Trades Safely With the Position Size Calculator',
          href: '/tools/',
          note: 'Enter your account value, max risk %, entry, and stop price to get exact share size.',
        },
      ],
      sources: ['stockcharts-school', 'finra-investing'],
    },
    {
      slug: 'what-ta-can-and-cannot-do',
      title: 'What Technical Analysis Can & Cannot Do',
      summary:
        'An honest, evidence-based view of Technical Analysis: why no chart pattern predicts the future with certainty, and how pros blend fundamentals with technical timing.',
      minutes: 7,
      keyTakeaways: [
        'Technical analysis does not predict the future—it manages probabilities, identifies trend regimes, and defines objective price points where your thesis is wrong.',
        'Charts cannot see sudden binary shocks: surprise FDA rejections, accounting fraud, overnight earnings misses, or geopolitical crises jump straight past every support line.',
        'The strongest self-directed workflow pairs Fundamentals ("What is worth owning?") with Technicals ("Is the trend healthy, or am I chasing a vertical spike?").',
        'Position sizing and risk-to-reward discipline matter far more than hunting for a 90%-win-rate indicator that does not exist.',
      ],
      sections: [
        {
          heading: 'Honest Truths About Technical Analysis',
          body: [
            'Online trading ads love showing cherry-picked screenshots of textbook "cup and handle" breakouts that doubled overnight. Academic studies show that simple mechanical chart patterns alone rarely beat a low-cost buy-and-hold index fund after trading spreads, slippage, and short-term capital gains taxes.',
            'Yet institutional hedge funds, systematic trend-followers, and disciplined portfolio managers still study price action every single day. Why? Because TA excels at two jobs: staying aligned with persistent multi-month trends and defining exact downside risk before you enter.',
          ],
        },
        {
          heading: 'Fundamentals vs. Technicals: Better Together',
          body: [
            'You do not have to join a tribal camp. Use each discipline for what it actually does best:',
          ],
          table: {
            caption: 'Combining Fundamental Analysis and Technical Analysis cleanly',
            headers: ['Question', 'Best Discipline', 'Practical Example'],
            rows: [
              ['Is this a durable, profitable business or sound ETF?', 'Fundamentals', 'Check 10-K revenue, Free Cash Flow, debt, moat, expense ratio'],
              ['Is the market currently accumulating or distributing it?', 'Technicals', 'Check 50/200-day SMAs, weekly trend structure, volume'],
              ['Am I buying at a sensible entry or chasing euphoria?', 'Both', 'Avoid buying +40% above 200 SMA at 60x sales'],
              ['Where will I admit my short-term trade thesis is wrong?', 'Technicals', 'Pre-define invalidation level and calculate position size'],
            ],
          },
        },
        {
          heading: 'Expectancy Math: You Do Not Need to Be Right 80% of the Time',
          body: [
            'Profitable active risk management comes down to Expectancy = (Win Rate × Average Win) − (Loss Rate × Average Loss). A disciplined trader who is right only 45% of the time—but averages +$300 on winners and cuts losers at −$100—earns a strong positive expectancy of +$80 per trade. Conversely, a trader who wins 80% of small $50 scalps but holds one catastrophic −$500 loser loses money overall.',
          ],
          callout: {
            type: 'rule',
            title: 'The 1%–2% Active Risk Rule',
            text: 'On any active swing trade (outside long-term diversified core ETFs), never risk more than 1% to 2% of your total portfolio equity between your entry price and stop-loss. Even five losses in a row leaves 90%+ of your capital intact.',
          },
        },
        {
          heading: 'When to Ignore Charts Completely',
          body: [
            'For automated monthly retirement contributions into broad diversified index ETFs (VOO, VTI, VXUS, BND), do not wait for "perfect RSI" or a "Golden Cross" to invest your paycheck. Decades of compounding belong to time in the market, not chart-watching.',
          ],
        },
      ],
      practice: [
        {
          label: 'Use the Position Size & Risk/Reward Calculator',
          href: '/tools/',
          note: 'Turn any chart entry and invalidation level into an exact risk-controlled position.',
        },
      ],
      sources: ['stockcharts-school', 'mit-ocw', 'spiva'],
    },
  ],
};

export const QUIZ_5: CourseQuiz = {
  slug: 'technical-analysis',
  courseSlug: 'technical-analysis',
  title: 'Charts & Technical Analysis Quiz',
  level: 'intermediate',
  description:
    'Test your command of candlesticks, market structure, support/resistance polarity, moving averages, RSI/ATR/VWAP, and TA risk discipline.',
  questions: [
    {
      q: 'What does a candlestick with a very long lower wick and a small body near the top of the bar typically indicate?',
      options: [
        'Sellers dominated the close with zero buying interest',
        'Price dropped sharply during the session, but buyers stepped in aggressively to push it back up before the close',
        'Trading volume was zero for the session',
        'The company announced a stock split',
      ],
      answer: 1,
      explain:
        'A long lower wick shows lower prices were tested and strongly rejected by buyers before the candle closed.',
    },
    {
      q: 'According to the Polarity Principle in technical analysis, what frequently happens after price breaks decisively above a major horizontal resistance zone on strong volume?',
      options: [
        'The stock is automatically delisted',
        'That prior resistance zone often flips into new support if price pulls back to retest it',
        'The 200-day moving average disappears',
        'Support can never form again',
      ],
      answer: 1,
      explain:
        'Buyers who missed the breakout and trapped short sellers waiting to cover near breakeven often step in at the old ceiling, turning resistance into support.',
    },
    {
      q: 'Why is a Golden Cross (50-day SMA crossing above 200-day SMA) considered a lagging indicator?',
      options: [
        'It only updates once every ten years',
        'Because moving averages average past closing prices, so price has usually already rallied significantly before the crossover occurs',
        'It uses volume instead of price',
        'It only applies to bond yields',
      ],
      answer: 1,
      explain:
        'Because both averages are computed from historical closes, crossovers confirm an established trend shift rather than calling the exact bottom.',
    },
    {
      q: 'What is a classic rookie mistake when reading the 14-period RSI indicator?',
      options: [
        'Checking RSI alongside overall trend direction',
        'Automatically shorting or panic-selling a strong uptrend the instant RSI crosses above 70',
        'Noticing divergence as a caution flag',
        'Using RSI on daily charts',
      ],
      answer: 1,
      explain:
        'In powerful bull trends, RSI regularly stays above 70 ("overbought") for weeks while price keeps climbing. Strong RSI confirms strong momentum.',
    },
    {
      q: 'How does ATR (Average True Range) help traders set better stop-losses and position sizes?',
      options: [
        'It guarantees zero slippage overnight',
        'It measures an asset’s typical daily price swing so stops are placed outside normal noise and volatile assets get smaller position sizes',
        'It calculates a company’s P/E ratio',
        'It predicts FOMC rate decisions',
      ],
      answer: 1,
      explain:
        'ATR quantifies ordinary daily volatility, preventing you from placing stops so tight that routine noise shakes you out.',
    },
    {
      q: 'Which statement best reflects how disciplined investors use Technical Analysis?',
      options: [
        'Chart patterns predict future earnings with 95% accuracy',
        'Charts replace the need to understand what you own or check fundamentals',
        'Technical analysis manages probabilities, trend context, and objective downside risk alongside sound fundamentals',
        'More than 10 indicators on one chart always produces better trades',
      ],
      answer: 2,
      explain:
        'TA is a risk-management and trend-context tool, not a fortune-telling device—best paired with fundamentals and strict sizing.',
    },
  ],
};

export const COURSE_6: Course = {
  slug: 'options-trading',
  stage: 6,
  title: 'Options Trading Demystified',
  shortTitle: 'Options',
  level: 'advanced',
  color: '#f472b6',
  tagline: 'Understand calls, puts, the Greeks, implied volatility, covered calls, and spreads before risking a dollar.',
  description:
    'Options are the most misunderstood instruments in retail finance—powerful for hedging and generating structured payoffs, yet lethal when treated like weekly lottery tickets. Drawing directly on Options Industry Council (OCC) standards, learn how contracts are priced, how Delta, Theta, and Vega move your P&L, and how defined-risk strategies actually work.',
  outcomes: [
    'Explain Call and Put rights vs. obligations, the 100-share multiplier, and Intrinsic vs. Extrinsic value',
    'Decode the four key Option Greeks (Delta, Gamma, Theta, Vega) in plain English',
    'Understand Implied Volatility (IV), IV Rank, and why buying options right before earnings triggers "IV Crush"',
    'Compare practical strategies: Covered Calls, Cash-Secured Puts, Protective Puts, and Defined-Risk Vertical Spreads',
    'Avoid catastrophic mistakes: naked short options, assignment/pin risk, and oversized OTM weekly bets',
  ],
  lessons: [
    {
      slug: 'calls-puts-rights-and-payoffs',
      title: 'Calls & Puts: Rights, Obligations & Payoff Math',
      summary:
        'What 1 standardized option contract controls (100 shares), buyers vs. sellers, ITM/ATM/OTM moneyness, and why an option’s price splits into Intrinsic + Extrinsic value.',
      minutes: 9,
      keyTakeaways: [
        'One standard U.S. equity option contract represents 100 shares of the underlying stock or ETF—so a quoted premium of $3.50 actually costs $350 cash.',
        'Option Buyers pay a premium for a RIGHT (capped loss = premium paid); Option Sellers collect premium in exchange for an OBLIGATION (can face large or unlimited losses if uncovered).',
        'Call = right to BUY shares at the strike price; Put = right to SELL shares at the strike price on or before expiration.',
        'Option Premium = Intrinsic Value (real in-the-money profit right now) + Extrinsic Value (time + volatility value, which decays to $0 at expiration).',
      ],
      sections: [
        {
          heading: 'Buyers Have Rights; Sellers Have Obligations',
          body: [
            'An option is a legally standardized contract cleared by the Options Clearing Corporation (OCC) that gives the buyer the choice—but not the obligation—to buy or sell 100 shares of an underlying stock or ETF at a fixed Strike Price on or before an Expiration Date.',
          ],
          table: {
            caption: 'The four basic option positions at a glance',
            headers: ['Position', 'Market View', 'Role', 'Max Loss', 'Max Gain'],
            rows: [
              ['Buy Call (Long Call)', 'Bullish (wants fast rise)', 'Right to BUY 100 shares at strike', 'Premium paid', 'Theoretically unlimited'],
              ['Buy Put (Long Put)', 'Bearish / Hedge', 'Right to SELL 100 shares at strike', 'Premium paid', 'Strike − Premium (if stock goes to $0)'],
              ['Sell Call (Short Call)', 'Neutral to Bearish', 'Obligation to SELL 100 shares if assigned', 'Unlimited (if naked); capped if covered by 100 shares', 'Premium collected'],
              ['Sell Put (Short Put)', 'Neutral to Bullish', 'Obligation to BUY 100 shares if assigned', '(Strike − Premium) × 100 (if stock goes to $0)', 'Premium collected'],
            ],
          },
        },
        {
          heading: 'Intrinsic Value vs. Extrinsic (Time) Value',
          body: [
            'Suppose XYZ trades at $105 and a 30-day $100 Call costs $7.20 ($720 per contract). Why does it cost $7.20 instead of just $5.00?',
            'Its Intrinsic Value is $5.00 ($105 stock − $100 strike—the real value if exercised right now). The remaining $2.20 is Extrinsic Value—what the market charges for the remaining 30 days of time and uncertainty. An Out-of-the-Money (OTM) option (like a $110 Call when stock is $105) has $0 Intrinsic Value and 100% Extrinsic Value: if the stock stays below $110 at expiration, the entire contract expires worth $0.00.',
          ],
          callout: {
            type: 'example',
            title: 'Worked Breakeven Math',
            text: 'If you buy 1 XYZ $100 Call for $7.20 ($720 total), your expiration breakeven is Strike + Premium = $107.20. Even if XYZ rises from $105 to $106.50 by expiration (+1.4%), you STILL lose money ($70) because the stock did not rise enough to overcome the extrinsic premium you paid.',
          },
        },
        {
          heading: 'Moneyness: ITM, ATM, and OTM',
          body: [
            'In-the-Money (ITM) options already have intrinsic value (Calls with strike below stock price; Puts with strike above stock price). At-the-Money (ATM) strikes sit right near the current stock price and carry the highest absolute extrinsic time value. Out-of-the-Money (OTM) options are cheaper per contract, expire worthless most often, and require large, fast price moves to profit.',
          ],
        },
        {
          heading: 'Why Buying Options Is Harder Than Buying Stocks',
          body: [
            'With a stock or ETF, you only need to be right about direction eventually—you can wait five years. With a long option, you must be right about THREE things simultaneously: direction, magnitude (enough to clear breakeven), AND timing (before expiration).',
          ],
        },
      ],
      practice: [
        {
          label: 'Inspect Liquid Option Underlyings Like SPY',
          href: '/asset/spy/',
          note: 'Always prioritize liquid underlyings with penny-wide bid-ask spreads.',
        },
      ],
      sources: ['occ-oic', 'finra-options', 'khan-finance'],
    },
    {
      slug: 'option-greeks-delta-gamma-theta-vega',
      title: 'The Option Greeks Made Plain: Delta, Gamma, Theta & Vega',
      summary:
        'How option prices actually move second by second—translating Delta, Gamma, Theta, and Vega into everyday dollar impact without intimidating calculus.',
      minutes: 9,
      keyTakeaways: [
        'Delta measures how much an option’s price changes for a $1 move in the stock—and acts as a rough proxy for the probability of expiring In-the-Money.',
        'Theta measures daily time decay: every day that passes shaves dollars off extrinsic value, accelerating steeply in the final 30 days before expiration.',
        'Vega measures sensitivity to a 1-percentage-point change in Implied Volatility (IV)—rising fear inflates option prices; calming fear deflates them.',
        'Gamma measures how rapidly Delta accelerates near expiration—creating explosive swings ("Gamma risk") on 0DTE and weekly contracts.',
      ],
      sections: [
        {
          heading: 'Meet the Four Greeks That Drive Your P&L',
          body: [
            'Beginners are often shocked when they buy a Call, the stock goes UP $1, and their option still LOSES money. The Greeks explain why: option pricing moves on three levers at once—Stock Price (Delta/Gamma), Time Passing (Theta), and Implied Volatility (Vega).',
          ],
          table: {
            caption: 'The four essential Option Greeks in plain English',
            headers: ['Greek', 'What It Measures', 'Concrete Example (1 Contract = 100 Shares)', 'Who It Helps'],
            rows: [
              ['Delta (Δ)', 'Option change per +$1 stock move', 'Delta 0.50 Call gains ~$0.50 ($50) if stock rises +$1; ~50% ITM odds', 'Buyers want high directional move'],
              ['Gamma (Γ)', 'How fast Delta changes per $1 move', 'Gamma 0.08 lifts a 0.50 Delta Call to 0.58 Delta after a +$1 move', 'Long options on huge breakouts (hurts short options)'],
              ['Theta (Θ)', 'Daily time decay of extrinsic value', 'Theta −$0.08 means contract loses ~$8 every calendar day, all else equal', 'Option sellers (collect decay); hurts option buyers'],
              ['Vega (ν)', 'Option change per +1% jump in IV', 'Vega $0.12 adds $12 if IV climbs 1%—or cuts $12 if IV drops 1%', 'Long options when IV spikes; short options when IV falls'],
            ],
          },
        },
        {
          heading: 'Theta Decay Is Not a Straight Line',
          body: [
            'A 6-month option loses only a tiny slice of time value each day. A 14-day option bleeds aggressively every single afternoon and weekend, because time decay accelerates roughly proportional to the inverse square root of remaining time.',
            'That is why experienced option buyers often choose 45 to 90+ Days to Expiration (DTE) to reduce brutal Theta bleed, while income-focused option sellers commonly target the 30–45 DTE sweet spot where decay curves downward rapidly without extreme last-week Gamma chaos.',
          ],
          callout: {
            type: 'warning',
            title: 'Why 0DTE & Weekly Options Are Statistically Brutal for Buyers',
            text: 'Zero-days-to-expiration (0DTE) and Friday weekly OTM options carry extreme Theta decay and Gamma whip. Even a brief 2-hour pause in the stock can vaporize 50%–80% of the option’s value before the closing bell.',
          },
        },
        {
          heading: 'Delta as Equivalent Share Exposure',
          body: [
            'Delta gives you an instant risk translator. Holding a 0.70 Delta Call behaves roughly like owning 70 shares of the stock right now. Holding ten 0.50 Delta Calls gives you the directional exposure of 500 shares ($50,000 of a $100 stock!) even if you only spent $2,500 on premiums. Always measure option position size by equivalent share/notional exposure—not just the small premium cost.',
          ],
        },
        {
          heading: 'Putting All Four Greeks Together',
          body: [
            'Before clicking "Submit Order" on any option, glance at Delta (how much directional exposure am I taking?), Theta (how much am I paying or earning per day?), and Vega (am I buying inflated volatility or calm volatility?).',
          ],
        },
      ],
      practice: [
        {
          label: 'Track Major Index & Mega-Cap Volatility',
          href: '/markets/',
          note: 'Notice how high-beta tech stocks move wider than broad index ETFs.',
        },
      ],
      sources: ['occ-oic', 'finra-options', 'mit-ocw'],
    },
    {
      slug: 'implied-volatility-and-earnings-crush',
      title: 'Implied Volatility, IV Rank & Earnings IV Crush',
      summary:
        'Why options get wildly expensive right before earnings or Fed meetings, how to compute the market’s expected earnings move, and how to avoid the classic IV Crush trap.',
      minutes: 7,
      keyTakeaways: [
        'Implied Volatility (IV) is the market’s forward-looking forecast of how wildly a stock might swing, baked directly into option prices.',
        'IV Rank (0%–100%) tells you whether a stock’s current IV is cheap or expensive relative to its own past 52-week range.',
        'Ahead of binary events like quarterly earnings, IV swells sharply; the instant results are released, uncertainty vanishes and IV collapses ("IV Crush"), slamming option prices lower.',
        'You can estimate the market’s priced-in earnings move by adding the prices of the nearest At-the-Money Call and At-the-Money Put (the ATM straddle).',
      ],
      sections: [
        {
          heading: 'Historical Volatility vs. Implied Volatility',
          body: [
            'Historical Volatility (HV) looks backward at how much a stock actually moved over the past 20 or 30 days. Implied Volatility (IV) looks forward—it is solved backwards from live option prices using pricing models like Black-Scholes to tell you how much movement option traders expect over the next year.',
            'Just like hurricane insurance costs far more when a Category 4 storm is 24 hours away than on a sunny afternoon in February, options cost far more right before earnings reports, FDA decisions, or CPI releases.',
          ],
        },
        {
          heading: 'Anatomy of an Earnings "IV Crush"',
          body: [
            'Suppose MegaTech trades at $200 the afternoon before earnings, and the options market prices an expected ±8% move ($16). Because everyone expects fireworks, a Friday $205 Call trades at $6.00 ($600) with Implied Volatility at 95%.',
            'That evening, MegaTech beats estimates and rallies +4% to $208! You predicted the direction right—yet when the market opens at 9:30 AM, uncertainty is over, IV plunges from 95% to 35%, and your $205 Call opens at $3.30 ($330). You guessed the stock direction right and STILL lost 45% of your money because the stock moved less than the ±8% already priced into the option.',
          ],
          callout: {
            type: 'example',
            title: 'Quick Formula: Reading the Expected Move',
            text: 'Look at the expiration right after earnings and add the At-the-Money Call + At-the-Money Put. If the $200 Call is $8.20 and the $200 Put is $7.80, the straddle totals $16.00 (≈ ±8% expected move). An option buyer needs a move LARGER than ±8% (plus spread) just to make money.',
          },
        },
        {
          heading: 'Using IV Rank to Pick Your Strategy',
          body: [
            'Raw IV numbers vary wildly by sector—35% IV is sky-high for Coca-Cola or SPY, but dirt-cheap for a biotech stock or Bitcoin proxy. IV Rank normalizes current IV against the stock’s own 52-week high and low:',
          ],
          table: {
            caption: 'Matching strategy to the volatility environment',
            headers: ['IV Rank', 'Volatility Regime', 'General Strategic Implication'],
            rows: [
              ['0% – 25% (Low IV)', 'Options are relatively inexpensive', 'More favorable for buying debit spreads, protective puts, or long-dated calls'],
              ['25% – 55% (Normal)', 'Balanced pricing', 'Standard environment for covered calls, spreads, and core positioning'],
              ['60% – 100% (High IV)', 'Options are inflated with fear/event premium', 'Caution buying outright single options; sellers/spreads benefit from high premium'],
            ],
          },
        },
        {
          heading: 'Respecting Liquidity and Bid-Ask Spreads',
          body: [
            'Never trade illiquid options with $0.50–$1.50 bid-ask spreads and tiny Open Interest. Paying a 15% spread just to enter and exit guarantees a severe mathematical handicap before the stock even moves. Stick to heavily traded stocks and ETFs with high option volume and narrow spreads.',
          ],
        },
      ],
      practice: [
        {
          label: 'Track Upcoming Earnings & Catalysts in News',
          href: '/news/',
          note: 'Know before placing any option trade whether an earnings release is days away.',
        },
      ],
      sources: ['occ-oic', 'cboe-vix', 'finra-options'],
    },
    {
      slug: 'practical-options-strategies',
      title: 'Practical Strategies: Covered Calls, Cash-Secured Puts & Spreads',
      summary:
        'How conservative investors actually use options responsibly—covered calls, cash-secured puts, protective puts, and defined-risk vertical spreads—versus what to avoid.',
      minutes: 9,
      keyTakeaways: [
        'A Covered Call sells 1 OTM Call against 100 shares you already own: it generates income and lowers cost basis in flat/mildly rising markets, while capping your upside above the strike.',
        'A Cash-Secured Put sets aside full cash (Strike × 100) to get paid to wait to buy a quality stock or ETF at a lower price—never sell puts on stocks you would not happily own.',
        'Vertical Spreads (buying one option and simultaneously selling another at a different strike) define exact maximum loss and dramatically reduce Vega/Theta drag.',
        'Never sell naked calls (theoretically unlimited loss) or naked puts on borrowed margin.',
      ],
      sections: [
        {
          heading: 'Covered Calls: Renting Out Shares You Already Own',
          body: [
            'If you already own 100 shares of a solid ETF or stock (say, 100 shares of XYZ at $100), you can sell 1 out-of-the-money 30–45 DTE Call (for example, the $108 strike) and collect $1.50/share ($150 cash upfront).',
            'If XYZ finishes below $108 at expiration, you keep your 100 shares AND keep the $150 premium. If XYZ rockets to $120, you must sell your shares at $108—you still lock in an $800 capital gain plus $150 premium ($950 total), but you give up the extra $12/share rally above $108. Note that covered calls do NOT protect you against a major stock crash—they only cushion the drop by the small $1.50 premium collected.',
          ],
        },
        {
          heading: 'Cash-Secured Puts: Getting Paid to Place a Limit Buy Order',
          body: [
            'Suppose you want to buy 100 shares of a quality index ETF currently at $100, and you would gladly own it at $95. Instead of a plain limit buy order, you reserve $9,500 in a Treasury money market earning yield and sell 1 30-day $95 Put for $1.40 ($140).',
            'If the ETF stays above $95, you keep the $140 income (plus money-market interest) and walk away. If it drops below $95, you buy 100 shares at an effective cost basis of $93.60 ($95 − $1.40). The risk is identical to owning shares: if the stock plunges to $60, you still must buy at $95.',
          ],
        },
        {
          heading: 'Comparing the Four Practical, Defined-Risk Strategies',
          body: [
            'Every strategy below has clearly bounded, understandable risk—the exact opposite of reckless naked selling:',
          ],
          table: {
            caption: 'Responsible option strategies for educated self-directed investors',
            headers: ['Strategy', 'Setup', 'Best Environment', 'Trade-Off / Risk'],
            rows: [
              ['Covered Call', 'Own 100 shares + Sell 1 OTM Call', 'Sideways to mildly bullish', 'Caps big upside rallies; still bears full stock downside minus premium'],
              ['Cash-Secured Put', 'Hold full cash + Sell 1 OTM Put', 'Want to buy quality asset cheaper', 'Full downside risk below breakeven if stock crashes'],
              ['Protective Put (Collar)', 'Own 100 shares + Buy 1 OTM Put', 'Hedging concentrated stock before shock', 'Put insurance costs drag down long-term returns if bought continuously'],
              ['Vertical Spread (Debit/Credit)', 'Buy 1 strike + Sell 1 strike (same expiry)', 'Directional view with capped risk', 'Capped max gain in exchange for defined max loss & lower cost/IV crush'],
            ],
          },
          callout: {
            type: 'rule',
            title: 'The "Would I Happily Own It?" Test',
            text: 'Never sell Cash-Secured Puts on speculative meme stocks just because the premium looks huge. High put premiums exist precisely because the market sees a high chance of a violent crash. Only run covered calls or cash-secured puts on high-quality ETFs or companies you are proud to hold for years.',
          },
        },
        {
          heading: 'Understanding Vertical Spreads in One Example',
          body: [
            'Instead of paying $7.20 ($720) for a single $100 Call, a Bull Call Debit Spread buys the $100 Call ($7.20) and simultaneously sells the $110 Call ($2.70) for the same expiration. Your net cost drops to $4.50 ($450 max loss), your breakeven falls to $104.50, and your maximum profit at $110+ is $5.50 ($550, a +122% return on risk) with much less Theta and IV Crush damage.',
          ],
        },
      ],
      practice: [
        {
          label: 'Explore Core ETFs Like VOO & SPY',
          href: '/asset/voo/',
          note: 'Compare plain buy-and-hold index growth before deciding if options add value.',
        },
      ],
      sources: ['occ-oic', 'finra-options', 'sec-investor'],
    },
    {
      slug: 'assignment-pin-risk-and-option-sizing',
      title: 'Assignment, Pin Risk, Early Exercise & Options Safety Rules',
      summary:
        'Operational hazards that surprise new option traders—automatic ITM exercise, ex-dividend early assignment, Friday pin risk on spreads, and strict sizing rules.',
      minutes: 7,
      keyTakeaways: [
        'U.S. equity options are American-style, meaning a short option can be assigned at ANY time before expiration—especially short ITM Calls right before an ex-dividend date.',
        'At expiration, the OCC automatically exercises any option that finishes In-the-Money by $0.01 or more.',
        'Pin Risk happens when a stock closes right near your short strike on a spread on Friday afternoon: after-hours news can trigger assignment on your short leg AFTER your protective long leg has already expired worthless.',
        'The simplest rule prevents 95% of operational disasters: close short options and spreads BEFORE the final afternoon of expiration.',
      ],
      sections: [
        {
          heading: 'How Exercise & Assignment Actually Work',
          body: [
            'If you hold a long $100 Call at 4:00 PM ET on expiration Friday and the stock closes at $100.05, the OCC automatically exercises it—buying 100 shares for $10,000 in your account. If you only have $1,500 in your account, your brokerage risk desk may forcibly liquidate the option before the close or leave you in a dangerous margin call over the weekend.',
            'Early assignment on short calls happens most often the evening before an Ex-Dividend Date when the remaining extrinsic value of the short call is smaller than the upcoming dividend payout. Always check the dividend calendar when selling calls on dividend stocks.',
          ],
        },
        {
          heading: 'Pin Risk: The Spread Trader’s Hidden Trap',
          body: [
            'Imagine you hold a $100/$105 Bull Put Spread (short $105 Put, long $100 Put for protection). At 4:00 PM Friday, the stock closes at $105.10—both options appear to expire worthless. At 4:30 PM, bad news drops the stock to $97 after hours.',
            'Because option holders have until 5:30 PM ET to submit exercise notices, the buyer of your $105 Put exercises it—forcing you to buy 100 shares at $105 ($10,500), while your protective $100 Put expired unexercised! On Monday morning you own a massive unhedged loss. Never hold short spreads into the Friday 4:00 PM expiration bell.',
          ],
          callout: {
            type: 'warning',
            title: 'Close Early, Sleep Well',
            text: 'Closing a winning short option or spread when you have captured 70%–85% of max profit—or always exiting before expiration afternoon—eliminates pin risk and after-hours assignment surprises completely.',
          },
        },
        {
          heading: 'Six Non-Negotiable Options Safety Rules',
          body: [
            'Most long-term wealth builders never need options at all—broad diversified ETFs already compound wealth effortlessly. If you do use options, enforce these six guardrails:',
          ],
          bullets: [
            'Paper-trade every new strategy for at least 30 days in a simulator before using real cash.',
            'Never risk more than 1%–2% of total portfolio equity on any single speculative option trade, and cap total speculative options at ≤ 5% of net worth.',
            'Use Limit Orders exclusively—never market orders—on option chains.',
            'Stick to ultra-liquid underlyings (penny-to-nickel spreads, high open interest).',
            'Never sell uncovered ("naked") calls or use borrowed margin to sell puts.',
            'Remember: options are NOT required to beat 90% of investors. Treat them strictly as an optional tool, never a mandatory shortcut.',
          ],
        },
      ],
      practice: [
        {
          label: 'Double-Check Max Risk With Position Sizer',
          href: '/tools/',
          note: 'Quantify exact dollar risk before entering any active position.',
        },
      ],
      sources: ['occ-oic', 'finra-options', 'finra-margin'],
    },
  ],
};

export const QUIZ_6: CourseQuiz = {
  slug: 'options-trading',
  courseSlug: 'options-trading',
  title: 'Options Trading Mastery Quiz',
  level: 'advanced',
  description:
    'Check your mastery of calls, puts, intrinsic/extrinsic value, the Greeks, earnings IV crush, defined-risk strategies, and pin risk.',
  questions: [
    {
      q: 'One standard U.S. stock option contract is quoted at $2.40. How much cash does buying 1 contract actually cost (excluding pennies of exchange fees)?',
      options: ['$2.40', '$24.00', '$240.00', '$2,400.00'],
      answer: 2,
      explain:
        'Each standardized U.S. equity option controls 100 shares, so multiply the quoted per-share premium by 100: $2.40 × 100 = $240.',
    },
    {
      q: 'A stock trades at $54 and its 30-day $50 Call trades for $5.80. How much of that $5.80 price is Intrinsic Value and how much is Extrinsic Value?',
      options: [
        '$5.80 intrinsic, $0 extrinsic',
        '$4.00 intrinsic, $1.80 extrinsic',
        '$1.80 intrinsic, $4.00 extrinsic',
        '$0 intrinsic, $5.80 extrinsic',
      ],
      answer: 1,
      explain:
        'Intrinsic value for a Call is max(0, Stock − Strike) = $54 − $50 = $4.00. The remaining $1.80 is extrinsic (time + volatility) value.',
    },
    {
      q: 'Which Option Greek measures how much value an option loses each calendar day purely from the passage of time?',
      options: ['Delta', 'Gamma', 'Theta', 'Vega'],
      answer: 2,
      explain:
        'Theta measures daily time decay of extrinsic value, accelerating steeply in the final 30 days before expiration.',
    },
    {
      q: 'Why can a trader buy a Call option right before earnings, watch the stock jump +3% after earnings, and STILL lose money the next morning?',
      options: [
        'Because the exchange freezes Call options after positive earnings',
        'Because Implied Volatility collapses once uncertainty passes ("IV Crush") and the +3% move was smaller than the move already priced into the option',
        'Because Delta turns negative on earnings days',
        'Because stock splits happen automatically on earnings nights',
      ],
      answer: 1,
      explain:
        'Pre-earnings options price in an elevated expected move. Once news is out, Vega pulls option prices sharply lower as IV collapses.',
    },
    {
      q: 'Which statement accurately describes a Covered Call?',
      options: [
        'It eliminates all downside risk on the 100 shares you own',
        'You own 100 shares and sell 1 OTM Call to collect income, capping your upside above the strike while still retaining downside risk minus the premium',
        'It has theoretically unlimited financial loss',
        'It requires no shares and no cash collateral',
      ],
      answer: 1,
      explain:
        'A covered call pairs 100 owned shares with 1 short call—generating upfront income in exchange for capping gains above the strike.',
    },
    {
      q: 'What is the cleanest way to avoid Friday afternoon Pin Risk on a vertical option spread?',
      options: [
        'Hold the spread past 4:00 PM Friday and hope after-hours price does not move',
        'Close the spread before expiration afternoon once most profit is captured or risk is clear',
        'Switch to market orders after hours',
        'Double the number of contracts on Friday morning',
      ],
      answer: 1,
      explain:
        'Closing spreads before the final afternoon of expiration prevents your short leg from being assigned after hours once your long protective leg expires.',
    },
  ],
};
