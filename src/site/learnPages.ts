/**
 * Static HTML generator for the Market Check Investing Academy (/learn/*).
 * Runs purely at build time via scripts/build.mjs — zero DOM dependencies,
 * 100% crawler-readable HTML, progressively enhanced in the browser by src/ui/learn.ts.
 */
import {
  ALL_QUIZZES,
  CAPSTONE_EXAM,
  COURSES,
  LEARN_SOURCES,
  LEVEL_LABEL,
  SOURCE_KIND_LABEL,
  TOTAL_COURSES,
  TOTAL_LESSONS,
  TOTAL_MINUTES,
  TOTAL_QUESTIONS,
  featuredFreeGuides,
  lessonKey,
  quizForCourse,
  resolveSources,
  usesForSource,
  type Callout,
  type Course,
  type CourseQuiz,
  type Lesson,
  type RefTable,
  type SourceKind,
} from '../content/learn/index';
import type { Page } from './pages';

const SITE = 'https://marketcheck.money';
const REVIEW_DATE_ISO = '2026-12-03';
const REVIEW_DATE_LABEL = 'December 2026';

const esc = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const slugify = (s: string): string =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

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

const PUBLISHER_LD = {
  '@type': 'Organization',
  name: 'Market Check',
  url: `${SITE}/`,
  logo: { '@type': 'ImageObject', url: `${SITE}/market-check-logo.png` },
};

const DASHBOARD_GUIDES: { slug: string; title: string; summary: string }[] = [
  {
    slug: 'heat-map',
    title: 'How to read a heat map and a bubble map',
    summary: 'Size vs. color encoding, tiles vs. bubbles, spotting weak breadth, and what heat maps hide.',
  },
  {
    slug: 'price-changes',
    title: 'Price changes explained: 1h, 24h, 1D, 1W, YTD',
    summary: 'Rolling crypto windows vs. official stock closes and why broker quotes can differ slightly.',
  },
  {
    slug: 'market-cap',
    title: 'Market cap explained: stocks, crypto & ETFs',
    summary: 'Why share price alone misleads, circulating vs. fully diluted value, and AUM sizing.',
  },
  {
    slug: 'crypto-fear-and-greed',
    title: 'The Crypto Fear & Greed Index explained',
    summary: 'How the 0–100 sentiment gauge is built and how to avoid overreacting to extreme readings.',
  },
  {
    slug: 'stocks-etfs-indexes',
    title: 'Stocks, ETFs and indexes: what is the difference?',
    summary: 'Quick primer on owning companies, holding funds, and tracking major benchmarks.',
  },
  {
    slug: 'market-hours',
    title: 'US market hours, holidays and Fed days',
    summary: 'Regular vs. extended hours, early closes, FOMC decisions, and 24/7 crypto trading.',
  },
  {
    slug: 'portfolio-tracking',
    title: 'Tracking a portfolio: value, day change & P/L',
    summary: 'The exact arithmetic behind cost basis, unrealized gain, and portfolio weight.',
  },
  {
    slug: 'reading-market-news',
    title: 'How to read market news without hype',
    summary: 'Habits for separating factual filings and data releases from clickbait narratives.',
  },
];

function progressRingSvg(opts: { size: number; stroke: number; color?: string; ringAttr: string; pctTextAttr?: string }): string {
  const { size, stroke, color = 'var(--brand)', ringAttr, pctTextAttr } = opts;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return `<div class="lrn-ring" style="--ring-size:${size}px;--ring-color:${color}">
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">
      <circle class="lrn-ring-bg" cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="${stroke}" />
      <circle class="lrn-ring-fg" ${ringAttr} data-circ="${c.toFixed(2)}" cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="${stroke}" stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${c.toFixed(2)}" />
    </svg>
    ${pctTextAttr ? `<span class="lrn-ring-val" ${pctTextAttr}>0%</span>` : ''}
  </div>`;
}

function renderTable(t: RefTable): string {
  const th = t.headers.map((h) => `<th>${esc(h)}</th>`).join('');
  const tr = t.rows
    .map((row) => `<tr>${row.map((cell, i) => (i === 0 ? `<td><strong>${esc(cell)}</strong></td>` : `<td>${esc(cell)}</td>`)).join('')}</tr>`)
    .join('');
  return `<div class="lrn-table-wrap">
    <table class="lrn-table">
      ${t.caption ? `<caption>${esc(t.caption)}</caption>` : ''}
      <thead><tr>${th}</tr></thead>
      <tbody>${tr}</tbody>
    </table>
  </div>`;
}

function renderCallout(c: Callout): string {
  const labelMap: Record<Callout['type'], string> = {
    tip: 'Pro Tip',
    warning: 'Risk Watch',
    example: 'Worked Example',
    rule: 'Core Rule',
  };
  return `<aside class="lrn-callout lrn-callout-${c.type}">
    <div class="lrn-callout-kicker">${labelMap[c.type]}</div>
    <div class="lrn-callout-title">${esc(c.title)}</div>
    <p>${esc(c.text)}</p>
  </aside>`;
}

function renderDisclaimer(): string {
  return `<aside class="lrn-disclaimer" aria-label="Educational disclaimer">
    <strong>Educational information only:</strong> Every course, example, and quiz in the Market Check Investing Academy is independent financial education—not personalized investment, tax, or legal advice. Always verify current rules, fees, and tax laws for your own situation. See our <a href="/editorial-policy/">Editorial Policy</a> and <a href="/learn/sources/">Sources &amp; Free Resources</a>.
  </aside>`;
}

/** 1. Academy Hub (/learn/) */
function buildHubPage(): Page {
  const totalHours = (TOTAL_MINUTES / 60).toFixed(1);
  const featured = featuredFreeGuides().slice(0, 8);

  const stageTrack = COURSES.map(
    (c) => `<a class="lrn-stage-pill" href="/learn/${c.slug}/" style="--course-color:${c.color}" data-stage-course="${c.slug}">
      <span class="lrn-stage-num">Stage ${c.stage}</span>
      <span class="lrn-stage-name">${esc(c.shortTitle)}</span>
      <span class="lrn-stage-meta" data-course-count="${c.slug}">0/${c.lessons.length}</span>
    </a>`,
  ).join('');

  const courseCards = COURSES.map((c) => {
    const mins = c.lessons.reduce((s, l) => s + l.minutes, 0);
    const quiz = quizForCourse(c.slug);
    const outcomes = c.outcomes
      .slice(0, 3)
      .map((o) => `<li>${esc(o)}</li>`)
      .join('');
    return `<article class="lrn-course-card" style="--course-color:${c.color}">
      <div class="lrn-course-top">
        <div class="lrn-course-badges">
          <span class="lrn-stage-tag">Stage ${c.stage}</span>
          <span class="lrn-level lrn-level-${c.level}">${LEVEL_LABEL[c.level]}</span>
        </div>
        ${progressRingSvg({
          size: 46,
          stroke: 4,
          color: c.color,
          ringAttr: `data-course-ring="${c.slug}"`,
          pctTextAttr: `data-course-pct="${c.slug}"`,
        })}
      </div>
      <h3 class="lrn-course-title"><a href="/learn/${c.slug}/">${esc(c.title)}</a></h3>
      <p class="lrn-course-tagline">${esc(c.tagline)}</p>
      <ul class="lrn-course-outcomes">${outcomes}</ul>
      <div class="lrn-course-foot">
        <span class="lrn-course-stats">${c.lessons.length} lessons · ${mins} min${quiz ? ' · Quiz' : ''}</span>
        <a class="btn btn-sm btn-primary" href="/learn/${c.slug}/">Start course</a>
      </div>
    </article>`;
  }).join('');

  const quizCards = ALL_QUIZZES.map((q) => {
    const isCapstone = q.slug === CAPSTONE_EXAM.slug;
    return `<a class="lrn-quiz-card${isCapstone ? ' is-capstone' : ''}" href="/learn/quiz/${q.slug}/" data-quiz-card="${q.slug}">
      <div class="lrn-quiz-top">
        <span class="lrn-level lrn-level-${q.level}">${isCapstone ? 'Final Exam' : LEVEL_LABEL[q.level]}</span>
        <span class="lrn-quiz-badge" data-quiz-status="${q.slug}">${q.questions.length} Qs</span>
      </div>
      <h3>${esc(q.title)}</h3>
      <p>${esc(q.description)}</p>
    </a>`;
  }).join('');

  const featuredGuidesHtml = featured
    .map(
      (s) => `<a class="lrn-res-card" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">
      <div class="lrn-res-pub">${esc(s.publisher)}</div>
      <div class="lrn-res-title">${esc(s.title)}</div>
      <p>${esc(s.summary)}</p>
    </a>`,
    )
    .join('');

  const dashGuidesHtml = DASHBOARD_GUIDES.map(
    (g) => `<a class="lrn-guide-link" href="/learn/${g.slug}/">
      <strong>${esc(g.title)}</strong>
      <span>${esc(g.summary)}</span>
    </a>`,
  ).join('');

  const body = `<div class="lrn-shell" data-learn-root="hub" data-total-lessons="${TOTAL_LESSONS}">
    <section class="lrn-hero">
      <div class="lrn-hero-copy">
        <div class="lrn-eyebrow">Free Beginner-to-Pro Investing Curriculum · Updated ${REVIEW_DATE_LABEL}</div>
        <h1>Market Check Investing Academy</h1>
        <p class="lrn-lead">Everything a self-directed investor needs to go from absolute beginner to confident pro—from protecting your first $10,000 and reading every metric on an asset quote to Treasury yields, Layer 1 vs. Layer 2 crypto, candlesticks, options, futures, perpetual swaps, and building a resilient, low-fee portfolio without paying 1% a year to an advisor.</p>
        <div class="lrn-hero-actions">
          <a class="btn btn-primary" href="/learn/${COURSES[0].slug}/${COURSES[0].lessons[0].slug}/" data-continue-cta>Start Stage 1, Lesson 1</a>
          <a class="btn" href="/learn/quiz/capstone/">Take Capstone Exam</a>
          <a class="btn" href="/learn/sources/">Browse ${LEARN_SOURCES.length} Free Sources</a>
        </div>
        <div class="lrn-hero-stats">
          <div><strong>${TOTAL_COURSES}</strong><span>Structured Courses</span></div>
          <div><strong>${TOTAL_LESSONS}</strong><span>In-Depth Lessons</span></div>
          <div><strong>${TOTAL_QUESTIONS}</strong><span>Quiz Questions</span></div>
          <div><strong>~${totalHours} hrs</strong><span>100% Free · No Login</span></div>
        </div>
      </div>
      <div class="lrn-hero-progress">
        ${progressRingSvg({
          size: 112,
          stroke: 8,
          color: 'var(--brand)',
          ringAttr: 'data-overall-ring',
          pctTextAttr: 'data-overall-pct',
        })}
        <div class="lrn-progress-meta">
          <div class="lrn-progress-title">Your Academy Progress</div>
          <div class="lrn-progress-sub" data-overall-count>0 of ${TOTAL_LESSONS} lessons completed</div>
          <div class="lrn-progress-quizzes" data-quizzes-passed>0 of ${ALL_QUIZZES.length} quizzes passed</div>
          <p class="lrn-progress-note">Saved privately in this browser—no account needed.</p>
        </div>
      </div>
    </section>

    <section class="lrn-section" aria-labelledby="lrn-roadmap-h">
      <div class="lrn-sec-head">
        <h2 id="lrn-roadmap-h">The 8-Stage Journey: Beginner to Self-Directed Pro</h2>
        <p>Follow stages 1 through 8 in order, or jump straight to the topic you want to master today.</p>
      </div>
      <div class="lrn-stage-track">${stageTrack}</div>
    </section>

    <section class="lrn-section" aria-labelledby="lrn-courses-h">
      <div class="lrn-sec-head">
        <h2 id="lrn-courses-h">All 8 Courses</h2>
        <p>Each course pairs plain-English explanations, reference tables, worked dollar examples, live Market Check practice tools, and primary regulator or academic sources.</p>
      </div>
      <div class="lrn-course-grid">${courseCards}</div>
    </section>

    <section class="lrn-section" aria-labelledby="lrn-quizzes-h">
      <div class="lrn-sec-head">
        <h2 id="lrn-quizzes-h">Interactive Quizzes &amp; Final Capstone Exam</h2>
        <p>Test your retention with instant explanations after every question. Pass each course quiz at 70%+ and the 12-question Capstone Exam at 75%+.</p>
      </div>
      <div class="lrn-quiz-grid">${quizCards}</div>
    </section>

    <section class="lrn-section" aria-labelledby="lrn-sources-h">
      <div class="lrn-sec-head">
        <div>
          <h2 id="lrn-sources-h">Grounded in Top-Rated Free Resources &amp; Primary Sources</h2>
          <p>Every lesson cites public SEC, FINRA, Federal Reserve, TreasuryDirect, OCC, CME Group, IRS, Vanguard, Bogleheads, MIT OCW, Khan Academy, and protocol documentation so you can verify every claim and keep learning for free.</p>
        </div>
        <a class="btn btn-sm" href="/learn/sources/">View all ${LEARN_SOURCES.length} sources →</a>
      </div>
      <div class="lrn-res-grid">${featuredGuidesHtml}</div>
    </section>

    <section class="lrn-section" aria-labelledby="lrn-dashguides-h">
      <div class="lrn-sec-head">
        <h2 id="lrn-dashguides-h">Market Check Dashboard Reading Guides</h2>
        <p>Short reference primers explaining how every chart, heat map, sentiment gauge, and news board on Market Check works.</p>
      </div>
      <div class="lrn-guide-grid">${dashGuidesHtml}</div>
    </section>

    <section class="nl-promo" aria-labelledby="lrn-nl-h">
      <div>
        <span class="lrn-eyebrow">Free Weekly Briefing</span>
        <h2 id="lrn-nl-h">Stay Sharp With the Custom 10-Asset Weekly Market Digest</h2>
        <p>Pick up to 10 stocks, ETFs, crypto, or commodities and get Monday morning price moves, asset-specific headlines, day-by-day Best Trades, macro pulse, and a weekly Academy takeaway—free, double opt-in, 1-click unsubscribe.</p>
      </div>
      <div class="nl-promo-actions">
        <a class="btn btn-primary" href="/newsletter/">Customize My Digest →</a>
      </div>
    </section>

    ${renderDisclaimer()}
  </div>`;

  const ld = [
    breadcrumbLd([
      ['Overview', '/'],
      ['Investing Academy', '/learn/'],
    ]),
    jsonLdTag({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Market Check Investing Academy',
      description:
        'Free 8-course beginner-to-pro investing curriculum covering foundations, stocks, ETFs, bonds, Treasury yields, crypto, technical analysis, options, futures, perps, and DIY portfolio management.',
      numberOfItems: COURSES.length,
      itemListElement: COURSES.map((c, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: {
          '@type': 'Course',
          name: c.title,
          description: c.description,
          url: `${SITE}/learn/${c.slug}/`,
          provider: PUBLISHER_LD,
          isAccessibleForFree: true,
        },
      })),
    }),
  ].join('\n');

  return {
    path: '/learn/',
    file: 'learn/index.html',
    view: 'static',
    title: 'Investing Academy: Free Beginner-to-Pro Finance Courses · Market Check',
    description:
      'Free 8-course, 40-lesson investing academy: foundations, stocks, ETFs, valuation, bonds, Treasury yields, crypto L1/L2, technical analysis, options, futures, perps, and DIY diversification.',
    body,
    jsonLd: ld,
  };
}

/** 2. Course Overview Pages (/learn/<course-slug>/) */
function buildCoursePage(course: Course, idx: number): Page {
  const mins = course.lessons.reduce((s, l) => s + l.minutes, 0);
  const quiz = quizForCourse(course.slug);
  const prevCourse = idx > 0 ? COURSES[idx - 1] : null;
  const nextCourse = idx < COURSES.length - 1 ? COURSES[idx + 1] : null;

  const syllabus = course.lessons
    .map((l, i) => {
      const key = lessonKey(course.slug, l.slug);
      return `<a class="lrn-syl-row" href="/learn/${course.slug}/${l.slug}/" data-lesson-key="${key}">
        <span class="lrn-syl-check" data-check="${key}" aria-hidden="true">${i + 1}</span>
        <span class="lrn-syl-body">
          <strong>${esc(l.title)}</strong>
          <span>${esc(l.summary)}</span>
        </span>
        <span class="lrn-syl-meta">${l.minutes} min</span>
      </a>`;
    })
    .join('');

  const outcomes = course.outcomes.map((o) => `<li>${esc(o)}</li>`).join('');

  const body = `<div class="lrn-shell lrn-course-page" data-learn-root="course" data-course-slug="${course.slug}" data-course-total="${course.lessons.length}" style="--course-color:${course.color}">
    <nav class="lrn-crumbs" aria-label="Breadcrumb">
      <a href="/">Overview</a><span>/</span>
      <a href="/learn/">Investing Academy</a><span>/</span>
      <span aria-current="page">Stage ${course.stage}: ${esc(course.shortTitle)}</span>
    </nav>

    <header class="lrn-course-hero">
      <div class="lrn-course-hero-main">
        <div class="lrn-course-badges">
          <span class="lrn-stage-tag">Stage ${course.stage} of ${TOTAL_COURSES}</span>
          <span class="lrn-level lrn-level-${course.level}">${LEVEL_LABEL[course.level]}</span>
          <span class="lrn-meta-chip">${course.lessons.length} lessons · ${mins} min total</span>
        </div>
        <h1>${esc(course.title)}</h1>
        <p class="lrn-lead">${esc(course.description)}</p>
        <div class="lrn-hero-actions">
          <a class="btn btn-primary" href="/learn/${course.slug}/${course.lessons[0].slug}/" data-course-start="${course.slug}">Start Lesson 1</a>
          ${quiz ? `<a class="btn" href="/learn/quiz/${quiz.slug}/">Take Stage ${course.stage} Quiz</a>` : ''}
        </div>
      </div>
      <div class="lrn-course-hero-card">
        ${progressRingSvg({
          size: 92,
          stroke: 7,
          color: course.color,
          ringAttr: `data-course-ring="${course.slug}"`,
          pctTextAttr: `data-course-pct="${course.slug}"`,
        })}
        <div class="lrn-progress-meta">
          <div class="lrn-progress-title">Course Progress</div>
          <div class="lrn-progress-sub" data-course-count-full="${course.slug}">0 of ${course.lessons.length} lessons done</div>
          ${quiz ? `<div class="lrn-progress-quizzes" data-quiz-status="${quiz.slug}">Quiz not taken yet</div>` : ''}
        </div>
      </div>
    </header>

    <section class="lrn-outcomes-box">
      <h2>What you will master in Stage ${course.stage}</h2>
      <ul>${outcomes}</ul>
    </section>

    <section class="lrn-section" aria-labelledby="lrn-syl-h">
      <div class="lrn-sec-head">
        <h2 id="lrn-syl-h">Course Syllabus</h2>
        <p>Work through each lesson in order—progress saves automatically in your browser.</p>
      </div>
      <div class="lrn-syl-list">${syllabus}</div>
    </section>

    ${
      quiz
        ? `<section class="lrn-quiz-banner">
      <div>
        <div class="lrn-eyebrow">Check Your Mastery</div>
        <h2>${esc(quiz.title)}</h2>
        <p>${esc(quiz.description)}</p>
      </div>
      <a class="btn btn-primary" href="/learn/quiz/${quiz.slug}/">Start ${quiz.questions.length}-Question Quiz →</a>
    </section>`
        : ''
    }

    <nav class="lrn-course-pager" aria-label="Course navigation">
      ${
        prevCourse
          ? `<a class="lrn-pager-card" href="/learn/${prevCourse.slug}/"><span>← Previous Course</span><strong>Stage ${prevCourse.stage}: ${esc(prevCourse.shortTitle)}</strong></a>`
          : `<a class="lrn-pager-card" href="/learn/"><span>← Back to Hub</span><strong>All 8 Academy Courses</strong></a>`
      }
      ${
        nextCourse
          ? `<a class="lrn-pager-card is-next" href="/learn/${nextCourse.slug}/"><span>Next Course →</span><strong>Stage ${nextCourse.stage}: ${esc(nextCourse.shortTitle)}</strong></a>`
          : `<a class="lrn-pager-card is-next" href="/learn/quiz/capstone/"><span>Final Step →</span><strong>Take the 12-Question Capstone Exam</strong></a>`
      }
    </nav>

    ${renderDisclaimer()}
  </div>`;

  const path = `/learn/${course.slug}/`;
  const ld = [
    breadcrumbLd([
      ['Overview', '/'],
      ['Investing Academy', '/learn/'],
      [course.title, path],
    ]),
    jsonLdTag({
      '@context': 'https://schema.org',
      '@type': 'Course',
      name: course.title,
      description: course.description,
      url: `${SITE}${path}`,
      educationalLevel: LEVEL_LABEL[course.level],
      isAccessibleForFree: true,
      provider: PUBLISHER_LD,
      hasCourseInstance: {
        '@type': 'CourseInstance',
        courseMode: 'online',
        courseWorkload: `PT${mins}M`,
      },
    }),
  ].join('\n');

  return {
    path,
    file: `learn/${course.slug}/index.html`,
    view: 'static',
    title: `${course.title} (Stage ${course.stage}) · Market Check Academy`,
    description: course.description,
    body,
    jsonLd: ld,
  };
}

/** 3. Individual Lesson Pages (/learn/<course-slug>/<lesson-slug>/) */
function buildLessonPage(course: Course, courseIdx: number, lesson: Lesson, lessonIdx: number): Page {
  const key = lessonKey(course.slug, lesson.slug);
  const path = `/learn/${course.slug}/${lesson.slug}/`;
  const quiz = quizForCourse(course.slug);
  const prevLesson = lessonIdx > 0 ? course.lessons[lessonIdx - 1] : null;
  const nextLesson = lessonIdx < course.lessons.length - 1 ? course.lessons[lessonIdx + 1] : null;
  const nextCourse = courseIdx < COURSES.length - 1 ? COURSES[courseIdx + 1] : null;

  const sidebarItems = course.lessons
    .map((l, i) => {
      const k = lessonKey(course.slug, l.slug);
      const active = l.slug === lesson.slug;
      return `<a class="lrn-side-link${active ? ' is-current' : ''}" href="/learn/${course.slug}/${l.slug}/" data-lesson-key="${k}"${active ? ' aria-current="page"' : ''}>
        <span class="lrn-side-num" data-check="${k}">${i + 1}</span>
        <span class="lrn-side-text">${esc(l.title)}</span>
      </a>`;
    })
    .join('');

  const tocItems = lesson.sections
    .map((sec, i) => {
      const id = `sec-${i + 1}-${slugify(sec.heading)}`;
      return `<a href="#${id}">${i + 1}. ${esc(sec.heading)}</a>`;
    })
    .join('');

  const sectionsHtml = lesson.sections
    .map((sec, i) => {
      const id = `sec-${i + 1}-${slugify(sec.heading)}`;
      const paras = sec.body.map((p) => `<p>${esc(p)}</p>`).join('');
      const bullets = sec.bullets?.length
        ? `<ul class="lrn-bullets">${sec.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>`
        : '';
      const table = sec.table ? renderTable(sec.table) : '';
      const callout = sec.callout ? renderCallout(sec.callout) : '';
      return `<section class="lrn-sec" id="${id}">
        <h2><span class="lrn-sec-num">${i + 1}</span>${esc(sec.heading)}</h2>
        ${paras}
        ${bullets}
        ${table}
        ${callout}
      </section>`;
    })
    .join('');

  const takeawaysHtml = lesson.keyTakeaways.map((t) => `<li>${esc(t)}</li>`).join('');

  const practiceHtml = lesson.practice?.length
    ? `<section class="lrn-practice" aria-labelledby="lrn-practice-h">
        <h2 id="lrn-practice-h">Practice on Market Check</h2>
        <div class="lrn-practice-grid">
          ${lesson.practice
            .map(
              (p) => `<a class="lrn-practice-card" href="${p.href}">
            <strong>${esc(p.label)} →</strong>
            <span>${esc(p.note)}</span>
          </a>`,
            )
            .join('')}
        </div>
      </section>`
    : '';

  const sourcesList = resolveSources(lesson.sources);
  const sourcesHtml = sourcesList.length
    ? `<section class="lrn-sources-box" aria-labelledby="lrn-src-h">
        <div class="lrn-sources-head">
          <h2 id="lrn-src-h">Primary Sources &amp; Further Free Reading</h2>
          <a href="/learn/sources/">Full Academy bibliography →</a>
        </div>
        <ul class="lrn-sources-list">
          ${sourcesList
            .map(
              (s) => `<li>
            <a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer"><strong>${esc(s.title)}</strong></a>
            <span class="lrn-src-pub">${esc(s.publisher)}</span>
            <p>${esc(s.summary)}</p>
          </li>`,
            )
            .join('')}
        </ul>
      </section>`
    : '';

  let nextHref = `/learn/${course.slug}/`;
  let nextKicker = 'Back to Course';
  let nextTitle = course.shortTitle;
  if (nextLesson) {
    nextHref = `/learn/${course.slug}/${nextLesson.slug}/`;
    nextKicker = `Next: Lesson ${lessonIdx + 2}`;
    nextTitle = nextLesson.title;
  } else if (quiz) {
    nextHref = `/learn/quiz/${quiz.slug}/`;
    nextKicker = `Finish Stage ${course.stage}`;
    nextTitle = `Take ${quiz.title}`;
  } else if (nextCourse) {
    nextHref = `/learn/${nextCourse.slug}/`;
    nextKicker = `Next: Stage ${nextCourse.stage}`;
    nextTitle = nextCourse.title;
  }

  const body = `<div class="lrn-shell lrn-lesson-shell" data-learn-root="lesson" data-course-slug="${course.slug}" data-lesson-key="${key}" style="--course-color:${course.color}">
    <nav class="lrn-crumbs" aria-label="Breadcrumb">
      <a href="/">Overview</a><span>/</span>
      <a href="/learn/">Investing Academy</a><span>/</span>
      <a href="/learn/${course.slug}/">Stage ${course.stage}: ${esc(course.shortTitle)}</a><span>/</span>
      <span aria-current="page">Lesson ${lessonIdx + 1}</span>
    </nav>

    <div class="lrn-lesson-grid">
      <aside class="lrn-sidebar" aria-label="Course syllabus">
        <div class="lrn-side-head">
          <a class="lrn-side-back" href="/learn/${course.slug}/">Stage ${course.stage}: ${esc(course.shortTitle)}</a>
          <div class="lrn-side-prog">
            <div class="lrn-bar"><span data-course-bar="${course.slug}" style="width:0%"></span></div>
            <span data-course-count="${course.slug}">0/${course.lessons.length}</span>
          </div>
        </div>
        <nav class="lrn-side-nav">${sidebarItems}</nav>
        ${
          quiz
            ? `<a class="lrn-side-quiz" href="/learn/quiz/${quiz.slug}/" data-quiz-side="${quiz.slug}">
          <strong>Stage ${course.stage} Quiz</strong>
          <span data-quiz-status="${quiz.slug}">${quiz.questions.length} questions</span>
        </a>`
            : ''
        }
      </aside>

      <article class="lrn-article">
        <header class="lrn-art-head">
          <div class="lrn-course-badges">
            <span class="lrn-stage-tag">Stage ${course.stage} · Lesson ${lessonIdx + 1} of ${course.lessons.length}</span>
            <span class="lrn-level lrn-level-${course.level}">${LEVEL_LABEL[course.level]}</span>
            <span class="lrn-meta-chip">${lesson.minutes} min read</span>
          </div>
          <h1>${esc(lesson.title)}</h1>
          <p class="lrn-lead">${esc(lesson.summary)}</p>
          <div class="lrn-byline">
            <span>By <strong>Market Check Editorial Team</strong></span>
            <span>·</span>
            <span>Reviewed <time datetime="${REVIEW_DATE_ISO}">${REVIEW_DATE_LABEL}</time></span>
            <span>·</span>
            <a href="/editorial-policy/">Editorial standards</a>
          </div>
        </header>

        <section class="lrn-takeaways" aria-labelledby="lrn-takeaways-h">
          <h2 id="lrn-takeaways-h">Key Takeaways</h2>
          <ul>${takeawaysHtml}</ul>
        </section>

        <div class="lrn-article-body">${sectionsHtml}</div>

        ${practiceHtml}
        ${sourcesHtml}

        <div class="lrn-complete-bar">
          <button type="button" class="btn btn-primary lrn-complete-btn" data-toggle-complete="${key}" aria-pressed="false">
            Mark lesson complete
          </button>
          <a class="btn lrn-next-inline" href="${nextHref}">${esc(nextKicker)}: ${esc(nextTitle)} →</a>
        </div>

        <nav class="lrn-course-pager" aria-label="Lesson navigation">
          ${
            prevLesson
              ? `<a class="lrn-pager-card" href="/learn/${course.slug}/${prevLesson.slug}/"><span>← Lesson ${lessonIdx}</span><strong>${esc(prevLesson.title)}</strong></a>`
              : `<a class="lrn-pager-card" href="/learn/${course.slug}/"><span>← Course Overview</span><strong>Stage ${course.stage}: ${esc(course.shortTitle)}</strong></a>`
          }
          <a class="lrn-pager-card is-next" href="${nextHref}"><span>${esc(nextKicker)} →</span><strong>${esc(nextTitle)}</strong></a>
        </nav>

        ${renderDisclaimer()}
      </article>

      <aside class="lrn-toc" aria-label="On this page">
        <div class="lrn-toc-title">On this page</div>
        <nav class="lrn-toc-links">
          <a href="#lrn-takeaways-h">Key Takeaways</a>
          ${tocItems}
          ${lesson.practice?.length ? '<a href="#lrn-practice-h">Practice Tools</a>' : ''}
          ${sourcesList.length ? '<a href="#lrn-src-h">Primary Sources</a>' : ''}
        </nav>
      </aside>
    </div>
  </div>`;

  const ld = [
    breadcrumbLd([
      ['Overview', '/'],
      ['Investing Academy', '/learn/'],
      [course.shortTitle, `/learn/${course.slug}/`],
      [lesson.title, path],
    ]),
    jsonLdTag({
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: lesson.title,
      description: lesson.summary,
      url: `${SITE}${path}`,
      datePublished: REVIEW_DATE_ISO,
      dateModified: REVIEW_DATE_ISO,
      author: { '@type': 'Organization', name: 'Market Check Editorial Team', url: `${SITE}/editorial-policy/` },
      publisher: PUBLISHER_LD,
      isPartOf: { '@type': 'Course', name: course.title, url: `${SITE}/learn/${course.slug}/` },
    }),
  ].join('\n');

  return {
    path,
    file: `learn/${course.slug}/${lesson.slug}/index.html`,
    view: 'static',
    title: `${lesson.title} · Market Check Academy`,
    description: lesson.summary,
    body,
    jsonLd: ld,
  };
}

/** 4. Interactive Quiz & Capstone Exam Pages (/learn/quiz/<slug>/) */
function buildQuizPage(quiz: CourseQuiz): Page {
  const path = `/learn/quiz/${quiz.slug}/`;
  const course = quiz.courseSlug ? COURSES.find((c) => c.slug === quiz.courseSlug) : null;
  const courseIdx = course ? COURSES.findIndex((c) => c.slug === course.slug) : -1;
  const nextCourse = courseIdx >= 0 && courseIdx < COURSES.length - 1 ? COURSES[courseIdx + 1] : null;
  const isCapstone = quiz.slug === CAPSTONE_EXAM.slug;
  const passThreshold = isCapstone ? 75 : 70;

  const payload = JSON.stringify({
    slug: quiz.slug,
    title: quiz.title,
    passThreshold,
    nextHref: isCapstone ? '/learn/' : nextCourse ? `/learn/${nextCourse.slug}/` : '/learn/quiz/capstone/',
    nextLabel: isCapstone
      ? 'Return to Academy Hub'
      : nextCourse
        ? `Continue to Stage ${nextCourse.stage}: ${nextCourse.shortTitle}`
        : 'Take the 12-Question Final Capstone Exam',
    questions: quiz.questions,
  }).replace(/</g, '\\u003c');

  const staticPreview = quiz.questions
    .map(
      (q, i) => `<li class="lrn-q-static">
      <div class="lrn-q-head"><strong>Question ${i + 1}:</strong> ${esc(q.q)}</div>
      <ol type="A">${q.options.map((o) => `<li>${esc(o)}</li>`).join('')}</ol>
    </li>`,
    )
    .join('');

  const body = `<div class="lrn-shell lrn-quiz-shell" data-learn-root="quiz" data-quiz-slug="${quiz.slug}">
    <nav class="lrn-crumbs" aria-label="Breadcrumb">
      <a href="/">Overview</a><span>/</span>
      <a href="/learn/">Investing Academy</a><span>/</span>
      ${course ? `<a href="/learn/${course.slug}/">Stage ${course.stage}: ${esc(course.shortTitle)}</a><span>/</span>` : ''}
      <span aria-current="page">${isCapstone ? 'Capstone Exam' : 'Quiz'}</span>
    </nav>

    <header class="lrn-quiz-hero">
      <div class="lrn-course-badges">
        <span class="lrn-stage-tag">${isCapstone ? 'Comprehensive Final Exam' : `Stage ${course?.stage ?? ''} Knowledge Check`}</span>
        <span class="lrn-level lrn-level-${quiz.level}">${LEVEL_LABEL[quiz.level]}</span>
        <span class="lrn-meta-chip">${quiz.questions.length} questions · Pass ≥ ${passThreshold}%</span>
      </div>
      <h1>${esc(quiz.title)}</h1>
      <p class="lrn-lead">${esc(quiz.description)}</p>
      <div class="lrn-quiz-best" data-quiz-best="${quiz.slug}"></div>
    </header>

    <section class="lrn-quiz-app" id="lrn-quiz-mount" aria-live="polite">
      <noscript>
        <p class="lrn-callout lrn-callout-tip">Enable JavaScript to take the interactive graded quiz with instant explanations. All questions are listed below for review:</p>
      </noscript>
      <ol class="lrn-q-static-list">${staticPreview}</ol>
    </section>

    <script type="application/json" id="lrn-quiz-data">${payload}</script>

    ${renderDisclaimer()}
  </div>`;

  const ld = breadcrumbLd([
    ['Overview', '/'],
    ['Investing Academy', '/learn/'],
    [quiz.title, path],
  ]);

  return {
    path,
    file: `learn/quiz/${quiz.slug}/index.html`,
    view: 'static',
    title: `${quiz.title} · Market Check Academy`,
    description: quiz.description,
    body,
    jsonLd: ld,
  };
}

/** 5. Master Sources & Top Free Investing Resources Page (/learn/sources/) */
function buildSourcesPage(): Page {
  const kinds: SourceKind[] = ['regulator', 'institution', 'research', 'guide', 'docs'];

  const filterChips = [
    `<button type="button" class="chip-toggle is-active" data-src-filter="all">All (${LEARN_SOURCES.length})</button>`,
    ...kinds.map((k) => {
      const count = LEARN_SOURCES.filter((s) => s.kind === k).length;
      return `<button type="button" class="chip-toggle" data-src-filter="${k}">${SOURCE_KIND_LABEL[k]} (${count})</button>`;
    }),
  ].join('');

  const cards = LEARN_SOURCES.map((s) => {
    const uses = usesForSource(s.id);
    const usesHtml = uses.length
      ? `<div class="lrn-src-uses"><span>Cited in:</span> ${uses
          .slice(0, 6)
          .map((u) => `<a href="${u.href}">${esc(u.lessonTitle)}</a>`)
          .join(' · ')}</div>`
      : '';
    return `<article class="lrn-bib-card" data-src-kind="${s.kind}">
      <div class="lrn-bib-top">
        <span class="lrn-src-kind lrn-src-kind-${s.kind}">${SOURCE_KIND_LABEL[s.kind]}</span>
        <span class="lrn-src-pub">${esc(s.publisher)}</span>
        ${s.featured ? '<span class="lrn-featured-pill">Top Free Guide</span>' : ''}
      </div>
      <h3><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)} ↗</a></h3>
      <p>${esc(s.summary)}</p>
      ${usesHtml}
    </article>`;
  }).join('');

  const body = `<div class="lrn-shell" data-learn-root="sources">
    <nav class="lrn-crumbs" aria-label="Breadcrumb">
      <a href="/">Overview</a><span>/</span>
      <a href="/learn/">Investing Academy</a><span>/</span>
      <span aria-current="page">Sources &amp; Free Resources</span>
    </nav>

    <header class="lrn-quiz-hero">
      <div class="lrn-eyebrow">Verified Bibliography · ${LEARN_SOURCES.length} Public References</div>
      <h1>Primary Sources &amp; Top-Rated Free Investing Resources</h1>
      <p class="lrn-lead">Every lesson in the Market Check Investing Academy is written originally in plain English and anchored to public regulator publications, exchange handbooks, university OpenCourseWare, empirical papers, and protocol documentation. Use this directory both to verify our lessons and to keep studying from the world’s best free curricula.</p>
    </header>

    <div class="lrn-src-filters" role="group" aria-label="Filter sources by category">${filterChips}</div>

    <div class="lrn-bib-grid">${cards}</div>

    ${renderDisclaimer()}
  </div>`;

  const ld = breadcrumbLd([
    ['Overview', '/'],
    ['Investing Academy', '/learn/'],
    ['Sources & Free Resources', '/learn/sources/'],
  ]);

  return {
    path: '/learn/sources/',
    file: 'learn/sources/index.html',
    view: 'static',
    title: 'Sources & Top-Rated Free Investing Resources · Market Check Academy',
    description:
      'Complete directory of the 37 public SEC, FINRA, Federal Reserve, TreasuryDirect, OCC, CME Group, IRS, Vanguard, Bogleheads, MIT OCW, Khan Academy, and protocol resources behind Market Check Academy.',
    body,
    jsonLd: ld,
  };
}

/** Build every static Investing Academy page. */
export function buildLearnPages(): Page[] {
  const pages: Page[] = [buildHubPage()];

  COURSES.forEach((course, cIdx) => {
    pages.push(buildCoursePage(course, cIdx));
    course.lessons.forEach((lesson, lIdx) => {
      pages.push(buildLessonPage(course, cIdx, lesson, lIdx));
    });
  });

  for (const quiz of ALL_QUIZZES) {
    pages.push(buildQuizPage(quiz));
  }

  pages.push(buildSourcesPage());
  return pages;
}
