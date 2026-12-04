/**
 * GET & POST /api/newsletter/unsubscribe?token=...
 * Supports both browser 1-click links (redirect to /newsletter/?unsubscribed=1)
 * and RFC 8058 Gmail/Yahoo List-Unsubscribe-Post automated one-click POSTs.
 */
import { jsonResponse } from '../../_shared/edgeCache';
import {
  deleteSubscriber,
  publicOrigin,
  signingSecret,
  verifyNewsletterToken,
  type NewsletterEnv,
} from '../../_shared/newsletterStore';

async function handleUnsub(request: Request, env: NewsletterEnv): Promise<boolean> {
  const secret = signingSecret(env);
  const kv = env.LAYOUTS;
  const token = new URL(request.url).searchParams.get('token') ?? '';
  if (!kv || !secret || !token) return false;
  const verified = await verifyNewsletterToken(token, 'unsub', secret);
  if (!verified) return false;
  await deleteSubscriber(kv, verified.email);
  return true;
}

export async function onRequestGet(context: {
  request: Request;
  env: NewsletterEnv;
}): Promise<Response> {
  const origin = publicOrigin(context.request, context.env);
  const ok = await handleUnsub(context.request, context.env);
  return Response.redirect(
    `${origin}/newsletter/?${ok ? 'unsubscribed=1' : 'error=invalid_link'}`,
    302,
  );
}

export async function onRequestPost(context: {
  request: Request;
  env: NewsletterEnv;
}): Promise<Response> {
  const ok = await handleUnsub(context.request, context.env);
  return jsonResponse({ ok }, { status: ok ? 200 : 400, cacheControl: 'no-store' });
}
