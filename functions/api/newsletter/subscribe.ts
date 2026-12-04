/**
 * POST /api/newsletter/subscribe
 * Validates email + up to 10 chosen assets + bonus modules, saves a pending
 * subscriber in KV, and emails a double opt-in confirmation link via Resend.
 */
import { jsonResponse } from '../../_shared/edgeCache';
import {
  normalizeNewsletterAssets,
  normalizeNewsletterModules,
  resolveDigestAssets,
} from '../../_shared/newsletterConfig';
import { renderConfirmationEmail } from '../../_shared/newsletterDigest';
import {
  checkSubscribeRateLimit,
  getSubscriber,
  isValidEmail,
  normalizeEmail,
  publicOrigin,
  putSubscriber,
  sendResendEmail,
  signNewsletterToken,
  signingSecret,
  type NewsletterEnv,
} from '../../_shared/newsletterStore';

export async function onRequestPost(context: {
  request: Request;
  env: NewsletterEnv;
}): Promise<Response> {
  const { request, env } = context;
  const kv = env.LAYOUTS;
  const secret = signingSecret(env);
  if (!kv || !secret || !env.RESEND_API_KEY) {
    return jsonResponse(
      { ok: false, error: 'Newsletter delivery is not fully configured yet.' },
      { status: 503, cacheControl: 'no-store' },
    );
  }

  let body: { email?: unknown; assets?: unknown; modules?: unknown };
  try {
    body = (await request.json()) as { email?: unknown; assets?: unknown; modules?: unknown };
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON request.' }, { status: 400, cacheControl: 'no-store' });
  }

  const email = typeof body.email === 'string' ? normalizeEmail(body.email) : '';
  if (!isValidEmail(email)) {
    return jsonResponse({ ok: false, error: 'Enter a valid email address.' }, { status: 400, cacheControl: 'no-store' });
  }

  const assets = normalizeNewsletterAssets(body.assets);
  const modules = normalizeNewsletterModules(body.modules);
  if (!assets.length && !modules.length) {
    return jsonResponse(
      { ok: false, error: 'Select at least one asset or briefing section.' },
      { status: 400, cacheControl: 'no-store' },
    );
  }

  const allowed = await checkSubscribeRateLimit(kv, email);
  if (!allowed) {
    return jsonResponse(
      { ok: false, error: 'Too many requests for this email. Please check your inbox or wait an hour.' },
      { status: 429, cacheControl: 'no-store' },
    );
  }

  const nowIso = new Date().toISOString();
  const existing = await getSubscriber(kv, email);

  // If already active, still require email confirmation link only if pending;
  // for existing active subscribers, send a magic link to confirm the updated prefs safely.
  const record = {
    email,
    status: existing?.status === 'active' ? ('active' as const) : ('pending' as const),
    assets,
    modules,
    createdAt: existing?.createdAt ?? nowIso,
    confirmedAt: existing?.confirmedAt,
    updatedAt: nowIso,
    lastSentWeek: existing?.lastSentWeek,
  };

  await putSubscriber(kv, record);

  const origin = publicOrigin(request, env);
  const resolved = resolveDigestAssets(assets);
  const confirmToken = await signNewsletterToken('confirm', email, secret, 7);
  const confirmUrl = `${origin}/api/newsletter/confirm?token=${encodeURIComponent(confirmToken)}`;

  const mail = renderConfirmationEmail({
    origin,
    confirmUrl,
    assetsCount: resolved.length,
    assetSymbols: resolved.length ? resolved.map((a) => a.sym) : ['General Market Recap'],
    modulesCount: modules.length,
  });

  const sent = await sendResendEmail(env, {
    to: email,
    subject: existing?.status === 'active' ? 'Your Market Check Weekly Digest preferences were updated' : mail.subject,
    html: mail.html,
    text: mail.text,
  });

  if (!sent.ok) {
    return jsonResponse(
      { ok: false, error: 'Could not send confirmation email right now. Please try again shortly.' },
      { status: 502, cacheControl: 'no-store' },
    );
  }

  return jsonResponse(
    {
      ok: true,
      alreadyActive: existing?.status === 'active',
      message:
        existing?.status === 'active'
          ? 'Updated! We sent a confirmation link to your inbox so you can manage your digest anytime.'
          : 'Check your inbox and click the confirmation link to activate your Monday Weekly Market Digest.',
    },
    { cacheControl: 'no-store' },
  );
}
