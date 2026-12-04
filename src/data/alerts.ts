/**
 * Browser-local price alerts: let visitors set above/below price targets on
 * any stock, ETF, crypto or commodity without needing an account.
 */
import { lookup, priceText, type AssetRef } from './assets';
import { crypto, equities, quotes, wantQuotes } from './market';
import { trackEvent } from '../lib/analytics';
import { readJson, writeJson } from '../lib/storage';
import { signal } from '../lib/store';
import { toast } from '../ui/toast';

export type PriceAlert = {
  id: string;
  ref: AssetRef;
  dir: 'above' | 'below';
  target: number;
  createdAt: number;
  triggeredAt?: number;
};

const ALERTS_KEY = 'mc-alerts-v1';
export const MAX_ALERTS = 25;

function load(): PriceAlert[] {
  const raw = readJson<unknown>(ALERTS_KEY, []);
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((a): a is PriceAlert => !!a && typeof a === 'object' && typeof (a as PriceAlert).id === 'string' && typeof (a as PriceAlert).target === 'number' && (a as PriceAlert).target > 0)
    .slice(0, MAX_ALERTS);
}

export const alerts = signal<PriceAlert[]>(load());

function persist(next: PriceAlert[]): void {
  alerts.set(next);
  writeJson(ALERTS_KEY, next);
}

export function addAlert(ref: AssetRef, dir: 'above' | 'below', target: number): boolean {
  if (!(target > 0) || alerts.get().length >= MAX_ALERTS) return false;
  const item: PriceAlert = {
    id: `${Date.now().toString(36)}${Math.floor(Math.random() * 1e5).toString(36)}`,
    ref: { ...ref },
    dir,
    target,
    createdAt: Date.now(),
  };
  persist([item, ...alerts.get()]);
  syncAlertQuotes();
  trackEvent('portfolio_add', { item_type: 'alert', asset_kind: ref.kind });
  return true;
}

export function removeAlert(id: string): void {
  persist(alerts.get().filter((a) => a.id !== id));
  syncAlertQuotes();
}

export function resetAlert(id: string): void {
  persist(alerts.get().map((a) => (a.id === id ? { ...a, triggeredAt: undefined } : a)));
}

function syncAlertQuotes(): void {
  const syms = alerts
    .get()
    .filter((a) => !a.triggeredAt && !a.ref.cg && a.ref.yahoo)
    .map((a) => a.ref.yahoo!);
  wantQuotes('alerts', syms);
}

function checkAlerts(): void {
  const list = alerts.get();
  if (!list.length) return;
  let changed = false;
  const next = list.map((a) => {
    if (a.triggeredAt) return a;
    const p = lookup(a.ref);
    if (p.price == null) return a;
    const hit = a.dir === 'above' ? p.price >= a.target : p.price <= a.target;
    if (!hit) return a;
    changed = true;
    const msg = `Price alert: ${a.ref.sym} is ${a.dir} ${priceText(a.ref, a.target)} (now ${priceText(a.ref, p.price)})`;
    toast(msg, 'good');
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      try {
        new Notification('Market Check Price Alert', { body: msg, icon: '/favicon-192.png' });
      } catch {
        /* ignore notification failures */
      }
    }
    return { ...a, triggeredAt: Date.now() };
  });
  if (changed) persist(next);
}

let started = false;
export function startAlertMonitor(): void {
  if (started) return;
  started = true;
  syncAlertQuotes();
  crypto.subscribe(checkAlerts);
  equities.subscribe(checkAlerts);
  quotes.subscribe(checkAlerts);
}
