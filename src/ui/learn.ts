/**
 * Client-side progressive enhancement for the Market Check Investing Academy (/learn/*).
 * Stores lesson completions and quiz best scores privately in browser localStorage
 * under `mc-learn-v1` (no account required).
 */
import { ALL_QUIZZES, COURSES, TOTAL_LESSONS, lessonKey } from '../content/learn/index';
import { trackEvent } from '../lib/analytics';

const STORAGE_KEY = 'mc-learn-v1';

interface QuizBest {
  score: number;
  total: number;
  pct: number;
  passed: boolean;
}

interface LearnProgress {
  lessons: string[];
  quizzes: Record<string, QuizBest>;
}

interface QuizPayload {
  slug: string;
  title: string;
  passThreshold: number;
  nextHref: string;
  nextLabel: string;
  questions: {
    q: string;
    options: [string, string, string, string];
    answer: 0 | 1 | 2 | 3;
    explain: string;
  }[];
}

function loadProgress(): LearnProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { lessons: [], quizzes: {} };
    const parsed = JSON.parse(raw) as Partial<LearnProgress>;
    return {
      lessons: Array.isArray(parsed.lessons) ? parsed.lessons.filter((x): x is string => typeof x === 'string') : [],
      quizzes: parsed.quizzes && typeof parsed.quizzes === 'object' ? parsed.quizzes : {},
    };
  } catch {
    return { lessons: [], quizzes: {} };
  }
}

function saveProgress(p: LearnProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
}

function setRing(el: Element | null, pct: number): void {
  if (!el) return;
  const circ = Number(el.getAttribute('data-circ') || '0');
  if (!circ) return;
  const clamped = Math.max(0, Math.min(100, pct));
  el.setAttribute('stroke-dashoffset', (circ * (1 - clamped / 100)).toFixed(2));
}

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function syncProgressUI(root: HTMLElement, prog: LearnProgress): void {
  const doneSet = new Set(prog.lessons);
  const doneCount = doneSet.size;
  const overallPct = TOTAL_LESSONS > 0 ? Math.round((doneCount / TOTAL_LESSONS) * 100) : 0;

  // Overall hub progress ring & counters
  setRing(root.querySelector('[data-overall-ring]'), overallPct);
  const overallPctEl = root.querySelector('[data-overall-pct]');
  if (overallPctEl) overallPctEl.textContent = `${overallPct}%`;
  const overallCountEl = root.querySelector('[data-overall-count]');
  if (overallCountEl) overallCountEl.textContent = `${doneCount} of ${TOTAL_LESSONS} lessons completed`;

  const quizzesPassed = Object.values(prog.quizzes).filter((q) => q.passed).length;
  const passedEl = root.querySelector('[data-quizzes-passed]');
  if (passedEl) passedEl.textContent = `${quizzesPassed} of ${ALL_QUIZZES.length} quizzes passed`;

  // Smart "Continue where you left off" button on /learn/
  const continueBtn = root.querySelector<HTMLAnchorElement>('[data-continue-cta]');
  if (continueBtn && doneCount > 0) {
    let nextHref = '';
    let nextLabel = '';
    for (const c of COURSES) {
      for (let i = 0; i < c.lessons.length; i++) {
        const l = c.lessons[i]!;
        if (!doneSet.has(lessonKey(c.slug, l.slug))) {
          nextHref = `/learn/${c.slug}/${l.slug}/`;
          nextLabel = `Continue: Stage ${c.stage}, Lesson ${i + 1}`;
          break;
        }
      }
      if (nextHref) break;
    }
    if (nextHref) {
      continueBtn.href = nextHref;
      continueBtn.textContent = nextLabel;
    } else {
      continueBtn.href = '/learn/quiz/capstone/';
      continueBtn.textContent = 'All 40 lessons complete · Take Capstone Exam';
    }
  }

  // Per-course rings, bars, and counts
  for (const c of COURSES) {
    const cTotal = c.lessons.length;
    const cDone = c.lessons.filter((l) => doneSet.has(lessonKey(c.slug, l.slug))).length;
    const cPct = cTotal > 0 ? Math.round((cDone / cTotal) * 100) : 0;

    root.querySelectorAll(`[data-course-ring="${c.slug}"]`).forEach((el) => setRing(el, cPct));
    root.querySelectorAll(`[data-course-pct="${c.slug}"]`).forEach((el) => {
      el.textContent = `${cPct}%`;
    });
    root.querySelectorAll(`[data-course-count="${c.slug}"]`).forEach((el) => {
      el.textContent = `${cDone}/${cTotal}`;
    });
    root.querySelectorAll(`[data-course-count-full="${c.slug}"]`).forEach((el) => {
      el.textContent = `${cDone} of ${cTotal} lessons done`;
    });
    root.querySelectorAll<HTMLElement>(`[data-course-bar="${c.slug}"]`).forEach((el) => {
      el.style.width = `${cPct}%`;
    });

    const stagePill = root.querySelector(`[data-stage-course="${c.slug}"]`);
    if (stagePill) stagePill.classList.toggle('is-complete', cDone === cTotal && cTotal > 0);

    const courseStartBtn = root.querySelector<HTMLAnchorElement>(`[data-course-start="${c.slug}"]`);
    if (courseStartBtn && cDone > 0 && cDone < cTotal) {
      const nextIdx = c.lessons.findIndex((l) => !doneSet.has(lessonKey(c.slug, l.slug)));
      if (nextIdx >= 0) {
        courseStartBtn.href = `/learn/${c.slug}/${c.lessons[nextIdx]!.slug}/`;
        courseStartBtn.textContent = `Continue Lesson ${nextIdx + 1}`;
      }
    } else if (courseStartBtn && cDone === cTotal) {
      courseStartBtn.textContent = 'Review Lesson 1';
    }
  }

  // Individual lesson checkmarks (syllabus & sidebar)
  root.querySelectorAll<HTMLElement>('[data-lesson-key]').forEach((row) => {
    const key = row.dataset.lessonKey;
    if (!key) return;
    const isDone = doneSet.has(key);
    row.classList.toggle('is-done', isDone);
    const badge = row.querySelector<HTMLElement>(`[data-check="${key}"]`);
    if (badge) {
      if (!badge.dataset.origNum) badge.dataset.origNum = badge.textContent ?? '';
      badge.textContent = isDone ? '✓' : badge.dataset.origNum;
    }
  });

  // Complete button on active lesson page
  const toggleBtn = root.querySelector<HTMLButtonElement>('[data-toggle-complete]');
  if (toggleBtn) {
    const key = toggleBtn.dataset.toggleComplete ?? '';
    const isDone = doneSet.has(key);
    toggleBtn.setAttribute('aria-pressed', String(isDone));
    toggleBtn.classList.toggle('is-done', isDone);
    toggleBtn.textContent = isDone ? '✓ Lesson completed' : 'Mark lesson complete';
  }

  // Quiz status badges
  root.querySelectorAll<HTMLElement>('[data-quiz-status]').forEach((el) => {
    const slug = el.dataset.quizStatus;
    if (!slug) return;
    const best = prog.quizzes[slug];
    if (!best) return;
    el.textContent = `${best.passed ? '✓ ' : ''}${best.score}/${best.total} (${best.pct}%)`;
    el.classList.toggle('is-passed', best.passed);
  });

  const bestBanner = root.querySelector<HTMLElement>('[data-quiz-best]');
  if (bestBanner) {
    const slug = bestBanner.dataset.quizBest ?? '';
    const best = prog.quizzes[slug];
    if (best) {
      bestBanner.innerHTML = `<span class="lrn-best-pill${best.passed ? ' is-passed' : ''}">Best score: <strong>${best.score}/${best.total} (${best.pct}%)</strong> · ${best.passed ? 'Passed' : 'Keep practicing'}</span>`;
    } else {
      bestBanner.innerHTML = '';
    }
  }
}

function mountLessonToggle(root: HTMLElement): void {
  const btn = root.querySelector<HTMLButtonElement>('[data-toggle-complete]');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const key = btn.dataset.toggleComplete;
    if (!key) return;
    const prog = loadProgress();
    const idx = prog.lessons.indexOf(key);
    if (idx >= 0) {
      prog.lessons.splice(idx, 1);
    } else {
      prog.lessons.push(key);
      trackEvent('lesson_complete', {
        lesson_key: key,
        total_completed: prog.lessons.length,
      });
    }
    saveProgress(prog);
    syncProgressUI(root, prog);
  });
}

function mountQuiz(root: HTMLElement): void {
  const mount = root.querySelector<HTMLElement>('#lrn-quiz-mount');
  const dataEl = root.querySelector<HTMLScriptElement>('#lrn-quiz-data');
  if (!mount || !dataEl?.textContent) return;

  let data: QuizPayload;
  try {
    data = JSON.parse(dataEl.textContent) as QuizPayload;
  } catch {
    return;
  }

  const letters = ['A', 'B', 'C', 'D'] as const;
  let answers: (number | null)[] = data.questions.map(() => null);
  let submitted = false;

  function render(): void {
    const answeredCount = answers.filter((a) => a !== null).length;
    const total = data.questions.length;

    let resultBanner = '';
    if (submitted) {
      let score = 0;
      data.questions.forEach((q, i) => {
        if (answers[i] === q.answer) score += 1;
      });
      const pct = Math.round((score / total) * 100);
      const passed = pct >= data.passThreshold;
      resultBanner = `<div class="lrn-quiz-result ${passed ? 'is-pass' : 'is-retry'}">
        <div class="lrn-quiz-score">${score} / ${total} <span>(${pct}%)</span></div>
        <div class="lrn-quiz-verdict">
          <strong>${passed ? 'Passed! Great mastery.' : `Almost there — aim for ${data.passThreshold}%+ to pass.`}</strong>
          <p>${passed ? 'Your best score is saved locally in this browser.' : 'Review the explanations highlighted below and retake anytime.'}</p>
        </div>
        <div class="lrn-quiz-res-actions">
          <button type="button" class="btn" data-quiz-retake>Retake Quiz</button>
          <a class="btn btn-primary" href="${esc(data.nextHref)}">${esc(data.nextLabel)} →</a>
        </div>
      </div>`;
    }

    const cards = data.questions
      .map((q, qi) => {
        const picked = answers[qi];
        const isCorrect = submitted && picked === q.answer;
        const isWrong = submitted && picked !== null && picked !== q.answer;
        const optsHtml = q.options
          .map((opt, oi) => {
            const cls = ['lrn-opt'];
            if (picked === oi) cls.push('is-picked');
            if (submitted) {
              if (oi === q.answer) cls.push('is-correct');
              else if (picked === oi && oi !== q.answer) cls.push('is-wrong');
            }
            return `<button type="button" class="${cls.join(' ')}" data-qi="${qi}" data-oi="${oi}"${submitted ? ' disabled' : ''}>
              <span class="lrn-opt-key">${letters[oi]}</span>
              <span class="lrn-opt-text">${esc(opt)}</span>
            </button>`;
          })
          .join('');
        const explainHtml = submitted
          ? `<div class="lrn-q-explain ${isCorrect ? 'is-ok' : 'is-bad'}">
              <strong>${isCorrect ? 'Correct:' : `Correct answer: ${letters[q.answer]}`}</strong> ${esc(q.explain)}
            </div>`
          : '';
        return `<article class="lrn-q-card${isCorrect ? ' is-correct' : isWrong ? ' is-wrong' : ''}">
          <div class="lrn-q-num">Question ${qi + 1} of ${total}</div>
          <h2 class="lrn-q-prompt">${esc(q.q)}</h2>
          <div class="lrn-opt-list">${optsHtml}</div>
          ${explainHtml}
        </article>`;
      })
      .join('');

    const footerBar = !submitted
      ? `<div class="lrn-quiz-submit-bar">
          <span>${answeredCount} of ${total} answered</span>
          <button type="button" class="btn btn-primary" data-quiz-submit${answeredCount < total ? ' disabled' : ''}>
            Grade Quiz (${answeredCount}/${total})
          </button>
        </div>`
      : '';

    mount!.innerHTML = `${resultBanner}<div class="lrn-q-list">${cards}</div>${footerBar}`;

    mount!.querySelectorAll<HTMLButtonElement>('[data-qi]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (submitted) return;
        const qi = Number(btn.dataset.qi);
        const oi = Number(btn.dataset.oi);
        answers[qi] = oi;
        render();
      });
    });

    const submitBtn = mount!.querySelector<HTMLButtonElement>('[data-quiz-submit]');
    submitBtn?.addEventListener('click', () => {
      if (answers.some((a) => a === null)) return;
      submitted = true;
      let score = 0;
      data.questions.forEach((q, i) => {
        if (answers[i] === q.answer) score += 1;
      });
      const pct = Math.round((score / total) * 100);
      const passed = pct >= data.passThreshold;
      const prog = loadProgress();
      const prev = prog.quizzes[data.slug];
      if (!prev || pct >= prev.pct) {
        prog.quizzes[data.slug] = { score, total, pct, passed };
        saveProgress(prog);
      }
      trackEvent('quiz_complete', {
        quiz_slug: data.slug,
        score,
        total,
        pct,
        passed,
      });
      syncProgressUI(root, prog);
      render();
      mount!.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    const retakeBtn = mount!.querySelector<HTMLButtonElement>('[data-quiz-retake]');
    retakeBtn?.addEventListener('click', () => {
      answers = data.questions.map(() => null);
      submitted = false;
      render();
      mount!.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  render();
}

function mountSourceFilters(root: HTMLElement): void {
  const buttons = root.querySelectorAll<HTMLButtonElement>('[data-src-filter]');
  const cards = root.querySelectorAll<HTMLElement>('[data-src-kind]');
  if (!buttons.length || !cards.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const kind = btn.dataset.srcFilter ?? 'all';
      buttons.forEach((b) => b.classList.toggle('is-active', b === btn));
      cards.forEach((c) => {
        c.hidden = kind !== 'all' && c.dataset.srcKind !== kind;
      });
    });
  });
}

export function startLearnEnhancements(): void {
  const root = document.querySelector<HTMLElement>('[data-learn-root]');
  if (!root) return;
  const prog = loadProgress();
  syncProgressUI(root, prog);
  const mode = root.dataset.learnRoot;
  if (mode === 'lesson') mountLessonToggle(root);
  if (mode === 'quiz') mountQuiz(root);
  if (mode === 'sources') mountSourceFilters(root);
}
