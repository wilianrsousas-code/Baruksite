import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { usePortal } from '../context/PortalContext';
import { captureUtmParams, trackEvent } from '../services/tracking';

const DEFAULT_OG_IMAGE = '/assets/eco-vic/horizonte/fachada-diurna.webp';

interface SeoHeadProps {
  title: string;
  description: string;
  noIndex?: boolean;
  ogType?: 'website' | 'article';
  ogImage?: string;
  contentName?: string;
  contentCategory?: string;
  jsonLd?: Record<string, unknown>;
}

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function SeoHead({
  title,
  description,
  noIndex = false,
  ogType = 'website',
  ogImage,
  contentName,
  contentCategory,
  jsonLd,
}: SeoHeadProps) {
  const location = useLocation();
  const { cookieConsent } = usePortal();

  useEffect(() => {
    const fullTitle = title.includes('BARUK TIGERS') ? title : `${title} | BARUK TIGERS`;
    document.title = fullTitle;

    const canonicalUrl = `${window.location.origin}${location.pathname}`;
    const imageCandidate = ogImage || DEFAULT_OG_IMAGE;
    const resolvedImg = imageCandidate.startsWith('http')
      ? imageCandidate
      : `${window.location.origin}${imageCandidate.startsWith('/') ? '' : '/'}${imageCandidate}`;

    setMetaTag('name', 'description', description);
    setMetaTag(
      'name',
      'robots',
      noIndex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large, max-snippet:-1'
    );
    setMetaTag('property', 'og:type', ogType);
    setMetaTag('property', 'og:title', fullTitle);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:image', resolvedImg);
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', fullTitle);
    setMetaTag('name', 'twitter:description', description);
    setMetaTag('name', 'twitter:image', resolvedImg);

    let canonicalEl = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute('href', canonicalUrl);

    // Optional page-level JSON-LD
    const ldId = 'baruk-page-jsonld';
    const existingLd = document.getElementById(ldId);
    if (existingLd) existingLd.remove();
    if (jsonLd) {
      const script = document.createElement('script');
      script.id = ldId;
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(jsonLd);
      document.head.appendChild(script);
    }

    // Capture UTM parameters & trigger consent-gated PageView / ViewContent
    captureUtmParams(location.search, cookieConsent.marketing);
    if (!noIndex) {
      trackEvent('PageView', cookieConsent, { contentName: fullTitle });
      if (contentName) {
        trackEvent('ViewContent', cookieConsent, {
          contentName,
          contentCategory,
        });
      }
    }

    return () => {
      const script = document.getElementById(ldId);
      if (script) script.remove();
    };
  }, [
    title,
    description,
    noIndex,
    ogType,
    ogImage,
    contentName,
    contentCategory,
    jsonLd,
    location.pathname,
    location.search,
    cookieConsent,
  ]);

  return null;
}
