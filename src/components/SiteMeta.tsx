import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { usePublicSiteQuery } from '../api/site';
export default function SiteMeta() {
  const { data } = usePublicSiteQuery(undefined, { pollingInterval: 60000 });
  const { pathname } = useLocation();
  useEffect(() => {
    const content = data?.content;
    document.title = content?.pageTitle || 'YatraGenie';
    function meta(name: string, value: string) { let element = document.head.querySelector<HTMLMetaElement>(`meta[name="${name}"]`); if (!element) { element = document.createElement('meta'); element.name = name; document.head.appendChild(element); } element.content = value; }
    const privatePage = /^\/(admin|account|book|my-bookings|login|signup|forgot-password|reset-password|request-verification|verify-email)(\/|$)/.test(pathname);
    meta('description', content?.pageDescription || ''); meta('robots', content?.allowIndexing && !privatePage ? 'index, follow' : 'noindex, nofollow');
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (content?.canonicalBaseUrl && !privatePage) { if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical); } canonical.href = content.canonicalBaseUrl.replace(/\/$/, '') + pathname; }
    else canonical?.remove();
  }, [data, pathname]);
  return null;
}
