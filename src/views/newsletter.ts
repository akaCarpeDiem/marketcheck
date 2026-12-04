/**
 * Interactive Weekly Market Digest builder (/newsletter/):
 * - Pick up to 10 personal assets across all 205+ tracked stocks, ETFs, crypto,
 *   indexes & commodities (plus 1-click Import from Watchlist/Portfolio)
 * - Toggle any combination of the 6 weekly briefing modules (Macro Pulse,
 *   Day-by-Day Best Trades, Weekly Gainers & Losers, Top 5 Ranked News,
 *   Week Ahead Fed/Holiday Calendar, Investing Academy Lesson Spotlight)
 * - Live HTML email preview powered by /api/newsletter/preview
 * - Supports signed ?token=... preference management with zero login required
 */
import {
  ALL_MODULE_IDS,
  DEFAULT_NEWSLETTER_ASSETS,
  DIGEST_MODULES,
  MAX_NEWSLETTER_ASSETS,
  POPULAR_DIGEST_SLUGS,
  allDigestAssets,
  type DigestModuleId,
} from '../../functions/_shared/newsletterConfig';
import { data as userData } from '../data/user';
import { trackEvent } from '../lib/analytics';
import { esc, on } from '../lib/dom';
import { icon } from '../lib/icons';
import { Scope } from '../lib/store';
import type { View } from '../router';
import { assetEntryBySlug, type AssetPageEntry } from '../site/catalog';

const ALL_ASSETS = allDigestAssets();

function findSlugForUserRef(ref: { sym: string; yahoo?: string; cg?: string; kind: string }): string | null {
  if (ref.cg) {
    const q = `c:${ref.cg}`.toLowerCase();
    const hit = ALL_ASSETS.find((a) => a.query.toLowerCase() === q);
    if (hit) return hit.slug;
  }
  if (ref.yahoo) {
    const y = ref.yahoo.toUpperCase();
    const hit = ALL_ASSETS.find((a) => a.yahoo?.toUpperCase() === y);
    if (hit) return hit.slug;
  }
  const sym = ref.sym.toUpperCase();
  const hit = ALL_ASSETS.find((a) => a.sym.toUpperCase() === sym);
  return hit?.slug ?? null;
}

export const newsletterView: View = {
  mount(el) {
    const scope = new Scope();
    const url = new URL(location.href);
    const prefsToken = url.searchParams.get('token')?.trim() || '';
    const subscribedFlag = url.searchParams.get('subscribed') === '1';
    const unsubscribedFlag = url.searchParams.get('unsubscribed') === '1';
    const errFlag = url.searchParams.get('error') || '';

    let selectedAssets: string[] = [...DEFAULT_NEWSLETTER_ASSETS];
    let selectedModules: DigestModuleId[] = [...ALL_MODULE_IDS];
    let searchQuery = '';
    let email = '';
    let maskedEmail = '';
    let prefsMode = false;
    let busy = false;
    let banner: { tone: 'good' | 'bad' | 'info'; text: string } | null = null;
    let previewTimer: ReturnType<typeof setTimeout> | undefined;
    let lastPreviewUrl = '';

    if (subscribedFlag) {
      banner = {
        tone: 'good',
        text: 'Confirmed! Your personalized Weekly Market Digest is active and will arrive every Monday morning before U.S. markets open.',
      };
      trackEvent('newsletter_confirmed', { method: 'double_opt_in' });
    } else if (unsubscribedFlag) {
      banner = {
        tone: 'info',
        text: 'You have been unsubscribed from the Weekly Market Digest. You can re-subscribe anytime below.',
      };
      trackEvent('newsletter_unsubscribed');
    } else if (errFlag === 'expired_link') {
      banner = {
        tone: 'bad',
        text: 'That confirmation or preference link has expired. Re-enter your email below to receive a fresh link.',
      };
    } else if (errFlag) {
      banner = {
        tone: 'bad',
        text: 'That link was invalid or already used. You can subscribe or update your digest below.',
      };
    }

    el.innerHTML = `
      <div class="nl-shell">
        <header class="nl-hero">
          <div class="nl-hero-copy">
            <span class="lrn-eyebrow">Free Personalized Monday Briefing · Powered by Live Market Data</span>
            <h1>Market Check Weekly Digest</h1>
            <p class="lrn-lead">Build your own Monday morning financial briefing: pick up to <strong>10 stocks, ETFs, crypto, or commodities</strong> for personalized weekly price updates and asset-specific headlines—then toggle in day-by-day Best Trades, weekly movers, top ranked stories, Fed dates, and an Investing Academy lesson.</p>
          </div>
          <div class="nl-hero-pills">
            <span><strong>Every Monday</strong>5:00 AM PT / 8:00 AM ET</span>
            <span><strong>Up to 10 Assets</strong>Prices + tailored news</span>
            <span><strong>Zero Spam</strong>Double opt-in · 1-click unsub</span>
          </div>
        </header>

        <div class="nl-banner-slot" id="nl-banner"></div>

        <div class="nl-grid">
          <section class="nl-builder card" aria-label="Customize your Weekly Market Digest">
            <div class="nl-block">
              <div class="nl-block-head">
                <div>
                  <span class="nl-step">Step 1</span>
                  <h2>Pick up to ${MAX_NEWSLETTER_ASSETS} assets to track</h2>
                </div>
                <span class="nl-counter" id="nl-asset-count">${selectedAssets.length} / ${MAX_NEWSLETTER_ASSETS}</span>
              </div>
              <p class="nl-sub">Each chosen asset gets its live price, 7-day move, direct chart link, and matching weekly headlines.</p>

              <div class="nl-selected" id="nl-selected"></div>

              <div class="nl-search-row">
                <div class="nl-search-wrap">
                  ${icon.search(15)}
                  <input type="search" class="input nl-search-input" id="nl-search" placeholder="Search 205+ stocks, ETFs, crypto, gold, oil…" autocomplete="off" aria-label="Search assets to add to newsletter" />
                </div>
                <button type="button" class="btn btn-outline btn-sm" id="nl-import-btn" title="Import assets from your Market Check watchlist and portfolio">
                  ${icon.wallet(14)} Import my Watchlist
                </button>
              </div>
              <div class="nl-search-results" id="nl-search-results" hidden></div>

              <div class="nl-quick-wrap">
                <span class="nl-quick-label">Popular picks:</span>
                <div class="nl-quick-chips" id="nl-quick-chips"></div>
              </div>
            </div>

            <div class="nl-block">
              <div class="nl-block-head">
                <div>
                  <span class="nl-step">Step 2</span>
                  <h2>Choose your extra briefing sections</h2>
                </div>
                <button type="button" class="btn btn-ghost btn-sm" id="nl-mod-toggle-all">Toggle all</button>
              </div>
              <p class="nl-sub">Keep everything turned on for the full Monday briefing, or toggle off anything you don’t need.</p>
              <div class="nl-modules" id="nl-modules"></div>
            </div>

            <div class="nl-block nl-submit-block">
              <div class="nl-block-head">
                <div>
                  <span class="nl-step">Step 3</span>
                  <h2 id="nl-submit-heading">Send it to your inbox every Monday</h2>
                </div>
              </div>
              <form class="nl-form" id="nl-form" novalidate>
                <div class="nl-form-row" id="nl-email-row">
                  <input type="email" class="input nl-email-input" id="nl-email" name="email" autocomplete="email" inputmode="email" placeholder="you@example.com" required aria-label="Email address" />
                  <button type="submit" class="btn btn-primary nl-submit-btn" id="nl-submit-btn">Subscribe Free</button>
                </div>
                <div class="nl-prefs-row" id="nl-prefs-row" hidden>
                  <div class="nl-prefs-id">Editing subscription for <strong id="nl-masked-email"></strong></div>
                  <button type="submit" class="btn btn-primary nl-submit-btn" id="nl-save-btn">Save My Digest Preferences</button>
                </div>
                <div class="nl-form-msg" id="nl-form-msg" role="status" aria-live="polite"></div>
                <p class="nl-trust-note">
                  Double opt-in protects your inbox. Edit your 10 assets or unsubscribe in 1 click from any email. Educational market data only; not financial advice. See our <a href="/privacy/">Privacy Policy</a>.
                </p>
              </form>
            </div>
          </section>

          <aside class="nl-preview-col" aria-label="Live email preview">
            <div class="nl-preview-card card">
              <div class="nl-preview-bar">
                <div class="nl-preview-meta">
                  <span class="nl-dot-live" aria-hidden="true"></span>
                  <div>
                    <strong>Live Email Preview</strong>
                    <span>Updates automatically with this week’s real prices, Best Trades &amp; news</span>
                  </div>
                </div>
                <a class="btn btn-outline btn-sm" id="nl-open-preview" href="/api/newsletter/preview" target="_blank" rel="noopener">Full view ↗</a>
              </div>
              <div class="nl-preview-frame-wrap">
                <iframe class="nl-preview-frame" id="nl-preview-frame" title="Live preview of your Weekly Market Digest email" loading="lazy"></iframe>
              </div>
            </div>
          </aside>
        </div>
      </div>
    `;

    const $ = <T extends HTMLElement>(id: string) => el.querySelector<T>(`#${id}`)!;

    function previewUrl(): string {
      const sp = new URLSearchParams();
      sp.set('assets', selectedAssets.join(','));
      sp.set('modules', selectedModules.join(','));
      return `/api/newsletter/preview?${sp.toString()}`;
    }

    function schedulePreview(immediate = false): void {
      clearTimeout(previewTimer);
      const run = () => {
        const nextUrl = previewUrl();
        const link = $<HTMLAnchorElement>('nl-open-preview');
        link.href = nextUrl;
        if (nextUrl === lastPreviewUrl) return;
        lastPreviewUrl = nextUrl;
        $<HTMLIFrameElement>('nl-preview-frame').src = nextUrl;
      };
      if (immediate) run();
      else previewTimer = setTimeout(run, 380);
    }
    scope.add(() => clearTimeout(previewTimer));

    function renderBanner(): void {
      const host = $('nl-banner');
      if (!banner) {
        host.innerHTML = '';
        return;
      }
      host.innerHTML = `<div class="nl-banner nl-banner-${banner.tone}">${esc(banner.text)}</div>`;
    }

    function renderSelectedAssets(): void {
      const countEl = $('nl-asset-count');
      countEl.textContent = `${selectedAssets.length} / ${MAX_NEWSLETTER_ASSETS}`;
      countEl.classList.toggle('is-full', selectedAssets.length >= MAX_NEWSLETTER_ASSETS);

      const host = $('nl-selected');
      if (!selectedAssets.length) {
        host.innerHTML = `<p class="nl-empty-sel">No individual assets picked yet — tap any quick-pick chip or search above (or keep only the macro &amp; news sections below).</p>`;
        return;
      }
      host.innerHTML = selectedAssets
        .map((slug) => {
          const a = assetEntryBySlug(slug);
          if (!a) return '';
          return `<span class="nl-sel-pill">
            <strong>${esc(a.sym)}</strong>
            <span>${esc(a.name)}</span>
            <button type="button" class="nl-sel-x" data-remove-asset="${slug}" aria-label="Remove ${esc(a.name)}">&times;</button>
          </span>`;
        })
        .join('');
    }

    function renderQuickChips(): void {
      const host = $('nl-quick-chips');
      const set = new Set(selectedAssets);
      const atCap = selectedAssets.length >= MAX_NEWSLETTER_ASSETS;
      host.innerHTML = POPULAR_DIGEST_SLUGS.map((slug) => {
        const a = assetEntryBySlug(slug);
        if (!a) return '';
        const onChip = set.has(slug);
        return `<button type="button" class="chip-toggle${onChip ? ' is-active' : ''}" data-toggle-asset="${slug}"${!onChip && atCap ? ' disabled' : ''}>${onChip ? '✓ ' : '+ '}${esc(a.sym)}</button>`;
      }).join('');
    }

    function renderSearchResults(): void {
      const host = $('nl-search-results');
      const q = searchQuery.trim().toLowerCase();
      if (!q) {
        host.hidden = true;
        host.innerHTML = '';
        return;
      }
      const matches: AssetPageEntry[] = [];
      for (const a of ALL_ASSETS) {
        if (
          a.sym.toLowerCase().includes(q) ||
          a.name.toLowerCase().includes(q) ||
          a.group.toLowerCase().includes(q)
        ) {
          matches.push(a);
          if (matches.length >= 8) break;
        }
      }
      host.hidden = false;
      if (!matches.length) {
        host.innerHTML = `<div class="nl-sr-empty">No matching tracked assets for “${esc(searchQuery)}”.</div>`;
        return;
      }
      const set = new Set(selectedAssets);
      const atCap = selectedAssets.length >= MAX_NEWSLETTER_ASSETS;
      host.innerHTML = matches
        .map((a) => {
          const picked = set.has(a.slug);
          return `<button type="button" class="nl-sr-item${picked ? ' is-picked' : ''}" data-toggle-asset="${a.slug}"${!picked && atCap ? ' disabled' : ''}>
            <span class="nl-sr-main"><strong>${esc(a.sym)}</strong><span>${esc(a.name)}</span></span>
            <span class="nl-sr-meta">${esc(a.group)} · ${picked ? 'Added ✓' : atCap ? 'Max 10' : '+ Add'}</span>
          </button>`;
        })
        .join('');
    }

    function renderModules(): void {
      const host = $('nl-modules');
      const set = new Set(selectedModules);
      host.innerHTML = DIGEST_MODULES.map((m) => {
        const checked = set.has(m.id);
        return `<button type="button" class="nl-mod-card${checked ? ' is-on' : ''}" data-toggle-mod="${m.id}" aria-pressed="${checked}">
          <span class="nl-mod-check" aria-hidden="true">${checked ? '✓' : ''}</span>
          <span class="nl-mod-body">
            <span class="nl-mod-top"><strong>${esc(m.label)}</strong><span class="nl-mod-badge">${esc(m.badge)}</span></span>
            <span class="nl-mod-desc">${esc(m.tagline)}</span>
          </span>
        </button>`;
      }).join('');
    }

    function renderFormState(): void {
      $('nl-email-row').hidden = prefsMode;
      $('nl-prefs-row').hidden = !prefsMode;
      $('nl-submit-heading').textContent = prefsMode
        ? 'Save your updated Monday digest'
        : 'Send it to your inbox every Monday';
      if (prefsMode) $('nl-masked-email').textContent = maskedEmail;
      const subBtn = $<HTMLButtonElement>('nl-submit-btn');
      const saveBtn = $<HTMLButtonElement>('nl-save-btn');
      subBtn.disabled = busy;
      saveBtn.disabled = busy;
      subBtn.textContent = busy ? 'Sending confirmation…' : 'Subscribe Free';
      saveBtn.textContent = busy ? 'Saving…' : 'Save My Digest Preferences';
    }

    function setFormMsg(tone: 'good' | 'bad' | 'info' | '', text: string): void {
      const box = $('nl-form-msg');
      box.className = tone ? `nl-form-msg is-${tone}` : 'nl-form-msg';
      box.textContent = text;
    }

    function toggleAsset(slug: string): void {
      const idx = selectedAssets.indexOf(slug);
      if (idx >= 0) {
        selectedAssets.splice(idx, 1);
      } else {
        if (selectedAssets.length >= MAX_NEWSLETTER_ASSETS) return;
        selectedAssets.push(slug);
      }
      renderSelectedAssets();
      renderQuickChips();
      renderSearchResults();
      schedulePreview();
    }

    function toggleModule(id: DigestModuleId): void {
      const idx = selectedModules.indexOf(id);
      if (idx >= 0) selectedModules.splice(idx, 1);
      else selectedModules.push(id);
      renderModules();
      schedulePreview();
    }

    // Event bindings
    scope.add(
      on(el, 'click', '[data-remove-asset]', (_e, btn) => {
        const slug = btn.dataset.removeAsset;
        if (slug) toggleAsset(slug);
      }),
      on(el, 'click', '[data-toggle-asset]', (_e, btn) => {
        const slug = btn.dataset.toggleAsset;
        if (slug) toggleAsset(slug);
      }),
      on(el, 'click', '[data-toggle-mod]', (_e, btn) => {
        const id = btn.dataset.toggleMod as DigestModuleId | undefined;
        if (id) toggleModule(id);
      }),
      on(el, 'click', '#nl-mod-toggle-all', () => {
        selectedModules = selectedModules.length === ALL_MODULE_IDS.length ? ['snapshot', 'topNews'] : [...ALL_MODULE_IDS];
        renderModules();
        schedulePreview();
      }),
      on(el, 'click', '#nl-import-btn', () => {
        const d = userData.get();
        const refs = [...d.holdings.map((h) => h.ref), ...d.watchlist];
        const slugs: string[] = [];
        const seen = new Set<string>();
        for (const r of refs) {
          const s = findSlugForUserRef(r);
          if (s && !seen.has(s)) {
            seen.add(s);
            slugs.push(s);
            if (slugs.length >= MAX_NEWSLETTER_ASSETS) break;
          }
        }
        if (!slugs.length) {
          setFormMsg('info', 'Your watchlist/portfolio is empty right now — add assets there anytime, or pick up to 10 here.');
          return;
        }
        selectedAssets = slugs;
        renderSelectedAssets();
        renderQuickChips();
        renderSearchResults();
        schedulePreview(true);
        setFormMsg('good', `Imported ${slugs.length} ${slugs.length === 1 ? 'asset' : 'assets'} from your Market Check watchlist & portfolio!`);
      }),
      on(el, 'input', '#nl-search', (_e, inp) => {
        searchQuery = (inp as HTMLInputElement).value;
        renderSearchResults();
      }),
      on(el, 'input', '#nl-email', (_e, inp) => {
        email = (inp as HTMLInputElement).value;
      }),
    );

    const form = $<HTMLFormElement>('nl-form');
    const onSubmit = async (ev: Event) => {
      ev.preventDefault();
      if (busy) return;
      if (!selectedAssets.length && !selectedModules.length) {
        setFormMsg('bad', 'Pick at least one asset or briefing section before subscribing.');
        return;
      }

      if (prefsMode && prefsToken) {
        busy = true;
        renderFormState();
        setFormMsg('', '');
        try {
          const res = await fetch('/api/newsletter/prefs', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token: prefsToken, assets: selectedAssets, modules: selectedModules }),
          });
          const data = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string; error?: string };
          if (!res.ok || !data.ok) {
            setFormMsg('bad', data.error || 'Could not save preferences right now.');
          } else {
            setFormMsg('good', data.message || 'Preferences saved!');
            trackEvent('newsletter_prefs_updated', {
              assets_count: selectedAssets.length,
              modules_count: selectedModules.length,
            });
          }
        } catch {
          setFormMsg('bad', 'Network error while saving preferences. Try again.');
        } finally {
          busy = false;
          renderFormState();
        }
        return;
      }

      const trimmed = email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
        setFormMsg('bad', 'Enter a valid email address.');
        $<HTMLInputElement>('nl-email').focus();
        return;
      }

      busy = true;
      renderFormState();
      setFormMsg('', '');
      try {
        const res = await fetch('/api/newsletter/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: trimmed, assets: selectedAssets, modules: selectedModules }),
        });
        const data = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string; error?: string };
        if (!res.ok || !data.ok) {
          setFormMsg('bad', data.error || 'Could not subscribe right now. Please try again.');
        } else {
          setFormMsg('good', data.message || 'Check your inbox to confirm your email!');
          trackEvent('generate_lead', {
            method: 'weekly_digest_form',
            assets_count: selectedAssets.length,
            modules_count: selectedModules.length,
          });
          email = '';
          $<HTMLInputElement>('nl-email').value = '';
        }
      } catch {
        setFormMsg('bad', 'Network error. Please try again.');
      } finally {
        busy = false;
        renderFormState();
      }
    };
    form.addEventListener('submit', onSubmit);
    scope.add(() => form.removeEventListener('submit', onSubmit));

    // Initial paint
    renderBanner();
    renderSelectedAssets();
    renderQuickChips();
    renderModules();
    renderFormState();
    schedulePreview(true);

    // If opened with a signed ?token=... preference link, load the subscriber's saved config
    if (prefsToken) {
      void fetch(`/api/newsletter/prefs?token=${encodeURIComponent(prefsToken)}`)
        .then((r) => r.json() as Promise<{ ok?: boolean; emailMasked?: string; assets?: string[]; modules?: DigestModuleId[]; error?: string }>)
        .then((res) => {
          if (res.ok) {
            prefsMode = true;
            maskedEmail = res.emailMasked || 'your email';
            if (Array.isArray(res.assets)) selectedAssets = res.assets;
            if (Array.isArray(res.modules)) selectedModules = res.modules;
            renderSelectedAssets();
            renderQuickChips();
            renderModules();
            renderFormState();
            schedulePreview(true);
          } else if (res.error && !subscribedFlag) {
            banner = { tone: 'bad', text: res.error };
            renderBanner();
          }
        })
        .catch(() => {
          // Ignore transient fetch errors.
        });
    }

    return () => scope.dispose();
  },
};
