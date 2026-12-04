/**
 * Privacy-safe Google Analytics 4 (GA4) event & SPA page-view helpers.
 * Never sends PII (emails, names, quantities, or personal portfolio values).
 * Safe no-op when gtag is blocked by an ad-blocker or running in Node tests.
 */

type GtagFn = (command: 'event' | 'config', name: string, params?: Record<string, unknown>) => void;

function gtag(): GtagFn | null {
  if (typeof window === 'undefined') return null;
  const fn = (window as unknown as { gtag?: unknown }).gtag;
  return typeof fn === 'function' ? (fn as GtagFn) : null;
}

export function trackEvent(
  name: string,
  params?: Record<string, string | number | boolean | undefined>,
): void {
  const fn = gtag();
  if (!fn) return;
  try {
    fn('event', name, params);
  } catch {
    // Ignore analytics errors so app UX is never affected.
  }
}

export function trackPageView(pagePath: string, pageTitle: string): void {
  const fn = gtag();
  if (!fn) return;
  try {
    fn('event', 'page_view', {
      page_path: pagePath,
      page_location: typeof location !== 'undefined' ? location.href : undefined,
      page_title: pageTitle,
    });
  } catch {
    // Ignore analytics errors.
  }
}
