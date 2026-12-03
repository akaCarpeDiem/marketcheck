/**
 * Stage 3 & Stage 4 of the Market Check Investing Academy:
 *   Course 3: Bonds, Treasury Yields, Cash & Commodities
 *   Course 4: Crypto From Zero to Deep Understanding
 */
import type { Course, CourseQuiz } from './types';

export const COURSE_3: Course = {
  slug: 'bonds-and-macro',
  stage: 3,
  title: 'Bonds, Treasury Yields, Cash & Commodities',
  shortTitle: 'Bonds & Macro',
  level: 'intermediate',
  color: '#38bdf8',
  tagline: 'Master fixed income, Treasury yields, gold, oil, and the macro forces that move every market.',
  description:
    'Stocks are only half the global financial system. Learn how bonds and interest rates actually work, why the 10-year Treasury yield drives stock and crypto valuations, how to use T-Bills, TIPS, and bond ladders safely, and what role gold, silver, oil, CPI, and VIX play in a resilient portfolio.',
  outcomes: [
    'Understand bond coupons, yield to maturity, credit ratings, and why bond prices move opposite to yields',
    'Read the U.S. Treasury yield curve and understand how Federal Reserve policy ripples into stocks and crypto',
    'Choose intelligently between T-Bills, TIPS, I-Bonds, money market funds, and bond ETFs (BND, AGG, TLT)',
    'Evaluate gold, silver, and crude oil as diversifiers—and avoid commodity ETF contango drag',
    'Interpret CPI inflation, FOMC meetings, VIX volatility, and market breadth without panicking',
  ],
  lessons: [
    {
      slug: 'bonds-101-duration-and-yield',
      title: 'Bonds 101: Treasuries, Corporates, Munis & Duration',
      summary:
        'What a bond actually is, why bond prices fall when interest rates rise, how Duration measures rate sensitivity, and how to compare Treasury, corporate, and municipal bonds.',
      minutes: 9,
      keyTakeaways: [
        'Buying a bond means lending money to a government or corporation in exchange for scheduled interest payments (coupons) and repayment of face value at maturity.',
        'Bond prices and bond yields move in opposite directions like a seesaw: when market interest rates rise, existing lower-coupon bonds drop in price.',
        'Duration estimates interest-rate sensitivity: a bond or ETF with a 15-year duration will drop roughly ~15% if its yield jumps +1.00% (100 basis points).',
        'Investment-grade corporate bonds pay more yield than Treasuries (credit spread), while high-yield ("junk") bonds behave closer to stocks during recessions.',
      ],
      sections: [
        {
          heading: 'What a Bond Really Is: Fixed-Income Lending',
          body: [
            'When you buy a stock, you are an owner sharing upside and downside. When you buy a bond, you are a lender. You lend $1,000 (par value) to the U.S. Treasury, a city, or a corporation for a set maturity (3 months to 30 years), collect periodic interest (the coupon), and receive your $1,000 principal back at maturity—assuming the borrower does not default.',
            'Yield to Maturity (YTM) is the single most important bond metric: it combines the bond’s annual coupon payments plus any discount or premium between the price you pay today and the $1,000 maturity value.',
          ],
        },
        {
          heading: 'The Inverse Price-Yield Seesaw & Duration Math',
          body: [
            'Why did long-term U.S. Treasury ETFs like TLT fall roughly 40%+ in 2022–2023 even though the U.S. government never missed a single interest payment? Because of Duration.',
            'Imagine you own an existing 20-year bond paying 2% interest. If new 20-year bonds suddenly yield 4.5%, nobody will pay full price ($1,000) for your 2% bond—its market price must drop until its effective yield matches the new 4.5% market rate. Duration measures exactly how sensitive a bond is to that shift: Approximate Price Change ≈ −Duration × Yield Change.',
          ],
          callout: {
            type: 'example',
            title: 'Worked Example: Short T-Bills vs. Long Bonds When Rates Jump +1%',
            text: 'If interest rates rise +1.00%: a 3-month Treasury Bill ETF (duration ~0.25 years) barely moves (~−0.25%) and immediately starts paying the higher yield. A total bond market ETF like BND (duration ~6 years) drops roughly −6%. A 20+ year Treasury ETF like TLT (duration ~16 years) drops roughly −16%.',
          },
        },
        {
          heading: 'The Four Major Bond Categories',
          body: [
            'Not all bonds play the same role in a portfolio. Safety-focused investors keep their bond sleeve high-quality (Treasuries and investment-grade) so it actually cushions stock crashes.',
          ],
          table: {
            caption: 'Comparing major bond types by safety, yield, and tax profile',
            headers: ['Bond Type', 'Issuer', 'Default Risk', 'Tax Note (U.S.)', 'Typical Portfolio Role'],
            rows: [
              ['U.S. Treasuries (Bills, Notes, Bonds)', 'U.S. Federal Government', 'Lowest (benchmark risk-free)', 'Exempt from state & local income tax', 'Safety anchor & stock crash ballast'],
              ['Municipal Bonds ("Munis")', 'States, cities, school districts', 'Low to moderate', 'Generally exempt from federal income tax', 'High-tax-bracket taxable accounts'],
              ['Investment-Grade Corporates (BBB–AAA)', 'Strong public corporations', 'Low to moderate', 'Taxed federally & by state', 'Higher yield inside broad bond funds (BND/AGG)'],
              ['High-Yield / "Junk" Bonds (BB & below)', 'Leveraged or distressed firms', 'Elevated in recessions', 'Taxed federally & by state', 'Equity-like risk; poor crash hedge'],
            ],
          },
        },
        {
          heading: 'Individual Bonds vs. Bond ETFs',
          body: [
            'Holding an individual Treasury to maturity guarantees you get your nominal par value back on the exact maturity date—great for a known future expense (like a 2-year home purchase). Bond ETFs like BND, AGG, or SGOV never mature because they continually roll into new bonds, offering instant diversification, monthly payouts, and easy rebalancing.',
          ],
        },
      ],
      practice: [
        {
          label: 'Inspect Long-Term Treasuries (TLT)',
          href: '/asset/tlt/',
          note: 'See how long-duration bonds react to shifting Treasury yields.',
        },
      ],
      sources: ['sec-bonds', 'treasurydirect', 'khan-finance', 'mit-ocw'],
    },
    {
      slug: 'treasury-yields-yield-curve-fed',
      title: 'Treasury Yields, the Yield Curve & the Federal Reserve',
      summary:
        'Why the 10-year Treasury yield (^TNX) is the gravity pull of global finance, what an inverted yield curve signals, and how FOMC rate moves ripple through every asset.',
      minutes: 8,
      keyTakeaways: [
        'The 10-Year U.S. Treasury yield is the global benchmark "risk-free" discount rate that anchors 30-year mortgage rates, corporate borrowing, and stock valuation multiples.',
        'The Federal Reserve directly controls only the ultra-short overnight Federal Funds Rate; the bond market itself prices 2-year, 10-year, and 30-year yields based on growth and inflation expectations.',
        'An inverted yield curve (when 2-year yields exceed 10-year yields) means investors expect slower growth and future rate cuts—historically a frequent (though imprecise) recession warning.',
        'Higher real yields squeeze high-multiple growth stocks and crypto by making safe cash more attractive and discounting far-future profits more heavily.',
      ],
      sections: [
        {
          heading: 'Why the 10-Year Treasury Yield Moves Your Stocks & Crypto',
          body: [
            'Every risky asset competes with the risk-free rate. When a 10-year U.S. Treasury pays 0.8%, investors are willing to pay 35x earnings for a fast-growing tech company whose biggest profits arrive ten years from now. When that same Treasury yields 4.5%, safe government income looks far more compelling, and future corporate profits are discounted more steeply—pushing equity P/E multiples down.',
            'That is why you will often see Nasdaq tech stocks and Bitcoin drop on days when a hot inflation report sends the 10-Year Treasury yield sharply higher.',
          ],
        },
        {
          heading: 'Reading the Yield Curve Shapes',
          body: [
            'Plotting U.S. Treasury yields from 3 months out to 30 years forms the Yield Curve. Its shape is one of the cleanest real-time gauges of institutional macro expectations.',
          ],
          table: {
            caption: 'What the three yield curve shapes mean',
            headers: ['Curve Shape', 'Relationship', 'Macro Message'],
            rows: [
              ['Normal (Upward Sloping)', '10Y yield > 2Y yield > 3M yield', 'Healthy expansion; investors demand extra yield to lock money up longer.'],
              ['Flat', '2Y and 10Y yields roughly equal', 'Transition zone; Fed tightening is slowing growth expectations.'],
              ['Inverted', '2Y or 3M yield > 10Y yield', 'Policy is tight; bond market expects an eventual slowdown and Fed rate cuts.'],
            ],
          },
        },
        {
          heading: 'What the Federal Reserve (FOMC) Actually Controls',
          body: [
            'The Federal Open Market Committee (FOMC) meets eight times a year with a dual mandate from Congress: maximum employment and stable prices (~2% long-term inflation). The Fed sets the short-term Federal Funds target range and publishes its Summary of Economic Projections (the "dot plot").',
            'Markets are forward-looking. By the time the Fed actually cuts or hikes rates on Wednesday at 2:00 PM ET, bond and stock markets have usually priced in the decision weeks earlier—which is why Chair press conference tone and future guidance often move markets far more than the rate decision itself.',
          ],
          callout: {
            type: 'tip',
            title: 'Watch the 2-Year Treasury Yield as a Fed Radar',
            text: 'The 2-Year Treasury yield tracks where bond traders expect the Federal Funds Rate to average over the next 24 months. It often moves months ahead of the Fed’s official policy pivots.',
          },
        },
        {
          heading: 'Why Rate Cuts Are Not Always Instantly Bullish',
          body: [
            'Context decides everything. "Maintenance cuts" when inflation cools during a healthy economy usually lift stocks. Emergency rate cuts triggered because unemployment is spiking and corporate earnings are falling often coincide with choppy or falling equity markets first.',
          ],
        },
      ],
      practice: [
        {
          label: 'Track Live 10-Year Yields on the Dashboard',
          href: '/',
          note: 'Watch ^TNX alongside SPY, QQQ, gold, and Bitcoin in real time.',
        },
        {
          label: 'Follow Ranked Macro & Fed News',
          href: '/news/',
          note: 'See FOMC and inflation headlines ranked by market impact.',
        },
      ],
      sources: ['fed-fomc', 'treasurydirect', 'sec-bonds', 'bls-cpi'],
    },
    {
      slug: 'tips-ibonds-money-markets-ladders',
      title: 'TIPS, I-Bonds, Money Markets & Bond Ladders',
      summary:
        'Practical ways to earn strong, safe yield on cash and fixed income without taking equity risk—and how to build a simple Treasury ladder.',
      minutes: 8,
      keyTakeaways: [
        'Treasury Money Market Funds and ultra-short T-Bill ETFs (like SGOV or BIL) typically pay competitive yields backed by U.S. government securities with near-zero price volatility.',
        'TIPS (Treasury Inflation-Protected Securities) automatically adjust their principal upward with CPI inflation, guaranteeing a real yield above inflation if held to maturity.',
        'Series I Savings Bonds (bought on TreasuryDirect, up to $10,000/yr per SSN) protect cash against inflation and never lose nominal value, though they carry a 1-year lockup.',
        'A Treasury Ladder staggers maturities (e.g., 3M, 6M, 9M, 12M or 1–5 years) so cash continually matures and reinvests at current rates.',
      ],
      sections: [
        {
          heading: 'Choosing the Right Safe-Yield Vehicle for Cash',
          body: [
            'Leaving tens of thousands of dollars in a big-bank 0.01% savings account quietly surrenders thousands of dollars a year in risk-free interest. Compare your main low-risk options by liquidity, state tax treatment, and inflation protection:',
          ],
          table: {
            caption: 'Safe cash & fixed-income toolkit for self-directed investors',
            headers: ['Vehicle', 'Typical Access', 'State Tax Exempt?', 'Key Advantage & Caveat'],
            rows: [
              ['High-Yield Savings (HYSA)', 'FDIC-insured online banks', 'No', 'Instant liquidity; rate floats down when Fed cuts.'],
              ['Treasury Money Market Fund', 'Brokerage mutual fund (e.g., VUSXX, FDLXX)', 'Mostly yes', 'Daily liquidity, $1 stable target NAV, strong yield.'],
              ['Ultra-Short T-Bill ETF', 'Brokerage ETF (e.g., SGOV, BIL)', 'Mostly yes', 'Trades intraday, ultra-low duration (~0.1–0.2 yr).'],
              ['Individual T-Bills / Notes', 'Brokerage or TreasuryDirect', 'Yes (100%)', 'Zero expense ratio; lock in exact yield to maturity.'],
              ['TIPS / TIPS ETF (SCHP, VTIP)', 'Brokerage or TreasuryDirect', 'Yes', 'Principal adjusts upward with CPI; long TIPS still carry duration risk.'],
              ['Series I Bonds', 'TreasuryDirect.gov only', 'Yes (federal deferred)', 'Zero nominal loss; $10k/yr limit + 12-month lockup.'],
            ],
          },
        },
        {
          heading: 'How TIPS Protect Purchasing Power',
          body: [
            'A standard 10-year Treasury might pay a 4.3% nominal yield. If inflation averages 5%, you lose purchasing power. A 10-year TIPS might quote a 2.0% real yield—meaning its principal adjusts upward every six months with CPI inflation, plus you earn 2.0% on top of the inflation-adjusted balance.',
            'The gap between nominal Treasury yield (4.3%) and TIPS real yield (2.0%) is called the Breakeven Inflation Rate (2.3%). If actual inflation runs higher than 2.3%, TIPS outperform nominal Treasuries.',
          ],
        },
        {
          heading: 'Building a Simple 4-Rung T-Bill Ladder',
          body: [
            'Suppose you have $40,000 earmarked for a home down payment or business reserve over the next year. Instead of guessing whether rates will rise or fall, split it into four $10,000 rungs: a 3-month, 6-month, 9-month, and 12-month U.S. Treasury Bill.',
            'Every 90 days, one $10,000 rung matures into cash. If you need the money, it is right there with zero market loss. If you do not need it yet, roll that $10,000 into a fresh 12-month T-Bill. Most major brokerages automate this roll for $0 commission.',
          ],
          callout: {
            type: 'tip',
            title: 'State Tax Bonus in High-Tax States',
            text: 'Because U.S. Treasury interest is exempt from state and local income taxes, a 4.50% T-Bill in California or New York delivers the same after-tax income as a ~5.0% taxable bank CD or savings account.',
          },
        },
        {
          heading: 'Total Bond Market ETFs (BND / AGG) for Core Portfolios',
          body: [
            'For long-term retirement portfolios, you do not need to manage dozens of individual bonds. A single low-cost total investment-grade bond ETF like BND or AGG (expense ratio ~0.03%) holds over 10,000 U.S. Treasuries, agency mortgage-backed securities, and investment-grade corporate bonds in one ticker.',
          ],
        },
      ],
      practice: [
        {
          label: 'Compare Safe Yield Against Compound Growth',
          href: '/tools/',
          note: 'Model how cash reserves and core portfolios compound side by side.',
        },
      ],
      sources: ['treasurydirect', 'sec-bonds', 'bogleheads'],
    },
    {
      slug: 'gold-silver-oil-and-commodities',
      title: 'Gold, Silver, Oil & Commodities Explained',
      summary:
        'Why gold behaves as a monetary hedge, why oil and silver swing violently, how physically backed ETFs differ from futures-based ETFs, and what contango roll drag costs.',
      minutes: 8,
      keyTakeaways: [
        'Commodities do not produce earnings, dividends, or cash flows—their prices are driven by supply/demand cycles, real interest rates, geopolitical shocks, and currency strength.',
        'Gold (GLD, IAU) historically acts as a crisis and monetary-debasement hedge that tends to move opposite to real interest rates and the U.S. dollar.',
        'Physically backed metal ETFs (GLD, IAU, SLV) hold vaulted bullion, whereas energy/agriculture ETFs (like USO) hold futures contracts that can suffer severe contango roll drag.',
        'Most diversified investors who hold commodities treat them as a modest 0%–10% satellite hedge rather than a replacement for productive equities.',
      ],
      sections: [
        {
          heading: 'Productive Assets vs. Hard Commodities',
          body: [
            'Stocks and bonds generate ongoing cash flows (profits and interest). An ounce of gold or a barrel of crude oil simply sits there—it will still be one ounce of gold 50 years from now. That does not make commodities useless; it means their job in a portfolio is diversification during inflation shocks, currency stress, or geopolitical disruptions when stocks and bonds struggle simultaneously (like 2022).',
          ],
        },
        {
          heading: 'Gold vs. Silver vs. Crude Oil',
          body: [
            'Each major commodity responds to distinct economic drivers—do not lump them together.',
          ],
          table: {
            caption: 'Key characteristics of major tradable commodities',
            headers: ['Commodity', 'Primary Drivers', 'Popular ETFs', 'Key Risk'],
            rows: [
              ['Gold', 'Real interest rates, central-bank buying, USD strength, crisis hedging', 'GLD, IAU, GLDM (physically backed)', 'Can trade sideways for a decade when real rates rise'],
              ['Silver', 'Hybrid: monetary metal + heavy industrial demand (solar, electronics)', 'SLV, SIVR (physically backed)', 'Roughly 2x gold’s volatility; drops hard in industrial recessions'],
              ['Crude Oil (WTI / Brent)', 'OPEC+ supply policy, global travel/freight demand, geopolitics', 'USO (futures-based) or XLE (energy stocks)', 'Extreme booms/busts plus futures roll drag'],
              ['Broad Commodities', 'Energy + metals + agriculture basket', 'PDBC, DJP, GSG', 'Inflation hedge, but poor long-term compounding outside inflation waves'],
            ],
          },
        },
        {
          heading: 'The Hidden Trap in Futures-Based Commodity ETFs (Contango)',
          body: [
            'You cannot easily vault 10 million barrels of crude oil in an ETF warehouse, so oil ETFs buy short-term futures contracts and continually sell expiring contracts to buy next month’s contract ("rolling").',
            'When future months cost more than the current spot price (a normal storage-cost state called Contango), the ETF repeatedly sells lower and buys higher every month. Over several years, that negative roll yield can cause a futures ETF to fall dramatically even if the headline spot price of oil finishes flat.',
          ],
          callout: {
            type: 'warning',
            title: 'Spot Oil ≠ Oil ETFs Over Multi-Year Horizons',
            text: 'If you want long-term exposure to energy or mining, many investors prefer physically backed metal ETFs (like IAU/GLDM for gold) or profitable energy/mining stocks (like XLE) that pay dividends rather than holding short-term commodity futures ETFs indefinitely.',
          },
        },
        {
          heading: 'Sizing Gold or Commodities Responsibly',
          body: [
            'Gold has kept pace with inflation over centuries and cushioned severe shocks like the 1970s, 2008, and 2022–2025, while trailing U.S. equities significantly over multi-decade growth stretches. If you include gold in your portfolio, keep it as a disciplined 5%–10% slice and rebalance it automatically when it surges.',
          ],
        },
      ],
      practice: [
        {
          label: 'Compare Gold vs. Bitcoin Live',
          href: '/compare/gold-vs-btc/',
          note: 'Contrast traditional store-of-value gold against digital-scarcity Bitcoin.',
        },
        {
          label: 'Inspect Gold (GLD) & Crude Oil Live',
          href: '/asset/gld/',
          note: 'Check price action, trend levels, and related commodity news.',
        },
      ],
      sources: ['cme-institute', 'cftc-futures', 'bls-cpi'],
    },
    {
      slug: 'macro-cycles-cpi-breadth-vix',
      title: 'Macro Cycles, CPI Inflation, Market Breadth & VIX',
      summary:
        'How to read the monthly economic calendar without getting whipsawed—understanding CPI, jobs reports, the VIX "fear gauge," and market breadth.',
      minutes: 7,
      keyTakeaways: [
        'Markets move on surprises relative to consensus expectations, not on whether an economic number sounds "good" or "bad" in isolation.',
        'Headline CPI includes volatile food and energy; Core CPI strips them out to show sticky underlying services and shelter inflation.',
        'The VIX measures 30-day implied S&P 500 volatility derived from option prices: below 15 signals calm, 20–30 signals elevated stress, and 40+ signals acute panic.',
        'Healthy bull markets show broad participation across sectors (strong market breadth); narrow rallies carried by only 5 mega-caps are more fragile.',
      ],
      sections: [
        {
          heading: 'Why "Good Economic News" Sometimes Makes Stocks Drop',
          body: [
            'Beginners are often baffled when a strong jobs report sends stocks down 1.5%. The explanation is expectations plus interest rates: if inflation is still above the Fed’s 2% target, a surprisingly hot jobs or CPI report forces bond traders to price out Fed rate cuts, pushing Treasury yields up and stock multiples down.',
            'Conversely, during a recession scare, strong jobs data is genuinely good news because it reduces fears of collapsing corporate earnings. Always ask: "Is the market currently more worried about inflation or about recession?"',
          ],
        },
        {
          heading: 'The Five Macro Releases Worth Knowing',
          body: [
            'You do not need to watch financial TV all day. Just five recurring U.S. data releases explain most macro-driven volatility across stocks, bonds, gold, and crypto:',
          ],
          table: {
            caption: 'Key U.S. macro catalysts and what they measure',
            headers: ['Indicator', 'Cadence', 'What It Measures', 'Primary Market Impact'],
            rows: [
              ['CPI & Core CPI', 'Monthly (~2nd week)', 'Consumer inflation (headline & ex-food/energy)', 'Treasury yields, Fed rate odds, gold, growth stocks'],
              ['PCE Price Index', 'Monthly (end of month)', 'The Federal Reserve’s preferred inflation gauge', 'Directly shapes FOMC policy trajectory'],
              ['Nonfarm Payrolls & Unemployment', 'Monthly (1st Friday)', 'Job creation, unemployment rate, wage growth', 'Recession vs. overheating barometer'],
              ['FOMC Rate Decision', '8x per year', 'Federal Funds target range & forward guidance', 'Sets global liquidity and discount rates'],
              ['Quarterly GDP & ISM PMI', 'Quarterly / Monthly', 'Broad economic growth and business activity', 'Cyclicals, small-caps, commodities, credit spreads'],
            ],
          },
        },
        {
          heading: 'Reading the VIX ("Fear Gauge") Correctly',
          body: [
            'The Cboe VIX Index does not predict market direction directly; it measures the annualized 30-day volatility implied by S&P 500 options. Divide VIX by √252 (roughly 16) to estimate the market’s expected average daily move: a VIX of 16 implies roughly ±1% daily swings; a VIX of 32 implies roughly ±2% daily swings.',
            'Historically, VIX spikes above 35–45 have marked moments of extreme fear that turned out to be strong long-term buying zones for patient index investors—not moments to liquidate.',
          ],
          callout: {
            type: 'rule',
            title: 'The Rule of 16 for VIX',
            text: 'Divide the live VIX number by 16 to translate it into expected daily S&P 500 movement. VIX = 12 → ~0.75%/day (calm). VIX = 24 → ~1.5%/day (choppy). VIX = 48 → ~3.0%/day (crisis panic).',
          },
        },
        {
          heading: 'Market Breadth: Checking What Is Happening Under the Hood',
          body: [
            'Because the S&P 500 is market-cap weighted, a handful of trillion-dollar giants can pull the index green on a day when 350 of its 500 stocks are falling. Glancing at a sector Heat Map or comparing equal-weight S&P 500 (RSP) against SPY tells you immediately whether a rally has broad institutional conviction.',
          ],
        },
      ],
      practice: [
        {
          label: 'Check Live Sector Breadth on the Heat Map',
          href: '/heatmap/',
          note: 'See in two seconds whether gains are broad or concentrated in a few giants.',
        },
        {
          label: 'Scan Ranked Macro Headlines',
          href: '/news/',
          note: 'Track CPI, Fed, and earnings catalysts across the past day, week, or month.',
        },
      ],
      sources: ['bls-cpi', 'fed-fomc', 'cboe-vix', 'sec-investor'],
    },
  ],
};

export const QUIZ_3: CourseQuiz = {
  slug: 'bonds-and-macro',
  courseSlug: 'bonds-and-macro',
  title: 'Bonds, Yields & Macro Quiz',
  level: 'intermediate',
  description:
    'Check your understanding of bond duration, Treasury yields, TIPS, commodity contango, and macro indicators like CPI and VIX.',
  questions: [
    {
      q: 'If a bond ETF has an effective duration of 15 years and market yields on those bonds jump +1.00%, roughly what happens to the ETF’s share price?',
      options: [
        'It rises roughly +15%',
        'It falls roughly −15%',
        'It stays completely unchanged because bonds are risk-free',
        'It falls exactly −1%',
      ],
      answer: 1,
      explain:
        'Bond prices move inversely to yields, scaled by duration: Approximate Price Change ≈ −Duration × Yield Change = −15 × 1% = −15%.',
    },
    {
      q: 'What is a major tax advantage of U.S. Treasury Bills, Notes, and Bonds for investors living in high-tax states?',
      options: [
        'They are exempt from federal income tax',
        'Their interest is exempt from state and local income taxes',
        'They carry no taxes at all',
        'Capital losses can be doubled',
      ],
      answer: 1,
      explain:
        'Interest from U.S. Treasury securities is taxed at the federal level but exempt from state and local income taxes.',
    },
    {
      q: 'What does an inverted yield curve (2-year yield higher than 10-year yield) generally indicate?',
      options: [
        'The government has defaulted on short-term bills',
        'Short-term rates are tight and bond investors expect slower future growth and eventual rate cuts',
        'Inflation is guaranteed to fall to 0% next month',
        'Stocks are forbidden from rising while it is inverted',
      ],
      answer: 1,
      explain:
        'An inverted curve reflects tight short-term Fed policy combined with bond-market expectations of slower long-term growth and lower future interest rates.',
    },
    {
      q: 'How do TIPS (Treasury Inflation-Protected Securities) protect investors against unexpected inflation?',
      options: [
        'By investing 50% of the fund in gold mining stocks',
        'By automatically adjusting the bond’s principal value upward with CPI inflation',
        'By paying a floating stock dividend',
        'By eliminating all duration risk on 30-year bonds',
      ],
      answer: 1,
      explain:
        'TIPS adjust their principal balance according to changes in the Consumer Price Index (CPI), so both maturity value and coupon dollars rise with inflation.',
    },
    {
      q: 'Why can a futures-based crude oil ETF underperform the spot price of crude oil over several years?',
      options: [
        'Because oil companies pay high dividends',
        'Because of contango roll drag—repeatedly selling cheaper expiring futures and buying pricier next-month futures',
        'Because oil ETFs are illegal to hold overnight',
        'Because gold prices dilute oil returns',
      ],
      answer: 1,
      explain:
        'When futures trade in contango (later delivery months cost more than near-term contracts), rolling contracts each month locks in a steady negative roll yield.',
    },
    {
      q: 'Using the Rule of 16, a Cboe VIX reading of 32 implies the options market expects average daily S&P 500 swings of roughly:',
      options: ['±0.5% per day', '±1.0% per day', '±2.0% per day', '±5.0% per day'],
      answer: 2,
      explain: '32 ÷ 16 = 2.0%, signaling elevated market stress with roughly ±2% expected daily moves.',
    },
  ],
};

export const COURSE_4: Course = {
  slug: 'crypto-fundamentals',
  stage: 4,
  title: 'Crypto From Zero to Deep Understanding',
  shortTitle: 'Crypto Deep Dive',
  level: 'intermediate',
  color: '#f5b942',
  tagline: 'Understand Bitcoin, Layer 1 vs. Layer 2, stablecoins, tokenomics, and custody without the hype.',
  description:
    'Cut straight through crypto jargon and social-media noise. Learn how Bitcoin and Ethereum actually work under the hood, why Layer 2 rollups exist, how stablecoins keep (or break) their $1 peg, how to read FDV and token unlocks before buying any altcoin, and how to hold crypto safely via Spot ETFs or self-custody.',
  outcomes: [
    'Explain Bitcoin’s 21-million supply cap, Proof of Work vs. Proof of Stake, and why crypto trades 24/7',
    'Clearly distinguish Layer 1 base blockchains (Bitcoin, Ethereum, Solana) from Layer 2 rollups (Arbitrum, Optimism, Base)',
    'Evaluate stablecoins (USDC, USDT, DAI/USDS) and recognize reserve, depeg, and algorithmic collapse risks',
    'Spot bad tokenomics instantly using Circulating Supply vs. Fully Diluted Valuation (FDV), unlocks, and protocol revenue',
    'Choose safely between Spot ETFs, regulated exchanges, and hardware-wallet self-custody—and size crypto prudently',
  ],
  lessons: [
    {
      slug: 'how-bitcoin-and-blockchains-work',
      title: 'How Bitcoin & Public Blockchains Actually Work',
      summary:
        'Public ledgers, cryptographic keys, Bitcoin’s fixed 21M supply and 4-year halving cycle, Proof of Work vs. Proof of Stake, and why 24/7 markets feel so volatile.',
      minutes: 9,
      keyTakeaways: [
        'A public blockchain is a shared, tamper-resistant ledger maintained by thousands of independent computers rather than a single bank or clearinghouse.',
        'Bitcoin enforces a hard programmatic cap of 21 million coins, with new issuance cut in half roughly every four years (the Halving).',
        'Proof of Work (Bitcoin) secures the network through real-world energy and specialized hardware; Proof of Stake (Ethereum, Solana) secures it through economically staked capital that can be slashed for cheating.',
        'Crypto markets never close—trading 24/7/365 globally—and historically experience 50%–80% bear-market drawdowns even inside long-term uptrends.',
      ],
      sections: [
        {
          heading: 'What a Blockchain Solves in One Sentence',
          body: [
            'Before Bitcoin launched in 2009, digital files could be copied infinitely—so digital money always required a trusted middleman (a bank, Visa, or PayPal) to keep the master ledger and prevent someone from spending the same dollar twice. A public blockchain solves that "double-spend problem" by letting thousands of independent nodes verify and agree on one shared history of transactions using cryptography and economic incentives.',
            'Your wallet does not actually store coins inside your phone or USB device. Coins live as entries on the blockchain; your wallet holds the Private Key (derived from your 12- or 24-word recovery seed phrase) that cryptographically signs permission to move them.',
          ],
        },
        {
          heading: 'Bitcoin’s Monetary Design & the Halving Cycle',
          body: [
            'Bitcoin was engineered as scarce, censorship-resistant digital money—often compared to digital gold. Unlike fiat currencies whose supply central banks can expand, Bitcoin’s issuance schedule is fixed in open-source code: at most 21,000,000 BTC will ever be mined, and the block reward paid to miners drops by 50% every 210,000 blocks (~4 years).',
            'Because Bitcoin has no CEO, no earnings, and no dividends, its price is driven by global liquidity, institutional and ETF adoption, sovereign/monetary hedging demand, and speculative leverage cycles.',
          ],
        },
        {
          heading: 'Proof of Work (PoW) vs. Proof of Stake (PoS)',
          body: [
            'Every blockchain needs a consensus mechanism so strangers around the world agree on which transactions are valid.',
          ],
          table: {
            caption: 'Comparing the two dominant blockchain security models',
            headers: ['Dimension', 'Proof of Work (Bitcoin)', 'Proof of Stake (Ethereum, Solana)'],
            rows: [
              ['Who validates blocks?', 'Miners running specialized ASIC hardware', 'Validators locking ("staking") native coins'],
              ['Cost to attack network', 'Massive electricity + physical hardware outlay', 'Buying & risking billions in staked tokens (slashed if dishonest)'],
              ['Energy usage', 'High (real-world thermodynamic anchor)', 'Over 99% lower than Proof of Work'],
              ['Native staking yield?', 'No (pure non-yielding scarce asset)', 'Yes (typically ~2%–7% paid in native token; carries lockup/price risk)'],
            ],
          },
        },
        {
          heading: 'Why 24/7 Global Liquidity Creates Extreme Volatility',
          body: [
            'Stock exchanges pause overnight and on weekends and have circuit breakers when prices plunge. Crypto trades continuously across dozens of global exchanges with high retail leverage. On quiet Sunday nights, thin order books can amplify a sudden news headline into a 10% move in minutes—which is why position sizing matters more in crypto than almost any other asset class.',
          ],
        },
      ],
      practice: [
        {
          label: 'Track Bitcoin Live on Market Check',
          href: '/asset/btc/',
          note: 'Monitor live BTC price, moving averages, market cap, and ranked crypto news.',
        },
        {
          label: 'Compare Bitcoin vs. Ethereum',
          href: '/compare/btc-vs-eth/',
          note: 'Side-by-side return, drawdown, and volatility comparison.',
        },
      ],
      sources: ['bitcoin-whitepaper', 'ethereum-docs', 'coingecko-learn'],
    },
    {
      slug: 'layer-1-vs-layer-2-blockchains',
      title: 'Layer 1 vs. Layer 2 Blockchains Explained Clearly',
      summary:
        'Why Ethereum, Bitcoin, and Solana are Layer 1s, why Layer 2 rollups like Arbitrum, Optimism, and Base exist, how gas fees work, and what trade-offs each makes.',
      minutes: 9,
      keyTakeaways: [
        'A Layer 1 (L1) is a standalone base blockchain with its own independent security and validator set (Bitcoin, Ethereum, Solana).',
        'A Layer 2 (L2) is a scaling network built on top of an L1 (such as Arbitrum, Optimism, Base, or Bitcoin’s Lightning Network) that batches thousands of fast, cheap transactions and settles cryptographic proof back to the L1.',
        'Ethereum uses a modular strategy (high-security L1 + cheap L2 rollups), while Solana uses an integrated monolithic strategy (fast, low-fee execution directly on L1).',
        'Every blockchain faces the "Blockchain Trilemma"—balancing decentralization, security, and high-throughput scalability.',
      ],
      sections: [
        {
          heading: 'The Highway Analogy: Base Settlement vs. Express Lanes',
          body: [
            'Think of a Layer 1 like Ethereum or Bitcoin as the federal court system or central settlement vault: extraordinarily secure, globally decentralized, and hard to censor—but deliberately limited in how many transactions it can process per second so everyday computers can still verify the chain.',
            'When millions of users trade, mint, or transfer stablecoins at the same time on Ethereum L1, competition for scarce block space pushes transaction fees ("gas") from $1 to $20+. Layer 2 networks solve this by running high-speed express lanes off the main chain, compressing thousands of transactions into a single small batch, and anchoring the final result back onto Ethereum L1.',
          ],
        },
        {
          heading: 'Comparing Layer 1 Architectures & Layer 2 Rollups',
          body: [
            'Understanding the structural differences between major chains helps you evaluate real network adoption rather than marketing buzzwords.',
          ],
          table: {
            caption: 'Layer 1 networks vs. Layer 2 scaling networks',
            headers: ['Category', 'Examples', 'How It Works', 'Primary Trade-Off'],
            rows: [
              ['Store-of-Value L1', 'Bitcoin (BTC)', 'Simple, ultra-conservative PoW settlement ledger', 'Slow base throughput (~7 TPS); limited native smart contracts'],
              ['Modular Smart-Contract L1', 'Ethereum (ETH)', 'Decentralized settlement layer + L2 rollup ecosystem', 'L1 fees spike in surges; UX split across multiple L2s'],
              ['High-Throughput Monolithic L1', 'Solana (SOL)', 'Parallel execution on high-spec validators directly on L1', 'Sub-cent unified UX, but higher validator hardware requirements'],
              ['Optimistic Rollup (L2)', 'Arbitrum, Optimism, Base', 'Batches txns to Ethereum; assumes valid unless fraud-proved', 'Cheap & fast; native withdrawal bridge to L1 takes ~7 days (fast bridges bypass)'],
              ['Zero-Knowledge Rollup (L2)', 'ZKsync, Starknet, Scroll', 'Posts mathematical validity proofs directly to Ethereum L1', 'Fast cryptographic finality; higher proving complexity'],
              ['Payment Channel L2', 'Bitcoin Lightning Network', 'Off-chain peer-to-peer payment channels settled on BTC', 'Near-instant micro-payments; requires channel liquidity management'],
            ],
          },
        },
        {
          heading: 'What Gas Fees and Finality Mean for Everyday Users',
          body: [
            'Whenever you send tokens or swap on a blockchain, you pay a network transaction fee called "gas" in that network’s native token (ETH on Ethereum and most Ethereum L2s, SOL on Solana, BTC on Bitcoin). If you hold $500 of USDC on Ethereum L1 but $0 of ETH, you cannot move your USDC until you add a small amount of ETH for gas.',
            'Finality is how long it takes until a transaction is practically irreversible: roughly 60 minutes for 6 Bitcoin confirmations, ~12–15 minutes for economic finality on Ethereum, and seconds on Solana.',
          ],
          callout: {
            type: 'warning',
            title: 'Network Mismatch Mistake Costs Beginners Millions',
            text: 'Sending USDC from an exchange on Base or Arbitrum to a wallet or deposit address that only accepts Ethereum L1—or sending tokens to the wrong chain—can permanently strand your funds. Always match the withdrawal network and deposit network identically, and send a $5 test transfer first.',
          },
        },
        {
          heading: 'Investment Takeaway: Where Does Value Accrue?',
          body: [
            'Do not assume every Layer 2 governance token captures the same value as a Layer 1 asset. Many L2 tokens (such as ARB or OP) primarily grant governance votes rather than direct fee revenue, whereas L1 tokens like ETH and SOL are required to pay network gas and secure consensus. Always check why a token needs to exist before investing.',
          ],
        },
      ],
      practice: [
        {
          label: 'Inspect Ethereum (ETH) Live',
          href: '/asset/eth/',
          note: 'Track ETH market cap, trend metrics, and ecosystem headlines.',
        },
        {
          label: 'Inspect Solana (SOL) Live',
          href: '/asset/sol/',
          note: 'Compare SOL’s market cap and volatility against ETH and BTC.',
        },
      ],
      sources: ['ethereum-docs', 'bitcoin-whitepaper', 'coingecko-learn'],
    },
    {
      slug: 'stablecoins-wrapped-tokens-and-rwas',
      title: 'Stablecoins, Wrapped Tokens & Real-World Assets (RWAs)',
      summary:
        'How USDC, USDT, and decentralized stablecoins maintain their $1 peg, why algorithmic stablecoins imploded, and how tokenized Treasuries work.',
      minutes: 8,
      keyTakeaways: [
        'Stablecoins are blockchain tokens engineered to track $1.00 USD so traders, businesses, and global users can move dollar value 24/7 without banking delays.',
        'Fiat-backed stablecoins (USDC, USDT) hold reserves of cash and short-term U.S. Treasuries off-chain; their main risks are reserve transparency, banking custody, and issuer freeze controls.',
        'Crypto-collateralized stablecoins (DAI / USDS) require more than $1 of crypto or T-Bill collateral locked in smart contracts for every $1 minted.',
        'Unbacked algorithmic stablecoins (like Terra/UST in 2022) rely on circular confidence and can collapse to near zero in a death spiral—avoid them completely.',
      ],
      sections: [
        {
          heading: 'Why Stablecoins Are Crypto’s Biggest Real-World Use Case',
          body: [
            'Even skeptics of volatile cryptocurrencies recognize why stablecoins process trillions of dollars in annual settlement volume: moving $10,000 across borders through correspondent banks can take 3 business days and cost $40+ in wire and FX fees. Sending USDC on an L2 or Solana settles in seconds for less than a penny, 24 hours a day.',
            'Inside crypto markets, stablecoins also serve as dry powder—allowing traders to exit volatile coins into dollars without waiting for bank transfers.',
          ],
        },
        {
          heading: 'The Three Stablecoin Designs—and Their Risk Profiles',
          body: [
            'Not all "$1 tokens" are created equal. Every major depeg event in crypto history came from misunderstanding what actually backs the peg.',
          ],
          table: {
            caption: 'Comparing stablecoin architectures and failure modes',
            headers: ['Model', 'Examples', 'How the $1 Peg Works', 'Key Risk'],
            rows: [
              ['Fiat-Backed (Centralized)', 'USDC (Circle), USDT (Tether), PYUSD', 'Issuer holds cash + short-term U.S. T-Bills in regulated reserves; 1:1 redemption', 'Banking partner stress (e.g., SVB weekend in 2023), reserve audit quality, issuer address freezes'],
              ['Over-Collateralized Crypto / RWA', 'DAI / USDS (Sky/Maker), LUSD', 'Smart contracts lock >120%–150% value in ETH/T-Bills; auto-liquidates undercollateralized vaults', 'Smart contract bugs, sharp collateral crashes, governance changes'],
              ['Algorithmic / Unbacked', 'UST (collapsed 2022)', 'Uses an endogenous sister token to expand/contract supply with no full external backing', 'Bank-run death spiral to $0; fundamentally fragile'],
            ],
          },
          callout: {
            type: 'warning',
            title: 'Where Does "Stablecoin Yield" Come From?',
            text: 'If a platform offers 4%–5% on USDC backed by real U.S. Treasury Bills, you know the source of the yield. If a protocol promises 18%–30% "safe" yield on stablecoins, ask who is paying that interest—usually leveraged speculators, unsustainable token emissions, or hidden insolvency risk.',
          },
        },
        {
          heading: 'Wrapped Tokens & Tokenized Real-World Assets (RWAs)',
          body: [
            'Because Bitcoin does not run natively on Ethereum, "wrapped" tokens like WBTC or cbBTC let a custodian hold 1 real BTC in reserve and mint 1 ERC-20 token on Ethereum for DeFi use. Wrapped tokens add custodian and bridge risk on top of the underlying coin’s price risk.',
            'Real-World Assets (RWAs)—such as tokenized U.S. Treasury funds issued by traditional asset managers like BlackRock (BUIDL) or Franklin Templeton—bring traditional yield-bearing securities directly onto blockchains for 24/7 settlement.',
          ],
        },
        {
          heading: 'Practical Rules for Holding Stablecoins',
          body: [
            'Treat stablecoins as short-term settlement tools—not FDIC-insured bank accounts. Favor transparent, heavily audited fiat-backed coins like USDC for temporary parking, and move long-term cash reserves back into FDIC-insured savings or Treasury money market funds where you earn the U.S. Treasury yield directly.',
          ],
        },
      ],
      practice: [
        {
          label: 'Track Stablecoins & Top Crypto Market Caps',
          href: '/markets/',
          note: 'See USDT, USDC, BTC, ETH, and SOL rankings side by side.',
        },
      ],
      sources: ['bis-stablecoins', 'ethereum-docs', 'coingecko-learn'],
    },
    {
      slug: 'crypto-tokenomics-and-valuation',
      title: 'Crypto Tokenomics: Market Cap, FDV, Unlocks & Real Usage',
      summary:
        'How to avoid getting dumped on by insiders: reading Circulating Supply vs. Fully Diluted Valuation (FDV), emission schedules, TVL, and real protocol fee revenue.',
      minutes: 8,
      keyTakeaways: [
        'Circulating Market Cap = Price × Coins Currently Trading; Fully Diluted Valuation (FDV) = Price × Maximum Total Supply that will ever exist.',
        'A "low float, high FDV" token (for example, only 10% of supply circulating today) faces relentless selling pressure as venture investors and teams unlock the remaining 90%.',
        'High APY staking rewards paid in newly printed tokens are often inflation dilution—not real economic profit.',
        'Healthy protocols show organic users, durable Total Value Locked (TVL), and real fee revenue that users willingly pay without temporary token subsidies.',
      ],
      sections: [
        {
          heading: 'Market Cap vs. Fully Diluted Valuation (FDV)',
          body: [
            'In stocks, share count usually changes slowly. In newly launched crypto tokens, circulating supply can double or triple in a single year as locked insider allocations vest. That makes FDV the single most important sanity check before buying any altcoin.',
            'Imagine a new token trades at $2.00 with 100 million circulating tokens ($200M Market Cap), but 1 billion total tokens exist ($2.0B FDV). Over the next 24 months, 900 million locked tokens unlock for early investors and foundation grants. Even if demand doubles, the token’s price can still fall 50% simply absorbing the new supply.',
          ],
          callout: {
            type: 'example',
            title: 'Worked Example: The Unlock Dilution Trap',
            text: 'Token A has a $300M Market Cap and $300M FDV (100% unlocked—like Bitcoin’s 94%+ mined supply). Token B has a $300M Market Cap and $3.0B FDV (only 10% unlocked). For Token B’s price to merely stay flat while the rest unlocks, buyers must inject $2.7 billion of fresh net capital.',
          },
        },
        {
          heading: 'The Tokenomics Checklist Before Buying Any Coin',
          body: [
            'Run every non-Bitcoin crypto asset through five quick questions using public trackers (CoinGecko, DefiLlama, TokenUnlocks):',
          ],
          table: {
            caption: 'Five-point crypto tokenomics audit',
            headers: ['Metric', 'Healthier Sign', 'Warning Sign'],
            rows: [
              ['Float Ratio (Circulating ÷ Max Supply)', '> 65% already circulating', '< 25% circulating with huge upcoming insider cliffs'],
              ['Inflation / Emission Rate', 'Low (< 3%–5%/yr) or capped/deflationary', '20%–100%+ annual token printing to bribe liquidity'],
              ['Token Utility & Value Capture', 'Required for gas, security, or verifiable fee burn/share', 'Purely symbolic "governance" token with zero economic sink'],
              ['Protocol Fees vs. Incentives', 'Real users pay more in fees than protocol prints in rewards', 'Usage collapses the day reward farming ends'],
              ['Holder Concentration', 'Broadly distributed across thousands of wallets', 'Top 10 non-exchange wallets hold > 50% of supply'],
            ],
          },
        },
        {
          heading: 'Understanding TVL, Active Addresses & Fee Revenue',
          body: [
            'Total Value Locked (TVL) measures the dollar value of assets deposited inside a chain’s DeFi applications (lending, decentralized exchanges, liquid staking). Compare a protocol’s Market Cap to its TVL and annualized real fee revenue—just like comparing a stock’s Market Cap to its sales and Free Cash Flow.',
            'Be skeptical of raw "daily transactions" or "active addresses" on ultra-cheap chains, because bots and airdrop farmers can cheaply generate millions of fake wallets. Paid transaction fees are much harder to fake.',
          ],
        },
        {
          heading: 'Why Most Altcoins Never Regain Their Prior Highs',
          body: [
            'Historical crypto cycles are brutal: while Bitcoin and Ethereum have repeatedly survived 75%+ bear markets and reached new all-time highs in later cycles, the vast majority of speculative small-cap altcoins from 2017 and 2021 still trade 80%–99% below their peaks. If you allocate to crypto at all, anchor heavily in the highest-conviction majors rather than chasing obscure micro-caps.',
          ],
        },
      ],
      practice: [
        {
          label: 'Compare Crypto Market Caps & Ranks',
          href: '/markets/',
          note: 'Filter by Crypto to see top assets ranked by real market capitalization.',
        },
        {
          label: 'Read the Crypto Fear & Greed Guide',
          href: '/learn/crypto-fear-and-greed/',
          note: 'Understand sentiment extremes in 24/7 digital asset markets.',
        },
      ],
      sources: ['coingecko-learn', 'ethereum-docs', 'sec-investor'],
    },
    {
      slug: 'spot-etfs-vs-self-custody-security',
      title: 'Spot ETFs vs. Exchanges vs. Self-Custody Security',
      summary:
        'Choosing the safest way to own Bitcoin or Ethereum—comparing Spot ETFs inside your brokerage/IRA, regulated exchanges, and hardware wallets—plus sensible portfolio sizing.',
      minutes: 8,
      keyTakeaways: [
        'Spot Bitcoin and Ethereum ETFs (such as IBIT, FBTC, ETHA) let you hold crypto exposure inside your existing brokerage or Roth IRA with SIPC brokerage custody, simple 1099 taxes, and zero seed-phrase risk.',
        'Keeping large sums on a crypto exchange exposes you to platform insolvency (as seen in FTX and Celsius)—exchange balances are not FDIC or SIPC insured.',
        'Self-custody with a reputable hardware wallet gives you true sovereign ownership ("not your keys, not your coins"), but makes YOU 100% responsible for offline seed-phrase backups and inheritance planning.',
        'For most everyday investors, keeping total crypto allocation modest (0%–10% of investable net worth) captures upside without putting retirement security at risk.',
      ],
      sections: [
        {
          heading: 'Three Ways to Hold Crypto: Pick the Risk You Can Manage',
          body: [
            'How you hold crypto is just as important as what you buy. Each custody method trades convenience, tax simplicity, and sovereign control differently:',
          ],
          table: {
            caption: 'Spot ETF vs. Regulated Exchange vs. Hardware Wallet Self-Custody',
            headers: ['Method', 'Best For', 'Pros', 'Main Risks'],
            rows: [
              ['Spot Crypto ETF (IBIT, FBTC, ETHA)', 'Most everyday & retirement investors', 'Works in Roth IRA/401(k), clean 1099 taxes, no seed phrase to lose, low ~0.20%–0.25% fee', 'Cannot send on-chain or use DeFi; trades market hours only'],
              ['Regulated Crypto Exchange', 'Small active balances or on-ramp/off-ramp', '24/7 trading, easy bank transfers, wide token access', 'Not FDIC/SIPC insured; exchange hack, freeze, or bankruptcy risk'],
              ['Hardware Wallet (Self-Custody)', 'Long-term holders wanting direct ownership', 'You control private keys directly; immune to exchange insolvency', 'Losing seed phrase = permanent total loss; phishing/malicious contract approvals'],
            ],
          },
        },
        {
          heading: 'Non-Negotiable Security Rules for Self-Custody',
          body: [
            'If you choose to self-custody significant funds on-chain, follow institutional hygiene from day one:',
          ],
          bullets: [
            'Buy hardware wallets (e.g., Ledger, Trezor, Coldcard, BitBox) ONLY directly from the official manufacturer—never from third-party resellers.',
            'Write your 12- or 24-word recovery seed phrase physically on paper or stamped steel—NEVER type it into a phone, cloud drive, screenshot, password manager, or website.',
            'Never connect your long-term cold-storage vault wallet to random DeFi apps or airdrop links; use a separate small "hot wallet" for active experiments.',
            'Use a hardware security key (YubiKey) or authenticator app—never SMS text codes—on exchange and email logins to prevent SIM-swap theft.',
            'Document a clear, secure inheritance plan so your spouse or family knows how to recover assets if something happens to you.',
          ],
          callout: {
            type: 'rule',
            title: 'The Golden Rule of Seed Phrases',
            text: 'No legitimate support agent, wallet maker, exchange, or government agency will EVER ask for your 12- or 24-word recovery phrase. Anyone asking for it is stealing your funds 100% of the time.',
          },
        },
        {
          heading: 'Sizing Crypto Safely Inside a Diversified Portfolio',
          body: [
            'Because Bitcoin and Ethereum historically experience 3x to 5x the volatility of the S&P 500, a small allocation punches far above its weight in portfolio impact. A 5% allocation that doubles adds +5% to your net worth; if it falls 70%, your total portfolio only dips 3.5%—allowing you to stay calm and rebalance rather than panic.',
            'Never invest emergency cash, rent money, or borrowed margin into crypto.',
          ],
        },
      ],
      practice: [
        {
          label: 'Track BTC & ETFs Together in Portfolio',
          href: '/portfolio/',
          note: 'See your exact percentage weight in crypto vs. stocks, ETFs, and gold.',
        },
      ],
      sources: ['bitcoin-whitepaper', 'ethereum-docs', 'nist-security', 'sec-investor'],
    },
  ],
};

export const QUIZ_4: CourseQuiz = {
  slug: 'crypto-fundamentals',
  courseSlug: 'crypto-fundamentals',
  title: 'Crypto Fundamentals & Security Quiz',
  level: 'intermediate',
  description:
    'Verify your understanding of Bitcoin, Layer 1 vs. Layer 2 rollups, stablecoin models, FDV tokenomics, and custody security.',
  questions: [
    {
      q: 'What is the maximum number of Bitcoins that can ever be created under Bitcoin’s consensus rules?',
      options: ['10 million', '21 million', '100 million', 'Unlimited, inflating 5% per year'],
      answer: 1,
      explain:
        'Bitcoin’s protocol caps total supply at 21 million BTC, with block issuance halving roughly every four years.',
    },
    {
      q: 'What is the primary purpose of Ethereum Layer 2 rollups such as Arbitrum, Optimism, and Base?',
      options: [
        'To replace Bitcoin’s Proof of Work with bank wires',
        'To process transactions faster and far more cheaply off-chain while inheriting settlement security from Ethereum Layer 1',
        'To guarantee stablecoin yields of 20% APY',
        'To eliminate the need for private keys',
      ],
      answer: 1,
      explain:
        'Layer 2 rollups batch thousands of fast, low-fee transactions and post compressed data and cryptographic proofs back to Ethereum L1 for security.',
    },
    {
      q: 'Why are unbacked algorithmic stablecoins (such as Terra/UST in 2022) considered fundamentally fragile?',
      options: [
        'They hold too many U.S. Treasury Bills',
        'They rely on circular market confidence in a volatile sister token rather than full external reserves, enabling death spirals',
        'They require a 7-day wait to settle on bank holidays',
        'They can only be bought inside Roth IRAs',
      ],
      answer: 1,
      explain:
        'Without full external collateral backing, a loss of confidence triggers a reflexive bank run where minting the sister token crashes its price and breaks the $1 peg permanently.',
    },
    {
      q: 'A new altcoin has a $150 million Circulating Market Cap but a $3.0 billion Fully Diluted Valuation (FDV). What does that tell you?',
      options: [
        '95% of the supply is already unlocked and circulating',
        'Only 5% of total supply is circulating today—meaning massive future token unlocks could create heavy selling pressure',
        'The token is backed 20-to-1 by U.S. dollars',
        'The token is guaranteed to rise 20x',
      ],
      answer: 1,
      explain:
        '$150M ÷ $3.0B = 5% circulating float. The remaining 95% of tokens will eventually unlock and enter the market, diluting early buyers unless demand expands dramatically.',
    },
    {
      q: 'Which is the safest place to store a hardware wallet’s 24-word recovery seed phrase?',
      options: [
        'In a screenshot backed up to iCloud or Google Photos',
        'In a pinned email draft to yourself',
        'Written offline on archival paper or stamped metal, stored securely away from any internet-connected device',
        'Shared with exchange customer support for backup',
      ],
      answer: 2,
      explain:
        'Never expose a recovery seed phrase to any camera, keyboard, cloud drive, or website—offline physical backup protects against remote hacks and phishing.',
    },
    {
      q: 'What is a key advantage of holding Bitcoin via a U.S. Spot Bitcoin ETF (like IBIT or FBTC) inside a brokerage or Roth IRA?',
      options: [
        'You can directly send Bitcoin on-chain at 3 AM Sunday',
        'Zero seed-phrase management risk, simple tax reporting (or tax-free growth in a Roth IRA), and standard brokerage custody',
        'Guaranteed protection against 50% Bitcoin price drops',
        'No expense ratio of any kind',
      ],
      answer: 1,
      explain:
        'Spot ETFs integrate seamlessly into traditional and retirement accounts without self-custody operational risk, though they still carry 100% of Bitcoin’s market price volatility.',
    },
  ],
};
