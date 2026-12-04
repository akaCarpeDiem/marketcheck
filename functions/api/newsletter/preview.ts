/**
 * GET /api/newsletter/preview?assets=spy,btc,nvda&modules=snapshot,bestTrades...
 * Renders a live HTML preview of this week's personalized Weekly Market Digest
 * using real market data, KV daily Best Trades, and Past-Week ranked news.
 */
import type { WaitUntil } from '../../_shared/edgeCache';
import {
  ALL_MODULE_IDS,
  DEFAULT_NEWSLETTER_ASSETS,
  normalizeNewsletterAssets,
  normalizeNewsletterModules,
} from '../../_shared/newsletterConfig';
import { getWeeklyDigestSnapshot, renderWeeklyDigestEmail } from '../../_shared/newsletterDigest';
import { publicOrigin, type NewsletterEnv } from '../../_shared/newsletterStore';

export async function onRequestGet(context: {
  request: Request;
  env: NewsletterEnv;
  waitUntil?: WaitUntil;
}): Promise<Response> {
  const { request, env, waitUntil } = context;
  const url = new URL(request.url);
  const rawAssets = url.searchParams.get('assets');
  const rawModules = url.searchParams.get('modules');

  const assets =
    rawAssets === null
      ? [...DEFAULT_NEWSLETTER_ASSETS]
      : rawAssets.trim() === ''
        ? []
        : normalizeNewsletterAssets(rawAssets.split(','));

  const modules =
    rawModules === null
      ? [...ALL_MODULE_IDS]
      : rawModules.trim() === ''
        ? []
        : normalizeNewsletterModules(rawModules.split(','));

  const origin = publicOrigin(request, env);
  try {
    const snap = await getWeeklyDigestSnapshot(env, origin, waitUntil);
    const rendered = renderWeeklyDigestEmail(snap, {
      origin,
      assets,
      modules,
      prefsUrl: `${origin}/newsletter/`,
      unsubscribeUrl: `${origin}/newsletter/`,
      isPreview: true,
    });

    return new Response(rendered.html, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=180',
        'X-Robots-Tag': 'noindex, nofollow',
      },
    });
  } catch (e) {
    console.error('newsletter preview failed', e);
    return new Response(
      '<!DOCTYPE html><html><body style="font-family:system-ui,sans-serif;padding:24px;color:#334155;"><h2>Live preview temporarily busy</h2><p>Market feeds are refreshing. Please reload in a few seconds.</p></body></html>',
      {
        status: 503,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store',
        },
      },
    );
  }
}
