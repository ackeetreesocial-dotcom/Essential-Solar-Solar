export interface CookieConsentPreferences {
  essential: true;
  analytics: boolean;
  marketing: boolean;
  timestamp: string;
}

const CONSENT_STORAGE_KEY = 'essential_solar_cookie_consent';
export const CONSENT_UPDATED_EVENT = 'essential_solar_consent_updated';
export const CONSENT_OPEN_EVENT = 'essential_solar_open_cookie_preferences';

type ConsentListener = (prefs: CookieConsentPreferences) => void;

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown> | unknown[]>;
    gtag?: (...args: unknown[]) => void;
  }
}

export function getCookieConsent(): CookieConsentPreferences | null {
  try {
    const raw = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    return {
      essential: true,
      analytics: Boolean(parsed.analytics),
      marketing: Boolean(parsed.marketing),
      timestamp: typeof parsed.timestamp === 'string' ? parsed.timestamp : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function hasAnalyticsConsent(): boolean {
  return Boolean(getCookieConsent()?.analytics);
}

export function hasMarketingConsent(): boolean {
  return Boolean(getCookieConsent()?.marketing);
}

function syncConsentModeSignals(prefs: CookieConsentPreferences): void {
  if (typeof window === 'undefined') return;
  const consentPayload = {
    analytics_storage: prefs.analytics ? 'granted' : 'denied',
    ad_storage: prefs.marketing ? 'granted' : 'denied',
    ad_user_data: prefs.marketing ? 'granted' : 'denied',
    ad_personalization: prefs.marketing ? 'granted' : 'denied',
    functionality_storage: 'granted',
    security_storage: 'granted',
  };

  if (typeof window.gtag === 'function') {
    window.gtag('consent', 'update', consentPayload);
  }
  if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push({
      event: 'consent_update',
      ...consentPayload,
    });
  }
}

export function saveCookieConsent(
  prefs: Pick<CookieConsentPreferences, 'analytics' | 'marketing'>
): CookieConsentPreferences {
  const next: CookieConsentPreferences = {
    essential: true,
    analytics: Boolean(prefs.analytics),
    marketing: Boolean(prefs.marketing),
    timestamp: new Date().toISOString(),
  };

  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage write errors in restricted browsing contexts
  }

  syncConsentModeSignals(next);

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent<CookieConsentPreferences>(CONSENT_UPDATED_EVENT, { detail: next }));
  }

  return next;
}

export function onConsentChange(listener: ConsentListener): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (event: Event) => {
    const custom = event as CustomEvent<CookieConsentPreferences>;
    if (custom.detail) listener(custom.detail);
  };
  window.addEventListener(CONSENT_UPDATED_EVENT, handler);
  return () => window.removeEventListener(CONSENT_UPDATED_EVENT, handler);
}

export function openCookiePreferences(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(CONSENT_OPEN_EVENT));
}

export function trackAnalyticsEvent(
  eventName: string,
  params: Record<string, string | number | boolean> = {}
): void {
  if (!hasAnalyticsConsent() || typeof window === 'undefined') return;

  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, params);
  }
  if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push({
      event: eventName,
      ...params,
    });
  }
}

export function trackPageView(path: string, title: string): void {
  trackAnalyticsEvent('page_view', {
    page_path: path,
    page_title: title,
  });
}

// Re-sync persisted consent signals once on client boot
if (typeof window !== 'undefined') {
  const existing = getCookieConsent();
  if (existing) {
    syncConsentModeSignals(existing);
  }
}
