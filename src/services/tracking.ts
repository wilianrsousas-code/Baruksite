import type { CookieConsentState, IntegrationSettings } from '../types/baruk';

const CONSENT_STORAGE_KEY = 'baruk_cookie_consent_v1';
const UTM_STORAGE_KEY = 'baruk_utm_params_v1';

export interface UtmParams {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
  utm_term: string;
}

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    _fbq?: unknown;
    gtag?: (...args: unknown[]) => void;
    dataLayer?: Array<Record<string, unknown> | unknown[]>;
  }
}

const firedConversionKeys = new Set<string>();
const injectedScripts = new Set<string>();
const initializedMetaPixels = new Set<string>();
let lastMetaPageViewKey = '';
let lastGaPageViewKey = '';

interface MetaFbqFunction {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  push: (...args: unknown[]) => void;
  loaded: boolean;
  version: string;
  getState?: () => { pixels?: Array<{ id?: string }> };
}

function sendMetaPageViewOnce() {
  if (typeof window.fbq !== 'function') return;
  const pageKey = `${window.location.pathname}${window.location.search}`;
  if (lastMetaPageViewKey === pageKey) return;
  lastMetaPageViewKey = pageKey;
  window.fbq('track', 'PageView');
}

export function getStoredConsent(): CookieConsentState {
  try {
    const raw = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) {
      return { decided: false, essential: true, analytics: false, marketing: false };
    }
    const parsed = JSON.parse(raw) as Partial<CookieConsentState>;
    return {
      decided: Boolean(parsed.decided),
      essential: true,
      analytics: Boolean(parsed.analytics),
      marketing: Boolean(parsed.marketing),
      updatedAt: parsed.updatedAt,
    };
  } catch {
    return { decided: false, essential: true, analytics: false, marketing: false };
  }
}

export function saveConsent(analytics: boolean, marketing: boolean): CookieConsentState {
  const next: CookieConsentState = {
    decided: true,
    essential: true,
    analytics,
    marketing,
    updatedAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export function captureUtmParams(search: string, allowMarketingStorage: boolean): UtmParams {
  const params = new URLSearchParams(search);
  const incoming: Partial<UtmParams> = {
    utm_source: params.get('utm_source')?.trim().slice(0, 120) || '',
    utm_medium: params.get('utm_medium')?.trim().slice(0, 120) || '',
    utm_campaign: params.get('utm_campaign')?.trim().slice(0, 120) || '',
    utm_content: params.get('utm_content')?.trim().slice(0, 120) || '',
    utm_term: params.get('utm_term')?.trim().slice(0, 120) || '',
  };

  const hasAnyIncoming = Object.values(incoming).some(Boolean);
  const existing = getStoredUtmParams();
  const merged: UtmParams = {
    utm_source: incoming.utm_source || existing.utm_source,
    utm_medium: incoming.utm_medium || existing.utm_medium,
    utm_campaign: incoming.utm_campaign || existing.utm_campaign,
    utm_content: incoming.utm_content || existing.utm_content,
    utm_term: incoming.utm_term || existing.utm_term,
  };

  if (hasAnyIncoming && allowMarketingStorage) {
    try {
      sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(merged));
    } catch {
      // Ignore storage error
    }
  }
  return merged;
}

export function getStoredUtmParams(): UtmParams {
  try {
    const raw = sessionStorage.getItem(UTM_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UtmParams>;
      return {
        utm_source: parsed.utm_source || '',
        utm_medium: parsed.utm_medium || '',
        utm_campaign: parsed.utm_campaign || '',
        utm_content: parsed.utm_content || '',
        utm_term: parsed.utm_term || '',
      };
    }
  } catch {
    // Ignore
  }
  return {
    utm_source: '',
    utm_medium: '',
    utm_campaign: '',
    utm_content: '',
    utm_term: '',
  };
}

function injectExternalScript(id: string, src: string) {
  if (injectedScripts.has(id) || document.getElementById(id)) return;
  try {
    const parsed = new URL(src);
    if (parsed.protocol !== 'https:') return;
  } catch {
    return;
  }
  const script = document.createElement('script');
  script.id = id;
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
  injectedScripts.add(id);
}

export function initConsentGatedTrackers(
  consent: CookieConsentState,
  settings: IntegrationSettings
) {
  if (!consent.decided) return;

  // Sync visitor LGPD choice with Google Consent Mode v2 (GTM / GA4)
  if (typeof window.gtag === 'function') {
    window.gtag('consent', 'update', {
      analytics_storage: consent.analytics ? 'granted' : 'denied',
      ad_storage: consent.marketing ? 'granted' : 'denied',
      ad_user_data: consent.marketing ? 'granted' : 'denied',
      ad_personalization: consent.marketing ? 'granted' : 'denied',
    });
  }

  // Analytics: GA4 & GTM
  if (consent.analytics) {
    const ga4 = settings.ga4MeasurementId?.trim() || '';
    if (
      /^G-[A-Z0-9]{4,20}$/i.test(ga4) &&
      !injectedScripts.has('baruk-ga4') &&
      !document.getElementById('baruk-ga4')
    ) {
      window.dataLayer = window.dataLayer || [];
      if (typeof window.gtag !== 'function') {
        window.gtag = function gtag(...args: unknown[]) {
          window.dataLayer?.push(args);
        };
      }
      window.gtag('js', new Date());
      window.gtag('config', ga4, { anonymize_ip: true });
      injectExternalScript(
        'baruk-ga4',
        `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4)}`
      );
    }

    const gtm = settings.gtmContainerId?.trim() || '';
    if (
      /^GTM-[A-Z0-9]{4,20}$/i.test(gtm) &&
      !injectedScripts.has('baruk-gtm') &&
      !document.getElementById('baruk-gtm')
    ) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
      injectExternalScript(
        'baruk-gtm',
        `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtm)}`
      );
    }
  }

  // Marketing: Meta Pixel & RD Station Monitoring Script (strictly gated by marketing cookie consent)
  if (!consent.marketing) {
    if (typeof window.fbq === 'function') {
      window.fbq('consent', 'revoke');
    }
  } else {
    const pixelId = settings.metaPixelId?.trim() || '';
    if (/^\d{8,22}$/.test(pixelId)) {
      if (typeof window.fbq !== 'function') {
        const fbqFn = function (...args: unknown[]) {
          if (fbqFn.callMethod) {
            fbqFn.callMethod(...args);
          } else {
            fbqFn.queue.push(args);
          }
        } as unknown as MetaFbqFunction;
        fbqFn.queue = [];
        fbqFn.push = fbqFn;
        fbqFn.loaded = true;
        fbqFn.version = '2.0';
        window.fbq = fbqFn;
        if (!window._fbq) {
          window._fbq = fbqFn;
        }
        injectExternalScript('baruk-meta-pixel', 'https://connect.facebook.net/en_US/fbevents.js');
      }

      const existingFbq = window.fbq as unknown as MetaFbqFunction;
      const alreadyInMetaState =
        typeof existingFbq.getState === 'function' &&
        Boolean(existingFbq.getState()?.pixels?.some((p) => String(p.id) === pixelId));

      window.fbq('consent', 'grant');

      if (!initializedMetaPixels.has(pixelId) && !alreadyInMetaState) {
        window.fbq('init', pixelId);
        initializedMetaPixels.add(pixelId);
      } else if (alreadyInMetaState) {
        initializedMetaPixels.add(pixelId);
      }

      sendMetaPageViewOnce();
    }

    const rdUrl = settings.rdTrackingScriptUrl?.trim() || '';
    if (
      rdUrl &&
      /^https:\/\/[a-z0-9.\-]*rdstation\.com\.br\//i.test(rdUrl) &&
      !injectedScripts.has('baruk-rd-monitor')
    ) {
      injectExternalScript('baruk-rd-monitor', rdUrl);
    }
  }
}

export type TrackingEventName =
  | 'PageView'
  | 'ViewContent'
  | 'Contact'
  | 'Lead'
  | 'SubmitApplication'
  | 'WhatsAppClick';

export function trackEvent(
  eventName: TrackingEventName,
  consent: CookieConsentState,
  metadata?: {
    contentName?: string;
    contentCategory?: string;
    dedupeKey?: string;
  }
) {
  if (!consent.decided) return;

  // Deduplication for conversion events
  if (metadata?.dedupeKey) {
    if (firedConversionKeys.has(metadata.dedupeKey)) return;
    firedConversionKeys.add(metadata.dedupeKey);
  }

  // Strictly non-PII payload only
  const safePayload: Record<string, string> = {};
  if (metadata?.contentName) safePayload.content_name = metadata.contentName.slice(0, 100);
  if (metadata?.contentCategory) safePayload.content_category = metadata.contentCategory.slice(0, 80);

  if (consent.marketing && typeof window.fbq === 'function') {
    if (eventName === 'PageView') {
      sendMetaPageViewOnce();
    } else if (eventName === 'WhatsAppClick') {
      // Custom event — never counted as Lead or Purchase
      window.fbq('trackCustom', 'WhatsAppClick', safePayload);
    } else {
      window.fbq('track', eventName, safePayload);
    }
  }

  if (consent.analytics) {
    if (eventName === 'PageView') {
      const pageKey = `${window.location.pathname}${window.location.search}`;
      if (lastGaPageViewKey !== pageKey) {
        lastGaPageViewKey = pageKey;
        if (typeof window.gtag === 'function') {
          window.gtag('event', 'page_view', {
            page_path: window.location.pathname,
            page_title: safePayload.content_name || document.title,
          });
        }
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ event: eventName, ...safePayload });
      }
    } else {
      if (typeof window.gtag === 'function') {
        window.gtag('event', eventName, safePayload);
      }
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: eventName, ...safePayload });
    }
  }
}

export function buildWhatsAppHref(rawNumber?: string, message?: string): string | null {
  if (!rawNumber) return null;
  const digits = rawNumber.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) return null;
  const withCountry = digits.length <= 11 ? `55${digits}` : digits;
  const text = encodeURIComponent(
    (message || 'Olá! Vim pelo portal BARUK TIGERS e gostaria de mais informações.').slice(0, 400)
  );
  return `https://wa.me/${withCountry}?text=${text}`;
}

export function isSafeHttpUrl(url?: string): boolean {
  if (!url) return false;
  if (url.startsWith('/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
