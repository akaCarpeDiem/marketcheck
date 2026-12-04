/**
 * POST /api/newsletter/send
 * Protected by Authorization: Bearer <DIGEST_SECRET>.
 * Triggered every Monday morning by .github/workflows/weekly-digest.yml.
 *
 * Supports:
 *  - { dryRun: true }                        -> Builds snapshot & reports counts, sends 0 emails.
 *  - { testTo: "you@example.com", ... }      -> Sends 1 real preview digest to testTo immediately.
 *  - { force?: boolean }                     -> Sends personalized weekly digest to every active subscriber
 *                                               (skips anyone already sent this ISO week unless force=true).
 */
import { jsonResponse, type WaitUntil } from '../../_shared/edgeCache';
import {
  ALL_MODULE_IDS,
  DEFAULT_NEWSLETTER_ASSETS,
  normalizeNewsletterAssets,
  normalizeNewsletterModules,
} from '../../_shared/newsletterConfig';
import { getWeeklyDigestSnapshot, renderWeeklyDigestEmail } from '../../_shared/newsletterDigest';
import {
  isValidEmail,
  listActiveSubscribers,
  normalizeEmail,
  publicOrigin,
  putSubscriber,
  sendResendEmail,
  signNewsletterToken,
  signingSecret,
  type NewsletterEnv,
} from '../../_shared/newsletterStore';

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function onRequestPost(context: {
  request: Request;
  env: NewsletterEnv;
  waitUntil?: WaitUntil;
}): Promise<Response> {
  const { request, env, waitUntil } = context;
  const expectedSecret = env.DIGEST_SECRET?.trim();
  if (!expectedSecret) {
    return jsonResponse(
      { ok: false, error: 'DIGEST_SECRET is not configured in Cloudflare Pages.' },
      { status: 503, cacheControl: 'no-store' },
    );
  }

  const auth = request.headers.get('Authorization') ?? '';
  const bearer = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!bearer || !timingSafeEqual(bearer, expectedSecret)) {
    return jsonResponse({ ok: false, error: 'Unauthorized.' }, { status: 401, cacheControl: 'no-store' });
  }

  const kv = env.LAYOUTS;
  const tokenSecret = signingSecret(env);
  if (!kv || !tokenSecret) {
    return jsonResponse({ ok: false, error: 'KV or signing secret unavailable.' }, { status: 503, cacheControl: 'no-store' });
  }

  let body: {
    dryRun?: boolean;
    force?: boolean;
    testTo?: string;
    assets?: string[];
    modules?: string[];
  } = {};
  try {
    body = (await request.json()) as typeof body;
  } catch {
    // Allow empty JSON body for standard cron invocation.
  }

  const origin = publicOrigin(request, env);
  const snap = await getWeeklyDigestSnapshot(env, origin, waitUntil, true);

  // 1) Single test email mode
  if (body.testTo) {
    const to = normalizeEmail(body.testTo);
    if (!isValidEmail(to)) {
      return jsonResponse({ ok: false, error: 'Invalid testTo email.' }, { status: 400, cacheControl: 'no-store' });
    }
    const assets = body.assets ? normalizeNewsletterAssets(body.assets) : [...DEFAULT_NEWSLETTER_ASSETS];
    const modules = body.modules ? normalizeNewsletterModules(body.modules) : [...ALL_MODULE_IDS];
    const prefsToken = await signNewsletterToken('prefs', to, tokenSecret, 90);
    const unsubToken = await signNewsletterToken('unsub', to, tokenSecret, 180);
    const prefsUrl = `${origin}/newsletter/?token=${encodeURIComponent(prefsToken)}`;
    const unsubscribeUrl = `${origin}/api/newsletter/unsubscribe?token=${encodeURIComponent(unsubToken)}`;
    const rendered = renderWeeklyDigestEmail(snap, { origin, assets, modules, prefsUrl, unsubscribeUrl });

    if (body.dryRun) {
      return jsonResponse({
        ok: true,
        mode: 'test_dry_run',
        weekKey: snap.weekKey,
        subject: rendered.subject,
        bestTradeDays: snap.bestTradesByDay.length,
        topStoriesCount: snap.topStories.length,
      });
    }

    const res = await sendResendEmail(env, {
      to,
      subject: `[Test] ${rendered.subject}`,
      html: rendered.html,
      text: rendered.text,
      unsubscribeUrl,
    });
    return jsonResponse({
      ok: res.ok,
      mode: 'test_send',
      weekKey: snap.weekKey,
      subject: rendered.subject,
      resendId: res.id,
      error: res.error,
    });
  }

  // 2) Full active subscriber run
  const subs = await listActiveSubscribers(kv);
  const eligible = body.force ? subs : subs.filter((s) => s.lastSentWeek !== snap.weekKey);

  if (body.dryRun) {
    return jsonResponse({
      ok: true,
      mode: 'dry_run',
      weekKey: snap.weekKey,
      weekRangeLabel: snap.weekRangeLabel,
      totalActive: subs.length,
      eligibleToSend: eligible.length,
      bestTradeDays: snap.bestTradesByDay.length,
      topStoriesCount: snap.topStories.length,
      macroCount: snap.macro.length,
    });
  }

  let sentCount = 0;
  let failedCount = 0;
  const errors: string[] = [];

  for (const sub of eligible) {
    const prefsToken = await signNewsletterToken('prefs', sub.email, tokenSecret, 90);
    const unsubToken = await signNewsletterToken('unsub', sub.email, tokenSecret, 180);
    const prefsUrl = `${origin}/newsletter/?token=${encodeURIComponent(prefsToken)}`;
    const unsubscribeUrl = `${origin}/api/newsletter/unsubscribe?token=${encodeURIComponent(unsubToken)}`;
    const rendered = renderWeeklyDigestEmail(snap, {
      origin,
      assets: sub.assets,
      modules: sub.modules,
      prefsUrl,
      unsubscribeUrl,
    });

    const res = await sendResendEmail(env, {
      to: sub.email,
      subject: rendered.subject,
      html: rendered.html,
      text: rendered.text,
      unsubscribeUrl,
    });

    if (res.ok) {
      sentCount += 1;
      sub.lastSentWeek = snap.weekKey;
      await putSubscriber(kv, sub);
    } else {
      failedCount += 1;
      if (errors.length < 10) errors.push(`${res.error ?? 'send failed'}`);
    }

    // Gentle pacing (~5 req/sec) to stay well within Resend rate limits.
    await new Promise((r) => setTimeout(r, 200));
  }

  return jsonResponse({
    ok: failedCount === 0,
    mode: 'live_send',
    weekKey: snap.weekKey,
    totalActive: subs.length,
    attempted: eligible.length,
    sent: sentCount,
    failed: failedCount,
    errors,
  });
}
