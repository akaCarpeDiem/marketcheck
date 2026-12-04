/**
 * GET & POST /api/newsletter/prefs
 * Allows a confirmed subscriber to view and update their up-to-10 assets and
 * bonus digest modules via their HMAC-signed link (zero account required).
 */
import { jsonResponse } from '../../_shared/edgeCache';
import {
  normalizeNewsletterAssets,
  normalizeNewsletterModules,
} from '../../_shared/newsletterConfig';
import {
  getSubscriber,
  putSubscriber,
  signingSecret,
  verifyNewsletterToken,
  type NewsletterEnv,
} from '../../_shared/newsletterStore';

function maskEmail(email: string): string {
  const [user, dom] = email.split('@');
  if (!user || !dom) return email;
  const head = user.slice(0, Math.min(2, user.length));
  return `${head}•••@${dom}`;
}

export async function onRequestGet(context: {
  request: Request;
  env: NewsletterEnv;
}): Promise<Response> {
  const { request, env } = context;
  const secret = signingSecret(env);
  const kv = env.LAYOUTS;
  const token = new URL(request.url).searchParams.get('token') ?? '';

  if (!kv || !secret || !token) {
    return jsonResponse({ ok: false, error: 'Invalid preference link.' }, { status: 400, cacheControl: 'no-store' });
  }
  const verified = await verifyNewsletterToken(token, 'prefs', secret);
  if (!verified) {
    return jsonResponse({ ok: false, error: 'This link has expired. Re-enter your email below to update preferences.' }, { status: 401, cacheControl: 'no-store' });
  }
  const sub = await getSubscriber(kv, verified.email);
  if (!sub) {
    return jsonResponse({ ok: false, error: 'Subscription not found or already unsubscribed.' }, { status: 404, cacheControl: 'no-store' });
  }
  return jsonResponse(
    {
      ok: true,
      emailMasked: maskEmail(sub.email),
      status: sub.status,
      assets: sub.assets,
      modules: sub.modules,
    },
    { cacheControl: 'no-store' },
  );
}

export async function onRequestPost(context: {
  request: Request;
  env: NewsletterEnv;
}): Promise<Response> {
  const { request, env } = context;
  const secret = signingSecret(env);
  const kv = env.LAYOUTS;
  if (!kv || !secret) {
    return jsonResponse({ ok: false, error: 'Service unavailable.' }, { status: 503, cacheControl: 'no-store' });
  }

  let body: { token?: unknown; assets?: unknown; modules?: unknown };
  try {
    body = (await request.json()) as { token?: unknown; assets?: unknown; modules?: unknown };
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON request.' }, { status: 400, cacheControl: 'no-store' });
  }

  const token = typeof body.token === 'string' ? body.token : '';
  const verified = await verifyNewsletterToken(token, 'prefs', secret);
  if (!verified) {
    return jsonResponse({ ok: false, error: 'Preference link expired.' }, { status: 401, cacheControl: 'no-store' });
  }

  const sub = await getSubscriber(kv, verified.email);
  if (!sub) {
    return jsonResponse({ ok: false, error: 'Subscription not found.' }, { status: 404, cacheControl: 'no-store' });
  }

  const assets = normalizeNewsletterAssets(body.assets);
  const modules = normalizeNewsletterModules(body.modules);
  if (!assets.length && !modules.length) {
    return jsonResponse({ ok: false, error: 'Pick at least one asset or section.' }, { status: 400, cacheControl: 'no-store' });
  }

  sub.assets = assets;
  sub.modules = modules;
  sub.updatedAt = new Date().toISOString();
  await putSubscriber(kv, sub);

  return jsonResponse(
    {
      ok: true,
      assets: sub.assets,
      modules: sub.modules,
      message: 'Preferences saved! Your next Monday digest will reflect these changes.',
    },
    { cacheControl: 'no-store' },
  );
}
