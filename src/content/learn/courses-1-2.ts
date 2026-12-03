/**
 * Stage 1 & Stage 2 of the Market Check Investing Academy:
 *   Course 1: Investing Foundations & Money Safety
 *   Course 2: Stocks, ETFs, Indexes & Reading Every Number
 */
import type { Course, CourseQuiz } from './types';

export const COURSE_1: Course = {
  slug: 'foundations',
  stage: 1,
  title: 'Investing Foundations & Money Safety',
  shortTitle: 'Foundations',
  level: 'beginner',
  color: '#2fd480',
  tagline: 'Build a rock-solid financial base before you buy your first share.',
  description:
    'If you are sitting on your first $5,000, $25,000, or $100,000 and want to put it to work safely without paying a 1% annual advisor fee, start here. You will learn the exact order of operations, how compounding and inflation shape real wealth, how brokerage orders and fees actually work, and how to outsmart your own emotions.',
  outcomes: [
    'Follow a clear financial order of operations before investing a single dollar',
    'Tell the difference between nominal returns, real returns, and fee drag',
    'Place market, limit, and stop orders safely while understanding SIPC and T+1 settlement',
    'Decide between lump-sum investing and dollar-cost averaging using empirical data',
    'Spot common behavioral traps, high-fee products, and outright financial scams',
  ],
  lessons: [
    {
      slug: 'before-you-invest-first-10k',
      title: 'Before You Invest Your First $10,000',
      summary:
        'The pre-investing checklist: emergency reserves, high-interest debt payoff, account order of operations, and how FDIC/SIPC protection actually works.',
      minutes: 8,
      keyTakeaways: [
        'Keep 3 to 6 months of core living expenses in liquid cash (high-yield savings or Treasury money market) so a market drop never forces you to sell investments at a loss.',
        'Paying off credit-card or personal debt above 7%–8% APR delivers a guaranteed, tax-free return that beats most risk-adjusted investments.',
        'Use tax-advantaged accounts (401(k) employer match, Roth IRA, HSA) before a regular taxable brokerage account whenever you qualify.',
        'FDIC insures bank deposits up to $250,000; SIPC protects missing brokerage assets up to $500,000 if a broker fails—neither protects against normal market price drops.',
      ],
      sections: [
        {
          heading: 'Why Preparation Beats Picking the Perfect Ticker',
          body: [
            'Most beginners ask "What should I buy?" when the more profitable first question is "Is my cash buffer strong enough that I will never be forced to sell during a downturn?" Every serious bear market—2008, March 2020, 2022—punishes investors who invested money they needed for rent, taxes, or an unexpected medical bill within the next 12 to 24 months.',
            'Think of your money in three buckets: immediate operating cash (checking), an emergency buffer (3–6 months of bare-bones expenses in a high-yield savings account or short-term Treasury fund), and long-term capital you will not touch for at least five years. Only the third bucket belongs in volatile assets like stocks or crypto.',
          ],
          callout: {
            type: 'rule',
            title: 'The 5-Year Rule for Equities',
            text: 'If you need cash for a home down payment, tuition, or taxes inside 1–3 years, keep it in insured cash, short-term T-Bills, or money market funds—not the stock market. Stocks reward multi-year patience and punish short deadlines.',
          },
        },
        {
          heading: 'The Investing Order of Operations',
          body: [
            'Before choosing individual funds or stocks, route every new dollar through a repeatable priority waterfall. This order is used by fee-only fiduciaries because it captures free employer matches, eliminates guaranteed negative compounding from debt, and minimizes lifetime taxes.',
          ],
          table: {
            caption: 'Standard self-directed investor priority waterfall (U.S. framework)',
            headers: ['Priority', 'Destination', 'Why it comes here'],
            rows: [
              ['1', 'Starter emergency cash (1 month of bills)', 'Stops small emergencies from landing on credit cards.'],
              ['2', '401(k) / 403(b) up to full employer match', 'An instant 50%–100% risk-free return on matched dollars.'],
              ['3', 'Pay off high-interest debt (> 7%–8% APR)', 'Guaranteed after-tax return; eliminates compounding drag.'],
              ['4', 'Full emergency fund (3–6 months expenses)', 'Protects your portfolio from forced selling in recessions.'],
              ['5', 'HSA (if HDHP-eligible) & Roth / Traditional IRA', 'Tax-free or tax-deferred compounding over decades.'],
              ['6', 'Max remaining 401(k) / workplace plan', 'Reduces current taxable income or builds Roth space.'],
              ['7', 'Low-cost taxable brokerage account', 'Unlimited contributions, full liquidity, favorable long-term capital gains rates.'],
            ],
          },
        },
        {
          heading: 'Understanding FDIC vs. SIPC Account Safety',
          body: [
            'When you move tens of thousands of dollars into a brokerage firm, knowing what happens if the institution fails gives you real peace of mind. Banks and brokerages use two completely different safety nets.',
            'Bank checking, savings, and CD accounts are covered by FDIC insurance (or NCUA for credit unions) up to $250,000 per depositor, per insured bank, per ownership category. Brokerage accounts are covered by SIPC up to $500,000 per customer (including a $250,000 limit for cash) if the brokerage goes insolvent and customer securities are missing. Brokerage firms are also legally required to segregate customer shares from corporate operating funds.',
          ],
          bullets: [
            'SIPC protects against broker bankruptcy and missing shares—never against a stock or ETF falling in price.',
            'Cryptocurrencies held on crypto exchanges are generally NOT covered by FDIC or SIPC insurance.',
            'Always enable hardware-key or authenticator-app 2FA (not SMS) on every financial login.',
          ],
        },
        {
          heading: 'Handling a Large Starting Sum Safely',
          body: [
            'If you are starting with $25,000, $100,000, or an inheritance, do not feel pressured to deploy it on day one. Park the cash in a reputable brokerage settlement money market fund or short-term Treasury ETF while you complete this curriculum, decide on your asset allocation, and write a simple one-page plan.',
            'Two calm weeks of earning ~4% annualized in cash while you design a disciplined allocation will protect you from mistakes that cost far more than two weeks of missed market gains.',
          ],
        },
      ],
      practice: [
        {
          label: 'Explore the Market Check Dashboard',
          href: '/',
          note: 'See live stocks, ETFs, yields, commodities, and crypto in one clean view.',
        },
        {
          label: 'Run the Compound Growth Calculator',
          href: '/tools/',
          note: 'Model how starting savings and monthly contributions grow over 10–30 years.',
        },
      ],
      sources: ['sec-investor', 'sipc', 'irs-ira', 'bogleheads', 'nist-security'],
    },
    {
      slug: 'compounding-inflation-real-returns',
      title: 'Compounding, Inflation & Real Returns',
      summary:
        'Why time in the market drives wealth, how the Rule of 72 works, and why a 4% return during 3% inflation barely grows purchasing power.',
      minutes: 7,
      keyTakeaways: [
        'Compounding means your returns earn returns of their own; the final decade of a 30-year horizon typically generates more dollars than the first two decades combined.',
        'The Rule of 72 estimates doubling time: divide 72 by your annual return percentage (e.g., 72 ÷ 8% ≈ 9 years).',
        'Nominal return is the headline percentage; real return subtracts inflation and tells you how much actual purchasing power you gained.',
        'Holding pure cash for decades feels safe in nominal terms while quietly losing purchasing power to inflation every single year.',
      ],
      sections: [
        {
          heading: 'How Compound Growth Accelerates Late in the Curve',
          body: [
            'Linear growth adds the same dollar amount every year. Compound growth multiplies the entire balance—your original contributions plus every prior dollar of dividends and capital gains—by the growth rate each year. That creates a hockey-stick curve that looks slow in years 1 through 7 and dramatic in years 15 through 30.',
            'The formula is simple: Future Value = Principal × (1 + r)^t, where r is the annual return rate and t is the number of years. Because t is in the exponent, adding five extra years of compounding often beats doubling your contribution rate later in life.',
          ],
          table: {
            caption: 'How $25,000 grows with zero extra contributions at different annual return rates',
            headers: ['Annual Return', '10 Years', '20 Years', '30 Years', 'Doubling Time (Rule of 72)'],
            rows: [
              ['2% (Low-yield cash)', '$30,475', '$37,149', '$45,284', '~36 years'],
              ['4.5% (Treasury / bonds)', '$38,824', '$60,293', '$93,633', '~16 years'],
              ['7% (Real equity average)', '$49,179', '$96,742', '$190,306', '~10.3 years'],
              ['10% (Nominal U.S. stock avg)', '$64,844', '$168,188', '$436,235', '~7.2 years'],
            ],
          },
        },
        {
          heading: 'Nominal vs. Real Returns: The Hidden Tax of Inflation',
          body: [
            'If your portfolio grows 8% in a year when consumer prices (CPI) rise 3%, your nominal return is 8%, but your real purchasing-power return is roughly 4.85%—computed precisely as (1.08 ÷ 1.03) − 1.',
            'Inflation is why leaving $100,000 in a 0.05% checking account is not "zero risk." At 3% average inflation, $100,000 loses roughly a quarter of its real buying power in 10 years and nearly half in 23 years. Investing in productive assets—businesses, real estate, inflation-linked bonds—is how you stay ahead of rising prices.',
          ],
          callout: {
            type: 'example',
            title: 'Worked Example: Cash vs. Diversified Equities Over 20 Years',
            text: 'At 3% annual inflation, an item costing $1,000 today will cost $1,806 in 20 years. Cash sitting at 1% turns $100,000 into $122,019 nominal—worth just $67,560 in today’s dollars. A diversified portfolio compounding at 8% nominal turns $100,000 into $466,096 nominal—worth ~$258,000 in today’s purchasing power.',
          },
        },
        {
          heading: 'Arithmetic Average vs. Compound Annual Growth Rate (CAGR)',
          body: [
            'Watch out for marketing materials that quote simple arithmetic averages instead of compound annual growth rate (CAGR). Volatility drags compound returns below the simple average.',
            'Suppose an investment rises +50% in Year 1 ($10,000 → $15,000) and falls −50% in Year 2 ($15,000 → $7,500). Its arithmetic average return is 0% ((+50% − 50%) ÷ 2), yet you actually lost 25% of your money! Protecting against catastrophic drawdowns mathematically accelerates long-term compounding.',
          ],
          bullets: [
            'A 20% loss requires a +25% gain to break even.',
            'A 50% loss requires a +100% gain to break even.',
            'An 80% loss requires a +400% gain just to get back to flat.',
          ],
        },
        {
          heading: 'Putting Compounding to Work Automatically',
          body: [
            'Three practical habits maximize compounding: reinvest dividends automatically (DRIP), automate monthly transfers on payday so you never rely on willpower, and minimize friction from unnecessary taxes and fees.',
          ],
        },
      ],
      practice: [
        {
          label: 'Open the Compound Growth & Fee Drag Calculators',
          href: '/tools/',
          note: 'Adjust starting balance, monthly deposit, expected return, and time horizon.',
        },
      ],
      sources: ['sec-compound', 'bls-cpi', 'khan-finance', 'mit-ocw'],
    },
    {
      slug: 'brokerages-orders-and-fees',
      title: 'Brokerage Accounts, Order Types & Hidden Fees',
      summary:
        'How to choose a brokerage, read bid-ask spreads, use limit vs. market orders cleanly, understand T+1 settlement, and calculate the true cost of a 1% fee.',
      minutes: 9,
      keyTakeaways: [
        'Use limit orders rather than market orders whenever liquidity is thin, volatility is elevated, or you trade outside regular market hours.',
        'Commission-free trading does not mean zero cost: bid-ask spreads, fund expense ratios, and advisor AUM fees still compound against you.',
        'A 1.00% annual advisory or fund fee does not take 1% of your wealth—over 30 years it can consume more than 25% of your final portfolio value.',
        'U.S. stock and ETF trades settle in one business day (T+1), meaning cash or shares formally exchange hands the next market day.',
      ],
      sections: [
        {
          heading: 'What to Look for in a Self-Directed Brokerage',
          body: [
            'Modern mainstream U.S. brokerages (such as Vanguard, Fidelity, Charles Schwab, and Interactive Brokers) offer $0 online commissions on U.S. stocks and ETFs, fractional shares or low minimums, SIPC membership, and access to Treasury auctions and low-cost index ETFs.',
            'Prioritize boring reliability over gamified apps: look for strong customer support, clean tax reporting (1099-B / 1099-DIV), transparent cash sweep rates (how much interest your uninvested cash earns automatically), and robust two-factor security.',
          ],
        },
        {
          heading: 'Bid, Ask, and the Order Types Every Investor Needs',
          body: [
            'Every tradable asset shows two live prices: the Bid (the highest price a buyer is currently willing to pay) and the Ask (the lowest price a seller is currently willing to accept). The gap between them is the bid-ask spread. Major ETFs like SPY or VOO often have a 1-cent spread; thinly traded small-caps or options can have spreads of 1% to 5%.',
            'Choosing the right order type decides whether you prioritize instant execution or price protection.',
          ],
          table: {
            caption: 'Core brokerage order types and when to use each',
            headers: ['Order Type', 'What It Does', 'Best Use Case', 'Main Risk'],
            rows: [
              ['Market Order', 'Executes immediately at the best available price', 'Ultra-liquid large ETFs/stocks during regular market hours', 'Price slippage during fast spikes or wide spreads'],
              ['Limit Order', 'Executes only at your chosen price or better', 'Most stock, ETF, crypto, and all extended-hours trades', 'May not fill if price moves away'],
              ['Stop-Loss (Stop Market)', 'Triggers a market order once price touches your stop', 'Automated downside exit on liquid positions', 'Can fill far below stop if a stock gaps down overnight'],
              ['Stop-Limit', 'Triggers a limit order once your stop price is hit', 'Controlling minimum exit price during volatile swings', 'May go unfilled during a sharp gap down'],
            ],
          },
          callout: {
            type: 'tip',
            title: 'Simple Limit-Order Habit',
            text: 'When buying an ETF during regular hours (9:30 AM – 4:00 PM ET), placing a marketable limit order right at or 1–2 cents above the current Ask gives you near-instant execution while completely protecting you from a sudden flash spike.',
          },
        },
        {
          heading: 'Expense Ratios & the Brutal Math of 1% Annual Fees',
          body: [
            'Every ETF and mutual fund charges an annual Expense Ratio—a percentage automatically deducted from the fund’s assets each year. Broad market index ETFs like VOO, VTI, or SCHB charge around 0.03% ($3 per $10,000 invested per year). Actively managed mutual funds often charge 0.65% to 1.20%, and traditional percentage-based financial advisors frequently layer another 1.00% Assets Under Management (AUM) fee on top.',
            'Because fees are charged on your entire balance every year—good years and bad years alike—they quietly confiscate the exact compounding that you took market risk to earn.',
          ],
          table: {
            caption: 'Impact of annual fees on a $100,000 portfolio earning 7% gross over 30 years',
            headers: ['Annual All-In Fee', 'Net Annual Return', 'Ending Balance (30 Yr)', 'Wealth Lost to Fees'],
            rows: [
              ['0.03% (DIY Index ETFs)', '6.97%', '$754,965', '$6,260 (0.8%)'],
              ['0.50% (Active fund / robo)', '6.50%', '$661,437', '$99,788 (13.1%)'],
              ['1.00% (Typical 1% AUM advisor)', '6.00%', '$574,349', '$186,876 (24.5%)'],
              ['1.50% (Advisor + active funds)', '5.50%', '$498,395', '$262,830 (34.5%)'],
            ],
          },
        },
        {
          heading: 'Settlement (T+1) and Cash vs. Margin Accounts',
          body: [
            'Since May 2024, U.S. equities and ETFs settle on a T+1 cycle—one business day after the trade date. In a cash account, if you buy a stock with unsettled proceeds and sell it before the original trade settles, you can trigger a Good Faith Violation (GFV).',
            'Beginners should start with a standard cash account (no borrowed money). Only enable margin once you understand leverage, interest charges, and liquidation mechanics covered in Course 7.',
          ],
        },
      ],
      practice: [
        {
          label: 'Calculate Your Exact Fee Drag',
          href: '/tools/',
          note: 'Compare a 0.03% index portfolio against a 1.00% fee over 10–30 years.',
        },
        {
          label: 'Check Live Market Hours & Settlement Rules',
          href: '/learn/market-hours/',
          note: 'Understand regular, pre-market, and after-hours liquidity.',
        },
      ],
      sources: ['sec-fees', 'finra-orders', 'finra-investing', 'bogleheads'],
    },
    {
      slug: 'dca-vs-lump-sum',
      title: 'Dollar-Cost Averaging vs. Lump-Sum Investing',
      summary:
        'What decades of Vanguard and academic research actually say about investing a large cash sum all at once versus spreading it across months.',
      minutes: 7,
      keyTakeaways: [
        'Historically across U.S., U.K., and Australian markets, investing a lump sum immediately beat staging it over time roughly 68% of the time because markets rise more years than they fall.',
        'Dollar-cost averaging (DCA) from every paycheck is not a timing trick—it is simply investing cash as soon as you earn it.',
        'When deploying a large windfall (like $50,000+), a short 3-to-6-month scheduled DCA plan can be a smart psychological compromise if fear of immediate regret would otherwise keep you frozen in cash.',
        'Never stretch a windfall over 3+ years waiting for a crash; cash drag usually costs more than the dip you are waiting for.',
      ],
      sections: [
        {
          heading: 'Two Very Different Meanings of "Dollar-Cost Averaging"',
          body: [
            'People use the phrase "dollar-cost averaging" in two situations that are mathematically very different. First, automated paycheck investing: putting $500 every two weeks into your 401(k) or brokerage account. Here, you have no idle pile of cash—you are investing money the instant you receive it, which is optimal.',
            'Second, windfall staging: sitting on $50,000 in cash today and deliberately spreading purchases across 6 or 12 monthly installments instead of investing it immediately. That second case is a real trade-off between expected return and regret management.',
          ],
        },
        {
          heading: 'What the Historical Data Shows',
          body: [
            'Vanguard’s landmark global research compared immediate lump-sum investing against spreading the same cash evenly over 3 to 12 months across rolling 10-year periods. Because stocks and bonds carry a positive expected return over cash, money sitting uninvested misses out on dividends and upward drift roughly two-thirds of the time.',
          ],
          table: {
            caption: 'Lump-Sum vs. Staged DCA for an existing cash windfall',
            headers: ['Dimension', 'Lump-Sum Immediately', 'Staged DCA (3–6 Months)'],
            rows: [
              ['Historical win rate (1-year+)', '~68% higher ending wealth', '~32% higher (when a crash hits early)'],
              ['Expected return', 'Higher (full market exposure on Day 1)', 'Slightly lower (temporary cash drag)'],
              ['Emotional regret if market drops 15% next week', 'High for new investors', 'Much lower—remaining tranches buy cheaper'],
              ['Best fit for', 'Experienced investors sticking to a written plan', 'First-time investors deploying a large lump sum'],
            ],
          },
        },
        {
          heading: 'A Practical Blueprint for Deploying a Large Sum',
          body: [
            'If investing $50,000 in one click makes your stomach turn, remember that the worst outcome is not "slightly suboptimal DCA"—the worst outcome is panicking and selling at the bottom, or staying 100% in cash for three years waiting for a crash that never drops below today’s price.',
            'A clean middle path: invest 40%–50% immediately into your target diversified allocation, then schedule the remaining balance in 3 to 5 fixed calendar tranches on the 1st of each month—rain or shine, regardless of headlines.',
          ],
          callout: {
            type: 'warning',
            title: 'Do Not "Pause" Your Schedule When Markets Fall',
            text: 'Staged DCA only works if you execute every scheduled buy automatically. If you cancel your monthly purchase because headlines turn scary, you forfeit the exact benefit of buying shares on sale.',
          },
        },
        {
          heading: 'Why Missing Just the 10 Best Days Hurts So Much',
          body: [
            'The market’s sharpest rally days almost always occur inside bear markets, right next to the worst crash days. Investors who try to "wait for clarity" routinely sit out the rebound and lock in permanent underperformance. Consistent participation beats clever timing.',
          ],
        },
      ],
      practice: [
        {
          label: 'Run the What-If DCA Backtester',
          href: '/tools/',
          note: 'Test fixed monthly contributions across stocks, ETFs, and crypto.',
        },
      ],
      sources: ['vanguard-dca', 'sec-asset-alloc', 'bogleheads'],
    },
    {
      slug: 'behavioral-finance-and-scams',
      title: 'Behavioral Finance & Avoiding Expensive Mistakes',
      summary:
        'Why investor behavior—not market returns—is the #1 gap between fund performance and what real people earn, plus a red-flag checklist for scams.',
      minutes: 8,
      keyTakeaways: [
        'Loss aversion makes a $10,000 paper loss feel roughly twice as painful as a $10,000 gain feels good, pushing investors to sell near bottoms.',
        'Recency bias and FOMO drive people to buy assets after massive multi-year rallies and abandon boring diversification right before it pays off.',
        'Rules beat willpower: pre-committed allocation targets, automatic transfers, and a 48-hour cooling-off rule eliminate most emotional trades.',
        'Guaranteed high returns, urgency pressure, WhatsApp/Telegram "trading mentors," and unverified crypto platforms are universal fraud signatures.',
      ],
      sections: [
        {
          heading: 'The Behavior Gap: Why Average Investors Underperform Their Own Funds',
          body: [
            'Multiple studies by Morningstar and DALBAR document a persistent "behavior gap": even inside low-cost index funds, the average investor earns 1% to 2% less per year than the fund itself simply by pouring money in after big rallies and pulling money out after frightening declines.',
            'Your biggest edge as a self-directed investor is not finding a secret stock before Wall Street. It is keeping your head when headlines scream panic or euphoria.',
          ],
        },
        {
          heading: 'The Five Biases That Drain Real Portfolios',
          body: [
            'Recognizing these cognitive patterns in advance turns emotional impulses into predictable warning signs you can ignore.',
          ],
          table: {
            caption: 'Common behavioral traps and the concrete antidote for each',
            headers: ['Cognitive Bias', 'How It Shows Up', 'Practical Antidote'],
            rows: [
              ['Loss Aversion', 'Selling quality index funds after a 20% drop to "stop the bleeding"', 'Hold enough bonds/cash so a 35% stock drop never threatens your bills.'],
              ['FOMO / Herding', 'Chasing a stock or coin up 300% because everyone online owns it', 'Enforce a 48-hour waiting rule and cap speculative ideas at ≤ 5% of portfolio.'],
              ['Anchoring', 'Refusing to sell a broken stock until it "gets back to what I paid"', 'Ask: "If I held cash today, would I buy this exact asset at this price?"'],
              ['Overconfidence', 'Trading frequently after two lucky wins, racking up taxes and spreads', 'Track your performance against a simple VOO/VTI benchmark every year.'],
              ['Action Bias', 'Feeling you must "do something" whenever the Fed or news moves markets', 'Limit portfolio checks to monthly or quarterly rebalancing dates.'],
            ],
          },
        },
        {
          heading: 'Red Flags of Investment Fraud & High-Fee Traps',
          body: [
            'New investors with significant savings are prime targets for both outright scams and legal-but-terrible financial products. Before sending money anywhere, check the firm or individual on FINRA BrokerCheck (brokercheck.finra.org) or SEC IAPD.',
          ],
          bullets: [
            'Guaranteed "risk-free" returns above Treasury yields (e.g., "2% per week" or "guaranteed 25% annual crypto yield").',
            'Pressure to act today, secrecy, or unsolicited DMs on WhatsApp, Telegram, Discord, or dating apps ("pig butchering" scams).',
            'Requests to wire funds, buy crypto, or send gift cards to a "special trading platform" that charges "withdrawal taxes" before releasing money.',
            'High-commission retail products pitched as "free advice": indexed universal life (IUL) insurance sold as an investment, non-traded REITs, or front-load mutual funds (5.75% upfront sales charge).',
          ],
          callout: {
            type: 'warning',
            title: 'Verify Before You Trust',
            text: 'Legitimate brokerages never ask for your seed phrase, never charge an upfront "unlock tax" to withdraw your own funds, and never recruit clients through unsolicited text messages.',
          },
        },
        {
          heading: 'Designing a System That Protects You From Yourself',
          body: [
            'Write down your rules while markets are calm. Decide in advance how much goes into broad core index funds, how much stays in safe bonds/cash, and what strict ceiling (for example, 5%–10% max) applies to individual stocks or crypto. In Course 8, we will assemble these rules into your formal one-page Investment Policy Statement.',
          ],
        },
      ],
      practice: [
        {
          label: 'Read Ranked Market News Without Hype',
          href: '/news/',
          note: 'Compare market-moving headlines across Past Day, Week, and Month.',
        },
        {
          label: 'Learn How to Filter Market Headlines',
          href: '/learn/reading-market-news/',
          note: 'Separate earnings facts and macro data from clickbait noise.',
        },
      ],
      sources: ['sec-investor', 'finra-investing', 'bogleheads', 'spiva'],
    },
  ],
};

export const QUIZ_1: CourseQuiz = {
  slug: 'foundations',
  courseSlug: 'foundations',
  title: 'Foundations & Money Safety Quiz',
  level: 'beginner',
  description:
    'Verify you have mastered the investing order of operations, real vs. nominal returns, order types, fee math, and behavioral traps.',
  questions: [
    {
      q: 'You have $15,000 in savings, no emergency fund yet, and a $4,000 credit card balance charging 22% APR. What is generally the smartest first sequence?',
      options: [
        'Invest all $15,000 in high-growth tech stocks to out-earn the 22% APR',
        'Pay off the 22% APR credit card immediately and keep a 3–6 month emergency cash reserve before investing the remainder',
        'Leave the debt untouched and invest only in Treasury bills at 4.5%',
        'Put all $15,000 into a 5x leveraged account to pay off the card faster',
      ],
      answer: 1,
      explain:
        'Eliminating 22% APR debt delivers a guaranteed, tax-free 22% return that no safe investment can match, and keeping an emergency fund prevents forced selling later.',
    },
    {
      q: 'What does SIPC insurance actually cover in a U.S. brokerage account?',
      options: [
        'Up to $500,000 of stock market losses if your ETFs decline',
        'Up to $500,000 (including $250,000 cash) in missing assets if your brokerage firm fails financially',
        'Cryptocurrency balances held on offshore exchanges',
        'Guaranteed protection against inflation over 10 years',
      ],
      answer: 1,
      explain:
        'SIPC protects customers if a member brokerage becomes insolvent and assets are missing. It never protects against normal market declines.',
    },
    {
      q: 'Using the Rule of 72, approximately how many years does it take an investment to double at a 9% compound annual return?',
      options: ['4 years', '6 years', '8 years', '12 years'],
      answer: 2,
      explain: '72 divided by 9 equals 8 years. At 9% annualized compounding, money roughly doubles every 8 years.',
    },
    {
      q: 'An asset falls 50% in Year 1. What percentage gain does it need in Year 2 just to break even?',
      options: ['50%', '75%', '100%', '150%'],
      answer: 2,
      explain:
        'If $100 drops 50% to $50, it must rise by $50 on a $50 base—a +100% gain—just to return to $100.',
    },
    {
      q: 'Which order type guarantees the maximum price you will pay when buying an ETF during volatile trading or extended hours?',
      options: ['Market order', 'Limit order', 'Stop-market order', 'Market-on-close order'],
      answer: 1,
      explain:
        'A buy limit order can only execute at your specified limit price or lower, protecting you from wide spreads and sudden price spikes.',
    },
    {
      q: 'According to Vanguard’s multi-market historical research, when deploying an existing lump sum of cash, how often did investing immediately beat staging it over several months?',
      options: ['Roughly 25% of the time', 'Exactly 50% of the time', 'Roughly 68% of the time', '100% of the time'],
      answer: 2,
      explain:
        'Immediate lump-sum investing outperformed staged DCA roughly two-thirds (~68%) of the time because markets tend to rise over time, though short 3–6 month DCA can help nervous first-timers stick to their plan.',
    },
  ],
};

export const COURSE_2: Course = {
  slug: 'stocks-and-etfs',
  stage: 2,
  title: 'Stocks, ETFs, Indexes & Reading Every Number',
  shortTitle: 'Stocks & ETFs',
  level: 'beginner',
  color: '#22c7e8',
  tagline: 'Decode every metric on an asset page and read public filings like an analyst.',
  description:
    'Learn exactly what you own when you buy a share of stock, an ETF, or an index fund—and demystify every single number on a financial dashboard: market cap, enterprise value, volume, P/E, PEG, free cash flow, margins, dividend yield, and SEC 10-K reports.',
  outcomes: [
    'Distinguish stocks, ETFs, mutual funds, and major indexes (S&P 500, Nasdaq-100, Russell 2000)',
    'Read every number on a live asset quote page without confusing share price with company size',
    'Evaluate business profitability and valuation using P/E, Forward P/E, P/S, margins, and Free Cash Flow',
    'Understand dividends, share buybacks, stock splits, and total return',
    'Inspect any public company’s SEC 10-K or an ETF fact sheet in under 10 minutes',
  ],
  lessons: [
    {
      slug: 'stocks-etfs-and-indexes',
      title: 'Stocks, ETFs, Mutual Funds & Market Indexes',
      summary:
        'What fractional ownership means, why ETFs became the backbone of modern portfolios, and how the S&P 500, Nasdaq-100, and Dow actually calculate their weights.',
      minutes: 8,
      keyTakeaways: [
        'A stock represents partial ownership in a real business and a claim on its future profits and cash flows.',
        'An ETF (Exchange-Traded Fund) bundles dozens or thousands of stocks or bonds into one ticker that trades intraday like a single share, usually with ultra-low fees and high tax efficiency.',
        'A market index (like the S&P 500) is a measuring stick, not a product itself; index ETFs (like VOO, IVV, or SPY) track that measuring stick.',
        'Over 15-year periods, SPIVA data consistently shows roughly 85%–90% of actively managed U.S. large-cap funds underperform the S&P 500 after fees.',
      ],
      sections: [
        {
          heading: 'What You Actually Own When You Buy a Stock vs. an ETF',
          body: [
            'When you buy 1 share of Apple or Microsoft, you own a tiny slice of that company’s factories, software, patents, cash, and future earnings—and you absorb 100% of its single-company risk (bad management, lawsuits, disruption, or bankruptcy).',
            'When you buy 1 share of a broad index ETF like VTI (Total U.S. Stock Market) or VOO (S&P 500), that single purchase automatically spreads your money across 500 to 3,600+ companies. If one company collapses, your portfolio barely flinches, while the biggest winners naturally grow to drive long-term returns.',
          ],
        },
        {
          heading: 'ETFs vs. Mutual Funds: Key Structural Differences',
          body: [
            'Both ETFs and index mutual funds hold baskets of securities, and both can be great low-cost building blocks. Their differences matter most in taxable accounts and trading workflow.',
          ],
          table: {
            caption: 'Comparing Index ETFs, Index Mutual Funds, and Individual Stocks',
            headers: ['Feature', 'Index ETF (e.g., VOO, VTI)', 'Index Mutual Fund (e.g., FXAIX)', 'Individual Stock (e.g., AAPL)'],
            rows: [
              ['Pricing', 'Trades live all day on exchanges', 'Priced once daily at 4:00 PM ET NAV', 'Trades live all day on exchanges'],
              ['Typical Expense Ratio', '0.03% – 0.15%', '0.00% – 0.15% (active funds: 0.65%+)', '0% (but requires your research time)'],
              ['Tax Efficiency (Taxable Acct)', 'High (in-kind creation/redemption)', 'Moderate (can distribute capital gains)', 'High (you control when you sell)'],
              ['Diversification', 'Instant (hundreds to thousands of holdings)', 'Instant', 'Concentrated single-company risk'],
            ],
          },
        },
        {
          heading: 'How Major Stock Indexes Are Weighted',
          body: [
            'Not all indexes measure the market the same way. Understanding index weighting explains why two U.S. stock indexes can perform very differently in the same week.',
          ],
          bullets: [
            'S&P 500 (tracked by SPY, VOO, IVV): ~500 leading profitable U.S. large-cap companies, float-adjusted market-cap weighted. Bigger companies carry larger weights.',
            'Nasdaq-100 (tracked by QQQ, QQQM): 100 largest non-financial companies on Nasdaq, heavily tilted toward mega-cap technology and communication services.',
            'Dow Jones Industrial Average (tracked by DIA): Only 30 companies, weirdly price-weighted (a $400 stock moves the Dow twice as much as a $200 stock regardless of company size).',
            'Russell 2000 (tracked by IWM): ~2,000 U.S. small-cap companies—more sensitive to U.S. economic cycles and interest rates.',
            'FTSE Global All Cap / MSCI ACWI (tracked by VT): ~9,000+ stocks across U.S., Europe, Japan, and emerging markets in one ticket.',
          ],
          callout: {
            type: 'tip',
            title: 'Overlap Trap Beginners Miss',
            text: 'Buying SPY, VOO, IVV, and QQQ together does not give you "four different investments." SPY, VOO, and IVV hold the exact same 500 companies, and ~85% of QQQ already sits inside the S&P 500. Always check underlying holdings overlap.',
          },
        },
        {
          heading: 'Active vs. Passive: Why Indexing Wins Most of the Time',
          body: [
            'Every year, S&P Dow Jones publishes the SPIVA Scorecard tracking professional mutual fund managers against their benchmark indexes. Over 10- and 15-year horizons, roughly 85% to 90% of active large-cap managers trail the S&P 500 after fees and trading costs. Indexing lets an everyday investor immediately beat the vast majority of Wall Street professionals without working 60 hours a week.',
          ],
        },
      ],
      practice: [
        {
          label: 'Compare SPY vs. QQQ Side by Side',
          href: '/compare/spy-vs-qqq/',
          note: 'See real performance, drawdown, and correlation differences.',
        },
        {
          label: 'Inspect the VOO Live Asset Page',
          href: '/asset/voo/',
          note: 'Review price history, moving averages, and key metrics.',
        },
      ],
      sources: ['sec-etfs', 'sp-indices', 'spiva', 'bogleheads'],
    },
    {
      slug: 'decoding-every-number-on-a-quote',
      title: 'Decoding Every Number on an Asset Quote Page',
      summary:
        'A plain-English field guide to every metric you see on Market Check and brokerage screens: share price vs. market cap, EV, volume, 52-week range, beta, and yield.',
      minutes: 9,
      keyTakeaways: [
        'Share price alone tells you nothing about whether a company is cheap or expensive; Market Cap (Share Price × Shares Outstanding) measures total equity size.',
        'Enterprise Value (EV = Market Cap + Total Debt − Cash) is the true takeover price of a business and is essential when comparing leveraged vs. debt-free companies.',
        'Trading volume and dollar volume measure liquidity—how easily you can enter or exit without moving the price.',
        'Beta measures historical sensitivity to the S&P 500 (1.0 = market average; 1.5 = roughly 50% more volatile; 0.5 = half as volatile).',
      ],
      sections: [
        {
          heading: 'Why Share Price Lies and Market Cap Tells the Truth',
          body: [
            'One of the biggest rookie mistakes in finance is thinking a $15 stock is "cheaper" than a $400 stock, or that a $0.002 crypto token "just needs to hit $1." Share price is completely arbitrary because companies and protocols choose how many shares or tokens exist.',
            'Market Capitalization equals Share Price × Total Shares Outstanding. A company with 10 billion shares at $20 ($200B market cap) is ten times larger than a company with 50 million shares at $400 ($20B market cap). Always compare companies by Market Cap and valuation multiples—never raw share price.',
          ],
          callout: {
            type: 'example',
            title: 'Worked Example: The $10 Illusion',
            text: 'Company A trades at $10 with 2 billion shares → $20 billion market cap. Company B trades at $500 with 10 million shares → $5 billion market cap. Despite trading at 1/50th the share price, Company A is 4x larger.',
          },
        },
        {
          heading: 'Every Metric on an Asset Quote Page, Explained',
          body: [
            'Use this reference table whenever you inspect a stock, ETF, or commodity quote on Market Check or your brokerage app.',
          ],
          table: {
            caption: 'Asset Quote Dictionary: what each metric actually means',
            headers: ['Metric', 'Formula / Definition', 'How Investors Use It'],
            rows: [
              ['Market Cap', 'Share Price × Shares Outstanding', 'Classifies size: Mega (>$200B), Large ($10B–$200B), Mid ($2B–$10B), Small (<$2B).'],
              ['Enterprise Value (EV)', 'Market Cap + Total Debt − Cash', 'True buyout value of the business; accounts for debt load and cash reserves.'],
              ['24h / Daily Volume', 'Total shares or dollars traded today', 'Confirms liquidity and whether a price move has real institutional participation.'],
              ['52-Week High / Low', 'Highest and lowest trade price over past year', 'Context for current price location—never a buy or sell signal on its own.'],
              ['Previous Close & Open', 'Last regular close vs. today’s opening print', 'Shows overnight gap caused by earnings, macro news, or global markets.'],
              ['Beta (β)', 'Historical volatility relative to S&P 500 (1.0)', 'Utilities (~0.5) swing less than market; high-beta growth/semis (~1.5–2.0) swing wider.'],
              ['EPS (TTM / Forward)', 'Net Income ÷ Diluted Shares', 'Profit earned per share over the last 12 months (TTM) or next 12 months (Forward).'],
              ['Dividend Yield', 'Annual Dividend per Share ÷ Share Price', 'Annual cash income % at today’s price; unusually high yields (>8%) often signal distress.'],
              ['Float & Short Interest', 'Publicly tradable shares & % sold short', 'Low float + high short interest (>15%–20%) creates violent short-squeeze volatility.'],
            ],
          },
        },
        {
          heading: 'Regular Hours vs. Pre-Market and After-Hours Prints',
          body: [
            'U.S. stock exchanges run regular trading from 9:30 AM to 4:00 PM Eastern Time. Pre-market (4:00 AM–9:30 AM ET) and after-hours (4:00 PM–8:00 PM ET) sessions react immediately to earnings releases and economic reports, but volume is far thinner and spreads are wider.',
            'An after-hours move of +6% on 10,000 shares frequently fades or reverses once institutional liquidity arrives at the 9:30 AM open. Never panic-trade thin extended-hours prints with market orders.',
          ],
        },
        {
          heading: 'Reading Percentage Changes Alongside Context',
          body: [
            'A +2% day means something completely different across asset classes. For a 10-year Treasury ETF (TLT) or the S&P 500 (SPY), +2% in a single day is a major macro event. For Bitcoin or a high-beta semiconductor stock, ±2% is ordinary Tuesday noise. Always judge daily percentage moves against the asset’s normal volatility.',
          ],
        },
      ],
      practice: [
        {
          label: 'Inspect Live Metrics on NVDA',
          href: '/asset/nvda/',
          note: 'Practice reading market cap, 52W range, volume, and moving averages.',
        },
        {
          label: 'Browse All Markets by Market Cap',
          href: '/markets/',
          note: 'Compare mega-cap stocks, ETFs, crypto, and commodities.',
        },
      ],
      sources: ['sec-investor', 'finra-investing', 'damodaran'],
    },
    {
      slug: 'fundamental-valuation-and-financials',
      title: 'Fundamental Valuation & Financial Statements in 10 Minutes',
      summary:
        'How to read the Income Statement, Balance Sheet, and Cash Flow Statement, and how to use P/E, Forward P/E, PEG, P/S, and Free Cash Flow Yield.',
      minutes: 10,
      keyTakeaways: [
        'Every public company reports three connected statements: Income Statement (profitability), Balance Sheet (assets vs. debt), and Cash Flow Statement (actual cash moving in and out).',
        'P/E (Price ÷ Earnings per Share) shows how many dollars investors pay for $1 of annual profit; always compare P/E against the company’s growth rate and industry peers.',
        'Accounting profits can be massaged, but Free Cash Flow (Operating Cash Flow − Capital Expenditures) shows the real cash left over for shareholders.',
        'A "low P/E" is not automatically a bargain—a shrinking business at 6x earnings is often a value trap, while a compounding moat business at 25x can be reasonably priced.',
      ],
      sections: [
        {
          heading: 'The Three Financial Statements in Plain English',
          body: [
            'You do not need an accounting degree to check whether a business is healthy. Each quarterly or annual report answers one basic question across three tables:',
          ],
          bullets: [
            'Income Statement (the movie over a quarter/year): Revenue (top line) → minus cost of goods = Gross Profit → minus operating expenses = Operating Income (EBIT) → minus interest & taxes = Net Income (bottom line).',
            'Balance Sheet (a snapshot on one date): Assets = Liabilities + Shareholders’ Equity. Check Cash & Short-Term Investments against Total Debt. Net cash (cash > debt) provides huge resilience in recessions.',
            'Cash Flow Statement (the truth detector): Operating Cash Flow minus Capital Expenditures (CapEx) = Free Cash Flow (FCF). Strong businesses consistently convert Net Income into real Free Cash Flow.',
          ],
        },
        {
          heading: 'Essential Valuation Multiples & Quality Ratios',
          body: [
            'Valuation multiples let you compare businesses of different sizes on an apples-to-apples basis. No single multiple works for every sector—banks are judged by Price-to-Book (P/B), high-growth software often by EV/Sales or EV/FCF, and mature firms by P/E and FCF yield.',
          ],
          table: {
            caption: 'Core valuation and business-quality ratios',
            headers: ['Ratio', 'Formula', 'What It Tells You', 'Watch-Out'],
            rows: [
              ['Trailing P/E', 'Price ÷ TTM EPS', 'How many years of current profit you are paying', 'Distorted by one-time gains/losses or cyclical peaks'],
              ['Forward P/E', 'Price ÷ Next-12M Est. EPS', 'Valuation based on expected earnings', 'Analyst estimates can be too optimistic before recessions'],
              ['PEG Ratio', 'P/E ÷ Expected EPS Growth %', 'Adjusts P/E for growth; ~1.0–1.5 is often reasonable', 'Garbage-in if growth forecast is unrealistic'],
              ['Price / Sales (P/S)', 'Market Cap ÷ Annual Revenue', 'Useful for early-stage or unprofitable firms', 'Ignores profit margins; low-margin retailers deserve low P/S'],
              ['EV / EBITDA', 'Enterprise Value ÷ EBITDA', 'Compares operating cash earnings across debt loads', 'Ignores heavy CapEx in capital-intensive industries'],
              ['Free Cash Flow Yield', 'Free Cash Flow ÷ Market Cap', 'Cash return rate on equity (like an earnings yield)', 'Check if stock-based compensation (SBC) inflates FCF'],
              ['Gross / Operating Margin', 'Profit ÷ Revenue', 'Pricing power and moat strength', 'Falling margins often warn of rising competition'],
              ['ROIC', 'After-tax Operating Profit ÷ Invested Capital', 'How efficiently management compounds reinvested cash', 'Sustained ROIC > 15% signals a durable competitive moat'],
            ],
          },
        },
        {
          heading: 'Spotting Value Traps vs. Durable Compounders',
          body: [
            'Cyclical companies (automakers, airlines, memory chips, oil drillers) look cheapest right at the peak of the business cycle when earnings are temporarily huge—giving them a deceptively low 5x P/E just before profits collapse. Conversely, they often show a high P/E right at the bottom of a recession when earnings are depressed.',
            'Before buying any individual stock because it "looks cheap," check three things: Is revenue growing over a 5-year trend? Are gross and operating margins stable or expanding? And can operating income cover interest payments comfortably (Interest Coverage > 5x)?',
          ],
          callout: {
            type: 'example',
            title: 'Worked Example: Reading P/E and FCF Together',
            text: 'Suppose a software company trades at a $100B market cap, generates $4B in Net Income (25x P/E), $4.5B in Free Cash Flow (4.5% FCF yield), holds $15B in cash vs. $5B in debt ($90B EV), and grows revenue 15% per year with 35% operating margins. Even at 25x P/E, its balance sheet strength, cash conversion, and growth profile are far healthier than a stagnant debt-heavy company trading at 9x P/E with shrinking revenue.',
          },
        },
        {
          heading: 'Why Most Investors Still Anchor Around Index ETFs',
          body: [
            'Even after learning fundamental analysis, remember that the S&P 500’s aggregate valuation and earnings power are already priced by thousands of full-time analysts. Use fundamental skills to avoid speculative junk, understand market valuations, and evaluate any small satellite sleeve of individual stocks you choose to hold.',
          ],
        },
      ],
      practice: [
        {
          label: 'Inspect Mega-Cap Fundamentals on AAPL',
          href: '/asset/aapl/',
          note: 'Review price trends, valuation context, and related news.',
        },
        {
          label: 'Compare MSFT vs. AAPL',
          href: '/compare/',
          note: 'Compare multi-year performance and risk profiles across stocks and ETFs.',
        },
      ],
      sources: ['damodaran', 'khan-finance', 'mit-ocw', 'sec-edgar'],
    },
    {
      slug: 'dividends-buybacks-splits-total-return',
      title: 'Dividends, Share Buybacks, Stock Splits & Total Return',
      summary:
        'Why total return matters more than dividend yield alone, how ex-dividend dates work, why buybacks are tax-efficient, and why stock splits do not create free money.',
      minutes: 7,
      keyTakeaways: [
        'Total Return = Price Appreciation + Reinvested Dividends; judging an investment by price chart alone ignores a huge share of historical stock returns.',
        'Dividends are not "free extra money"—on the ex-dividend date, the stock’s reference price drops by roughly the dividend amount paid out.',
        'Share buybacks reduce share count, increasing every remaining shareholder’s ownership percentage and EPS without triggering immediate dividend taxes.',
        'Stock splits (like 10-for-1) slice the exact same pizza into more pieces; value per company does not change.',
      ],
      sections: [
        {
          heading: 'Total Return: The Only Scoreboard That Counts',
          body: [
            'Over the past century, reinvested dividends accounted for roughly 35% to 40% of the S&P 500’s total compound return. Yet standard price charts only show share price—making high-dividend ETFs, REITs, and bond funds look much weaker than their true total return.',
            'Conversely, chasing high dividend yield alone ("yield chasing") often leads investors into slow-growing or financially stressed companies whose share prices drop far more than the dividend they pay. Always evaluate Total Return: capital gain plus cash distributions.',
          ],
        },
        {
          heading: 'How Dividend Dates & Payout Ratios Work',
          body: [
            'To receive a scheduled dividend, you must own the shares before the Ex-Dividend Date (usually one business day before the Record Date under T+1 settlement). Buying on or after the ex-dividend date means the seller keeps that payout.',
            'To check whether a dividend is sustainable, look at the Payout Ratio (Dividends Paid ÷ Net Income or Free Cash Flow). A healthy mature company paying out 30%–60% of Free Cash Flow has room to keep raising its dividend through recessions; a company paying 110% of Free Cash Flow is borrowing money to maintain a dividend that will likely be cut.',
          ],
          table: {
            caption: 'Comparing ways a profitable company returns cash to shareholders',
            headers: ['Method', 'Mechanism', 'Tax Treatment (U.S. Taxable Acct)', 'Best Signal'],
            rows: [
              ['Cash Dividend', 'Pays cash per share quarterly/monthly', 'Taxed the year received (qualified dividends get lower 0%/15%/20% rates)', 'Steady Payout Ratio < 60% of FCF'],
              ['Share Buyback', 'Company repurchases and retires shares', 'No immediate tax until you choose to sell shares', 'Share count shrinks consistently over 5+ years'],
              ['Reinvestment in Business', 'Funds R&D, factories, or acquisitions', 'No immediate tax; compounds inside share price', 'High ROIC (> 15%) on reinvested capital'],
            ],
          },
        },
        {
          heading: 'Stock Splits & Reverse Splits Explained',
          body: [
            'In a 10-for-1 forward stock split, a $1,000 share becomes ten $100 shares. Your total dollar value ($1,000), your share of company profits, and the company’s market cap remain identical. Companies split shares to keep single shares and 100-share option contracts accessible to retail investors.',
            'Reverse splits (such as 1-for-10, turning ten $0.50 shares into one $5.00 share) are usually a distress warning sign—often done by struggling companies to stay above the $1.00 exchange minimum listing rule.',
          ],
          callout: {
            type: 'warning',
            title: 'The High-Yield Trap',
            text: 'Because Dividend Yield = Annual Dividend ÷ Share Price, a stock’s yield spikes right before a dividend cut when its share price crashes. Never buy a stock or covered-call ETF solely because you see a 12%–20% headline yield.',
          },
        },
        {
          heading: 'Qualified vs. Non-Qualified Dividends for Tax Planning',
          body: [
            'Most dividends from U.S. corporations and broad U.S. equity ETFs held for more than 60 days qualify for favorable long-term capital gains tax rates (0%, 15%, or 20%). Distributions from REITs, money market funds, and bond funds are generally taxed at higher ordinary income rates—which is why investors often prefer holding bonds and REITs inside tax-advantaged accounts (covered in Course 8).',
          ],
        },
      ],
      practice: [
        {
          label: 'Track Dividends & Total Holdings in Your Portfolio',
          href: '/portfolio/',
          note: 'Log your holdings locally in your browser with zero account required.',
        },
      ],
      sources: ['sec-investor', 'damodaran', 'irs-capgains', 'bogleheads'],
    },
    {
      slug: 'reading-sec-filings-and-etf-factsheets',
      title: 'Researching Companies & ETFs with SEC EDGAR & Fact Sheets',
      summary:
        'A 10-minute workflow for verifying any ETF fact sheet or reading a public company’s official 10-K, 10-Q, and 8-K filings directly from the SEC.',
      minutes: 8,
      keyTakeaways: [
        'Skip social media rumors—every U.S. public company must publish audited financials, business risks, and executive pay for free on SEC EDGAR.',
        'For any ETF, spend 5 minutes checking 6 numbers on its official issuer fact sheet: index tracked, expense ratio, top-10 concentration, AUM liquidity, distribution yield, and tracking difference.',
        'In a company’s 10-K annual report, Item 1 (Business), Item 1A (Risk Factors), Item 7 (MD&A), and Item 8 (Audited Statements) deliver 90% of the insight.',
        'Form 8-K alerts you to sudden major events: CEO departures, SEC investigations, mergers, or earnings releases.',
      ],
      sections: [
        {
          heading: 'The 5-Minute ETF Due Diligence Checklist',
          body: [
            'Before putting thousands of dollars into any ETF, search its ticker plus "fact sheet" and go directly to the issuer’s website (Vanguard, BlackRock iShares, State Street, Schwab, Invesco). Verify six facts:',
          ],
          table: {
            caption: 'Six things to check on every ETF fact sheet before buying',
            headers: ['Check', 'Healthy Benchmark (Core ETF)', 'Red Flag to Investigate'],
            rows: [
              ['Expense Ratio', '0.03% – 0.20% for broad indexes', '> 0.60% for plain equity exposure'],
              ['Assets Under Management (AUM)', '> $500M (ideally $1B+)', '< $50M (risk of fund closure & wide spreads)'],
              ['Top-10 Holdings Weight', 'Understand concentration (e.g. ~35% in S&P 500)', 'Hidden 60%+ bet on 5 stocks inside a "diversified" theme ETF'],
              ['Index & Weighting Method', 'Clear, transparent rules (e.g., CRSP, S&P, FTSE)', 'Opaque black-box or trend-chasing thematic index'],
              ['Tracking Difference', 'Annual return within ~expense ratio of index', 'Consistently trails its own index by > 0.50%/yr'],
              ['Structure', 'Standard 1940 Act ETF (1099 tax form)', 'Commodity partnership (Schedule K-1 tax headache)'],
            ],
          },
        },
        {
          heading: 'Navigating SEC EDGAR for Any Public Company',
          body: [
            'SEC EDGAR (sec.gov/edgar) is free, public, and legally audited. Type any ticker to pull the exact primary documents Wall Street analysts use:',
          ],
          bullets: [
            'Form 10-K (Annual Report): Full audited financial year, business model breakdown, risk factors, debt maturity schedule, and legal proceedings.',
            'Form 10-Q (Quarterly Report): Unaudited quarterly update every 3 months showing revenue growth, margin trends, and cash changes.',
            'Form 8-K (Current Report): Filed within 4 business days for material events—acquisitions, leadership exits, restatements, or earnings.',
            'DEF 14A (Proxy Statement): Executive compensation, board independence, and how much stock management actually owns.',
            'Form 4 (Insider Transactions): Shows when executives and directors buy or sell shares with their own money (open-market insider buying is far more informative than scheduled 10b5-1 sales).',
          ],
        },
        {
          heading: 'Where to Read Inside a 10-K Without Getting Overwhelmed',
          body: [
            'A 10-K can run 150 pages, so never read it cover to cover. Jump straight to four sections: Item 1 (how the company makes money by segment), Item 1A (Risk Factors—especially customer concentration, debt refinancing, or regulatory threats), Item 7 (Management’s Discussion & Analysis, explaining why revenue and margins changed), and Item 8 (the three financial statements plus the debt and stock-based compensation footnotes).',
          ],
          callout: {
            type: 'tip',
            title: 'The Single Fastest Accounting Sanity Check',
            text: 'Compare Operating Cash Flow to Net Income over the last 3 years in Item 8. Healthy businesses generally produce Operating Cash Flow equal to or higher than Net Income. If Net Income keeps rising while Operating Cash Flow stays negative, dig deeply into accounts receivable and inventory before investing.',
          },
        },
        {
          heading: 'Combining Primary Filings With Live Market Dashboards',
          body: [
            'Use Market Check to monitor live prices, sector heatmaps, comparisons, and curated market news—then verify any serious long-term investment decision against the ETF fact sheet or SEC filing. That two-step workflow puts you ahead of 95% of retail investors.',
          ],
        },
      ],
      practice: [
        {
          label: 'Scan Market Breadth on the Heat Map',
          href: '/heatmap/',
          note: 'Spot which sectors and mega-caps are leading or lagging today.',
        },
        {
          label: 'Read the Heat Map Guide',
          href: '/learn/heat-map/',
          note: 'Learn how market-cap sizing and color bands reveal market breadth.',
        },
      ],
      sources: ['sec-edgar', 'sec-etfs', 'finra-investing', 'damodaran'],
    },
  ],
};

export const QUIZ_2: CourseQuiz = {
  slug: 'stocks-and-etfs',
  courseSlug: 'stocks-and-etfs',
  title: 'Stocks, ETFs & Valuation Quiz',
  level: 'beginner',
  description:
    'Test your mastery of ETFs vs. mutual funds, index weighting, market cap vs. share price, valuation ratios, and SEC filings.',
  questions: [
    {
      q: 'Company X trades at $25/share with 4 billion shares outstanding. Company Y trades at $250/share with 100 million shares outstanding. Which company has the larger market cap?',
      options: [
        'Company Y, because its share price is 10x higher',
        'Company X ($100B market cap vs. $25B for Company Y)',
        'They have the exact same market cap',
        'Cannot be determined without knowing the dividend yield',
      ],
      answer: 1,
      explain:
        'Market Cap = Share Price × Shares Outstanding. Company X is $25 × 4B = $100B, while Company Y is $250 × 100M = $25B.',
    },
    {
      q: 'Why is holding SPY, VOO, and IVV all in the same portfolio generally redundant?',
      options: [
        'They are all bond funds with identical maturity dates',
        'All three track the exact same S&P 500 index of ~500 U.S. large-cap companies',
        'They are leveraged ETFs that reset daily',
        'They charge 2% annual management fees',
      ],
      answer: 1,
      explain:
        'SPY, VOO, and IVV are three different issuers’ ETFs tracking the same S&P 500 index. Owning all three adds clutter without adding diversification.',
    },
    {
      q: 'How is Enterprise Value (EV) calculated?',
      options: [
        'Share Price ÷ Earnings Per Share',
        'Market Cap + Total Debt − Cash & Cash Equivalents',
        'Revenue − Operating Expenses',
        'Total Assets × Dividend Yield',
      ],
      answer: 1,
      explain:
        'Enterprise Value adds debt (which a buyer would assume) and subtracts cash (which reduces the net purchase price), giving the true takeover value of a business.',
    },
    {
      q: 'Which financial metric best shows the actual cash a company has left over after funding operations and capital expenditures?',
      options: ['Gross Revenue', 'Share Price', 'Free Cash Flow (FCF)', 'Beta'],
      answer: 2,
      explain:
        'Free Cash Flow (Operating Cash Flow − Capital Expenditures) shows the real distributable cash available for dividends, buybacks, debt paydown, or reinvestment.',
    },
    {
      q: 'What happens to the total value of your position immediately after a 4-for-1 forward stock split (ignoring normal trading fluctuations)?',
      options: [
        'Your total investment value quadruples',
        'Your total investment value stays the same; you hold 4x as many shares at 1/4 the price',
        'You receive a 400% taxable dividend',
        'The company’s market cap drops by 75%',
      ],
      answer: 1,
      explain:
        'A stock split simply divides existing shares into smaller units. Your ownership percentage and total dollar value remain unchanged.',
    },
    {
      q: 'Which official SEC filing contains a U.S. public company’s full audited annual financial statements and Risk Factors?',
      options: ['Form 4', 'Form 8-K', 'Form 10-K', 'Schedule K-1'],
      answer: 2,
      explain:
        'Form 10-K is the comprehensive audited annual report filed with the SEC (Form 10-Q is the quarterly update, and Form 8-K reports sudden material events).',
    },
  ],
};
