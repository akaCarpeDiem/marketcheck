/**
 * GET /api/newsletter/confirm?token=...
 * Verifies the double opt-in token, activates the subscriber in KV,
 * and redirects cleanly to /newsletter/?subscribed=1&token=<prefsToken>.
 */
import {
  getSubscriber,
  publicOrigin,
  putSubscriber,
  signNewsletterToken,
  signingSecret,
  verifyNewsletterToken,
  type NewsletterEnv,
} from '../../_shared/newsletterStore';

export async function onRequestGet(context: {
  request: Request;
  env: NewsletterEnv;
}): Promise<Response> {
  const { request, env } = context;
  const origin = publicOrigin(request, env);
  const secret = signingSecret(env);
  const kv = env.LAYOUTS;
  const token = new URL(request.url).searchParams.get('token') ?? '';

  if (!kv || !secret || !token) {
    return Response.redirect(`${origin}/newsletter/?error=invalid_link`, 302);
  }

  const verified = await verifyNewsletterToken(token, 'confirm', secret);
  if (!verified) {
    return Response.redirect(`${origin}/newsletter/?error=expired_link`, 302);
  }

  const sub = await getSubscriber(kv, verified.email);
  if (!sub) {
    return Response.redirect(`${origin}/newsletter/?error=not_found`, 302);
  }

  const nowIso = new Date().toISOString();
  sub.status = 'active';
  sub.confirmedAt = sub.confirmedAt ?? nowIso;
  sub.updatedAt = nowIso;
  await putSubscriber(kv, sub);

  const prefsToken = await signNewsletterToken('prefs', sub.email, secret, 90);
  return Response.redirect(
    `${origin}/newsletter/?subscribed=1&token=${encodeURIComponent(prefsToken)}`,
    302,
  );
}
