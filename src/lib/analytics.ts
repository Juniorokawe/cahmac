export type CookieConsentStatus = 'unset' | 'accepted' | 'rejected' | 'custom';

export interface CookiePreferences {
  essential: true;
  analytics: boolean;
  updatedAt: string;
}

const CONSENT_STORAGE_KEY = 'cahmac-cookie-consent';
const ANALYTICS_SCRIPT_ID = 'cahmac-analytics-script';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    plausible?: (eventName: string, options?: { props?: Record<string, string> }) => void;
  }
}

const rawPlausibleDomain = (import.meta.env.VITE_PLAUSIBLE_DOMAIN as string | undefined)?.trim() || '';
const rawGaMeasurementId = (import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined)?.trim() || '';

// Strict format validation so untrusted values can never inject script URLs
const PLAUSIBLE_DOMAIN = /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(rawPlausibleDomain)
  ? rawPlausibleDomain
  : '';
const GA_MEASUREMENT_ID = /^G-[A-Z0-9]{6,14}$/i.test(rawGaMeasurementId)
  ? rawGaMeasurementId.toUpperCase()
  : '';

export const analyticsProviderConfigured = Boolean(PLAUSIBLE_DOMAIN || GA_MEASUREMENT_ID);

export function readStoredCookiePreferences(): CookiePreferences | null {
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CookiePreferences>;
    if (typeof parsed.analytics !== 'boolean') return null;
    return {
      essential: true,
      analytics: parsed.analytics,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function saveCookiePreferences(analyticsEnabled: boolean): CookiePreferences {
  const prefs: CookiePreferences = {
    essential: true,
    analytics: analyticsEnabled,
    updatedAt: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors (private browsing)
  }

  if (analyticsEnabled) {
    initializeAnalytics();
  } else {
    teardownAnalytics();
  }

  return prefs;
}

export function initializeAnalytics(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (document.getElementById(ANALYTICS_SCRIPT_ID)) return;

  if (PLAUSIBLE_DOMAIN) {
    const script = document.createElement('script');
    script.id = ANALYTICS_SCRIPT_ID;
    script.defer = true;
    script.dataset.domain = PLAUSIBLE_DOMAIN;
    script.src = 'https://plausible.io/js/script.js';
    document.head.appendChild(script);
    return;
  }

  if (GA_MEASUREMENT_ID) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
    window.gtag('js', new Date());
    window.gtag('config', GA_MEASUREMENT_ID, {
      anonymize_ip: true,
      cookie_flags: 'SameSite=Lax;Secure',
    });

    const script = document.createElement('script');
    script.id = ANALYTICS_SCRIPT_ID;
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`;
    document.head.appendChild(script);
  }
}

function teardownAnalytics(): void {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById(ANALYTICS_SCRIPT_ID);
  if (existing) {
    existing.remove();
  }
}

export function trackPageView(path: string): void {
  if (typeof window === 'undefined') return;
  const prefs = readStoredCookiePreferences();
  if (!prefs?.analytics) return;

  // Never send private admin routes to analytics
  if (path === '/admin' || path.startsWith('/admin/')) return;

  if (typeof window.gtag === 'function' && GA_MEASUREMENT_ID) {
    window.gtag('event', 'page_view', {
      page_path: path,
      page_location: `${window.location.origin}${path}`,
    });
  } else if (typeof window.plausible === 'function') {
    window.plausible('pageview');
  }
}

export function trackEvent(name: string, props?: Record<string, string>): void {
  if (typeof window === 'undefined') return;
  const prefs = readStoredCookiePreferences();
  if (!prefs?.analytics) return;

  if (typeof window.gtag === 'function' && GA_MEASUREMENT_ID) {
    window.gtag('event', name, props || {});
  } else if (typeof window.plausible === 'function') {
    window.plausible(name, props ? { props } : undefined);
  }
}
