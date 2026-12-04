/**
 * KV subscriber storage, HMAC-signed action tokens (confirm / prefs / unsub),
 * and Resend email delivery for the Market Check Weekly Market Digest.
 */
import type { AuthEnv } from './session';
import {
  normalizeNewsletterAssets,
  normalizeNewsletterModules,
  type DigestModuleId,
} from './newsletterConfig';

export type NewsletterEnv = AuthEnv & {
  DIGEST_SECRET?: string;
};

export interface NewsletterSubscriber {
  email: string;
  status: 'pending' | 'active';
  assets: string[];
  modules: DigestModuleId[];
  createdAt: string;
  confirmedAt?: string;
  updatedAt: string;
  lastSentWeek?: string;
}

export type TokenPurpose = 'confirm' | 'prefs' | 'unsub';

interface SignedTokenPayload {
  p: TokenPurpose;
  e: string;
  exp: number;
}

const SUB_PREFIX = 'nl:sub:';
const RL_PREFIX = 'nl:rl:';

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 160;
}

function b64url(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]!);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64urlDecode(s: string): Uint8Array {
  const pad = s.length % 4 === 0 ? '' : '='.repeat(4 - (s.length % 4));
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/') + pad;
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function sha256Hex(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function signingSecret(env: NewsletterEnv): string | null {
  return env.SESSION_SECRET?.trim() || env.DIGEST_SECRET?.trim() || null;
}

async function hmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  );
}

export async function signNewsletterToken(
  purpose: TokenPurpose,
  email: string,
  secret: string,
  ttlDays = 90,
): Promise<string> {
  const payload: SignedTokenPayload = {
    p: purpose,
    e: normalizeEmail(email),
    exp: Math.floor(Date.now() / 1000) + ttlDays * 86_400,
  };
  const body = b64url(new TextEncoder().encode(JSON.stringify(payload)));
  const key = await hmacKey(secret);
  const sig = b64url(new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(body))));
  return `${body}.${sig}`;
}

export async function verifyNewsletterToken(
  token: string,
  expectedPurpose: TokenPurpose,
  secret: string,
): Promise<{ email: string } | null> {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  if (!body || !sig) return null;
  try {
    const key = await hmacKey(secret);
    const ok = await crypto.subtle.verify(
      'HMAC',
      key,
      b64urlDecode(sig),
      new TextEncoder().encode(body),
    );
    if (!ok) return null;
    const parsed = JSON.parse(new TextDecoder().decode(b64urlDecode(body))) as SignedTokenPayload;
    if (parsed.p !== expectedPurpose || !parsed.e || typeof parsed.exp !== 'number') return null;
    if (parsed.exp * 1000 < Date.now()) return null;
    return { email: normalizeEmail(parsed.e) };
  } catch {
    return null;
  }
}

async function subKey(email: string): Promise<string> {
  return `${SUB_PREFIX}${await sha256Hex(normalizeEmail(email))}`;
}

export async function getSubscriber(
  kv: KVNamespace | undefined,
  email: string,
): Promise<NewsletterSubscriber | null> {
  if (!kv) return null;
  const raw = await kv.get(await subKey(email));
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<NewsletterSubscriber>;
    if (!parsed.email) return null;
    return {
      email: normalizeEmail(parsed.email),
      status: parsed.status === 'active' ? 'active' : 'pending',
      assets: normalizeNewsletterAssets(parsed.assets),
      modules: normalizeNewsletterModules(parsed.modules),
      createdAt: parsed.createdAt || new Date().toISOString(),
      confirmedAt: parsed.confirmedAt,
      updatedAt: parsed.updatedAt || new Date().toISOString(),
      lastSentWeek: parsed.lastSentWeek,
    };
  } catch {
    return null;
  }
}

export async function putSubscriber(
  kv: KVNamespace,
  sub: NewsletterSubscriber,
): Promise<void> {
  await kv.put(await subKey(sub.email), JSON.stringify(sub));
}

export async function deleteSubscriber(
  kv: KVNamespace,
  email: string,
): Promise<void> {
  await kv.delete(await subKey(email));
}

export async function listActiveSubscribers(kv: KVNamespace): Promise<NewsletterSubscriber[]> {
  const out: NewsletterSubscriber[] = [];
  let cursor: string | undefined;
  for (let page = 0; page < 50; page++) {
    const res = await kv.list({ prefix: SUB_PREFIX, cursor, limit: 1000 });
    for (const k of res.keys) {
      const raw = await kv.get(k.name);
      if (!raw) continue;
      try {
        const sub = JSON.parse(raw) as NewsletterSubscriber;
        if (sub.status === 'active' && sub.email) out.push(sub);
      } catch {
        // Ignore malformed KV entry.
      }
    }
    if (res.list_complete) break;
    cursor = res.cursor;
  }
  return out;
}

/** Simple per-email subscribe rate limit: max 4 requests per hour. */
export async function checkSubscribeRateLimit(
  kv: KVNamespace | undefined,
  email: string,
): Promise<boolean> {
  if (!kv) return true;
  const key = `${RL_PREFIX}${await sha256Hex(normalizeEmail(email))}`;
  const count = Number((await kv.get(key)) || '0');
  if (count >= 4) return false;
  await kv.put(key, String(count + 1), { expirationTtl: 3600 });
  return true;
}

export function publicOrigin(request: Request, env: NewsletterEnv): string {
  if (env.PUBLIC_ORIGIN?.trim()) return env.PUBLIC_ORIGIN.trim().replace(/\/+$/, '');
  const u = new URL(request.url);
  if (u.hostname === 'localhost' || u.hostname === '127.0.0.1') return u.origin;
  return 'https://marketcheck.money';
}

export async function sendResendEmail(
  env: NewsletterEnv,
  params: {
    to: string;
    subject: string;
    html: string;
    text: string;
    unsubscribeUrl?: string;
  },
): Promise<{ ok: boolean; id?: string; error?: string }> {
  if (!env.RESEND_API_KEY) {
    return { ok: false, error: 'RESEND_API_KEY is not configured' };
  }
  const from = env.MAGIC_FROM_EMAIL?.trim() || 'Market Check <noreply@marketcheck.money>';
  const headers: Record<string, string> = {};
  if (params.unsubscribeUrl) {
    headers['List-Unsubscribe'] = `<${params.unsubscribeUrl}>`;
    headers['List-Unsubscribe-Post'] = 'List-Unsubscribe=One-Click';
  }
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [params.to],
      reply_to: 'support@marketcheck.money',
      subject: params.subject,
      html: params.html,
      text: params.text,
      headers: Object.keys(headers).length ? headers : undefined,
    }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    console.error('Resend newsletter error', res.status, body.slice(0, 300));
    return { ok: false, error: `Resend HTTP ${res.status}` };
  }
  const json = (await res.json().catch(() => ({}))) as { id?: string };
  return { ok: true, id: json.id };
}
