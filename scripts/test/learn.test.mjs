// Verifies Market Check Investing Academy curriculum integrity, source references,
// quiz correctness, and unique static routes across the entire site.
import assert from 'node:assert/strict';
import {
  ALL_QUIZZES,
  CAPSTONE_EXAM,
  COURSES,
  LEARN_SOURCES,
  SOURCE_BY_ID,
  TOTAL_LESSONS,
  TOTAL_QUESTIONS,
  usesForSource,
} from '../../src/content/learn/index.ts';
import { buildLearnPages } from '../../src/site/learnPages.ts';
import { sitePages } from '../../src/site/pages.ts';

/* ── 1. Courses & Lessons structure ── */
{
  assert.equal(COURSES.length, 8, 'expected 8 Investing Academy courses');
  assert.equal(TOTAL_LESSONS, 40, 'expected 40 total Academy lessons');

  const courseSlugs = new Set();
  for (let i = 0; i < COURSES.length; i++) {
    const c = COURSES[i];
    assert.equal(c.stage, i + 1, `course ${c.slug} stage should be ${i + 1}`);
    assert.ok(!courseSlugs.has(c.slug), `duplicate course slug: ${c.slug}`);
    courseSlugs.add(c.slug);
    assert.ok(c.outcomes.length >= 4, `course ${c.slug} needs >=4 outcomes`);
    assert.equal(c.lessons.length, 5, `course ${c.slug} should have 5 lessons`);

    const lessonSlugs = new Set();
    for (const l of c.lessons) {
      assert.ok(!lessonSlugs.has(l.slug), `duplicate lesson slug in ${c.slug}: ${l.slug}`);
      lessonSlugs.add(l.slug);
      assert.ok(l.minutes >= 5 && l.minutes <= 15, `lesson ${l.slug} reading time out of bounds`);
      assert.ok(l.keyTakeaways.length >= 3, `lesson ${l.slug} needs >=3 key takeaways`);
      assert.ok(l.sections.length >= 3, `lesson ${l.slug} needs >=3 sections`);
      assert.ok(l.sources.length >= 2, `lesson ${l.slug} needs >=2 primary sources`);

      for (const s of l.sections) {
        assert.ok(s.heading.trim().length > 0, `empty section heading in ${l.slug}`);
        assert.ok(s.body.length >= 1, `empty section body in ${l.slug}`);
      }

      for (const sid of l.sources) {
        assert.ok(SOURCE_BY_ID.has(sid), `unknown source ID "${sid}" referenced in ${c.slug}/${l.slug}`);
      }
    }
  }
}

/* ── 2. Authoritative Sources bibliography ── */
{
  assert.ok(LEARN_SOURCES.length >= 30, `expected >=30 curated sources, got ${LEARN_SOURCES.length}`);
  assert.equal(SOURCE_BY_ID.size, LEARN_SOURCES.length, 'all source IDs must be unique');
  for (const s of LEARN_SOURCES) {
    assert.ok(s.url.startsWith('https://'), `source ${s.id} must use https URL`);
    assert.ok(s.title.length > 3 && s.publisher.length > 2 && s.summary.length > 20, `source ${s.id} incomplete`);
  }
  assert.ok(usesForSource('sec-investor').length >= 3, 'sec-investor should be cited in multiple lessons');
  assert.ok(usesForSource('occ-oic').length >= 3, 'occ-oic should be cited across options lessons');
}

/* ── 3. Quizzes & Final Capstone Exam ── */
{
  assert.equal(ALL_QUIZZES.length, 9, 'expected 8 course quizzes + 1 capstone exam');
  assert.equal(CAPSTONE_EXAM.questions.length, 12, 'capstone exam should have 12 questions');
  assert.ok(TOTAL_QUESTIONS >= 60, `expected >=60 total quiz questions, got ${TOTAL_QUESTIONS}`);

  const quizSlugs = new Set();
  for (const q of ALL_QUIZZES) {
    assert.ok(!quizSlugs.has(q.slug), `duplicate quiz slug: ${q.slug}`);
    quizSlugs.add(q.slug);
    assert.ok(q.questions.length >= 6, `quiz ${q.slug} needs >=6 questions`);
    for (const item of q.questions) {
      assert.equal(item.options.length, 4, `quiz ${q.slug} question must have 4 options`);
      assert.ok(item.answer >= 0 && item.answer <= 3, `quiz ${q.slug} invalid answer index`);
      assert.ok(item.explain.length >= 20, `quiz ${q.slug} needs clear explanation`);
    }
  }
}

/* ── 4. Static HTML page generation & zero path collisions ── */
{
  const learnPages = buildLearnPages();
  // 1 hub + 8 courses + 40 lessons + 9 quizzes + 1 sources = 59 Academy pages
  assert.equal(learnPages.length, 59, `expected 59 generated Academy pages, got ${learnPages.length}`);

  const allPages = sitePages({
    content: {
      about: '<h1>About</h1>',
      sources: '<h1>Sources</h1>',
      privacy: '<h1>Privacy</h1>',
      terms: '<h1>Terms</h1>',
      contact: '<h1>Contact</h1>',
      faq: '<h1>FAQ</h1>',
      'editorial-policy': '<h1>Editorial</h1>',
      'learn/heat-map': '<h1>Heat map</h1>',
      'learn/price-changes': '<h1>Price changes</h1>',
      'learn/market-cap': '<h1>Market cap</h1>',
      'learn/crypto-fear-and-greed': '<h1>Fear</h1>',
      'learn/stocks-etfs-indexes': '<h1>Indexes</h1>',
      'learn/market-hours': '<h1>Hours</h1>',
      'learn/portfolio-tracking': '<h1>Portfolio</h1>',
      'learn/reading-market-news': '<h1>News</h1>',
    },
  });

  const paths = new Set();
  const files = new Set();
  for (const p of allPages) {
    assert.ok(!paths.has(p.path), `duplicate page path: ${p.path}`);
    assert.ok(!files.has(p.file), `duplicate output file: ${p.file}`);
    paths.add(p.path);
    files.add(p.file);
  }

  assert.ok(paths.has('/learn/'), 'Academy hub /learn/ exists');
  assert.ok(paths.has('/learn/sources/'), 'Academy bibliography /learn/sources/ exists');
  assert.ok(paths.has('/learn/quiz/capstone/'), 'Capstone exam exists');
  assert.ok(paths.has('/editorial-policy/'), 'Editorial policy exists');
  assert.ok(paths.has('/learn/heat-map/'), 'Legacy dashboard guide preserved');

  // Verify AdSense review hygiene: flagship assets indexed, long-tail assets live but noindex.
  const btc = allPages.find((p) => p.path === '/asset/btc/');
  const longtail = allPages.find((p) => p.path === '/asset/pepe/');
  assert.ok(btc && btc.index !== false && btc.ads !== false, 'flagship /asset/btc/ is indexed and enriched');
  assert.ok(longtail && longtail.index === false && longtail.ads === false, 'long-tail /asset/pepe/ stays live but noindex/no-ads during review');
}

console.log('learn: all checks passed');
