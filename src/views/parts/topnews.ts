/**
 * Compact "Top ranked stories right now" widget for the Homepage Overview,
 * giving first-time visitors immediate discovery of the News Leaderboard
 * with live clickable ticker pills.
 */
import { crypto, equities } from '../../data/market';
import { boardState, boards, loadBoard, TOPICS, type BoardStory, type TopicId } from '../../data/newsboard';
import { frame, html, on, raw, render } from '../../lib/dom';
import { ago } from '../../lib/format';
import { icon } from '../../lib/icons';
import type { Scope } from '../../lib/store';
import { openAsset, refFromQuery } from '../../ui/drawer';
import { storyTickerPills } from './relatedNews';
import { mediaHtml } from './storymedia';

const FEATURED_TOPICS: TopicId[] = ['markets', 'investing', 'crypto', 'technology'];

export function mountTopNews(el: HTMLElement, scope: Scope): void {
  const paint = frame(() => {
    const picked: { story: BoardStory; topic: TopicId; label: string }[] = [];
    const seen = new Set<string>();
    for (const t of FEATURED_TOPICS) {
      const d = boardState(t, 'live')?.data;
      if (!d?.stories.length) continue;
      const story = d.stories.find((s) => !seen.has(s.id));
      if (!story) continue;
      seen.add(story.id);
      const label = TOPICS.find((x) => x.id === t)?.short ?? t;
      picked.push({ story, topic: t, label });
    }
    picked.sort((a, b) => b.story.score - a.story.score);
    const top = picked.slice(0, 3);

    const cards = top.length
      ? top
          .map(({ story, topic, label }) => {
            const when = story.publishedAt ? Date.parse(story.publishedAt) : NaN;
            const tickers = storyTickerPills(story.title, story.summary);
            const outlets = story.signals.outlets || story.outlets.length || 1;
            return html`<article class="ov-news-card card">
              ${raw(mediaHtml({ image: story.image, title: story.title, topic, source: story.source, size: 'm', link: story.link, className: 'ov-news-media' }))}
              <div class="ov-news-body">
                <div class="ov-news-top">
                  <a class="tag" href="/news/?topic=${topic}">${label}</a>
                  <span class="nb-chip">${outlets} ${outlets === 1 ? 'outlet' : 'outlets'}</span>
                  <span class="nb-minheat" title="Attention score ${story.heat} of 100"><span class="nb-bar"><i style="width:${story.heat}%"></i></span><b class="num">${story.heat}</b></span>
                </div>
                <h3><a href="${story.link}" target="_blank" rel="noopener noreferrer">${story.title}</a></h3>
                <div class="ov-news-meta">
                  <span class="nb-src">${story.source}</span>
                  ${raw(Number.isFinite(when) ? `<span>${ago(when)}</span>` : '')}
                </div>
                ${raw(tickers ? `<div class="nb-tickers">${tickers}</div>` : '')}
              </div>
            </article>`;
          })
          .join('')
      : Array.from(
          { length: 3 },
          () => `<div class="ov-news-card card is-loading"><div class="ov-news-media sk"></div><div class="ov-news-body"><span class="sk">Markets · 3 outlets</span><span class="sk">A top ranked market story is loading right now</span><span class="sk">Source · 2h ago</span></div></div>`,
        ).join('');

    render(
      el,
      `<div class="section-title">
        <h2>Top ranked stories</h2>
        <p>Most-covered market &amp; money stories right now</p>
        <div class="card-tools"><a class="btn btn-ghost btn-sm" href="/news/">Full News Leaderboard ${icon.chevronRight(13)}</a></div>
      </div>
      <div class="ov-news-grid">${cards}</div>`,
    );
  });

  scope.add(
    boards.subscribe(paint),
    crypto.subscribe(paint),
    equities.subscribe(paint),
    on(el, 'click', '[data-open-asset]', (ev, btn) => {
      ev.preventDefault();
      ev.stopPropagation();
      const ref = refFromQuery(btn.dataset.openAsset ?? '');
      if (ref) openAsset(ref);
    }),
  );

  for (const t of FEATURED_TOPICS) void loadBoard(t, 'live');
  paint();
}
