import { useEffect } from 'react';
import { trackPageView } from '../lib/consent';

interface SEOProps {
  title: string;
  description: string;
  canonicalPath?: string;
  canonicalUrl?: string;
  ogType?: 'website' | 'product' | 'article';
  ogImage?: string;
  noindex?: boolean;
  schema?: Record<string, any> | Record<string, any>[];
}

function resolveAbsoluteUrl(value: string, origin: string): string {
  if (!value) return `${origin}/og-preview.jpg`;
  if (/^https?:\/\//i.test(value)) return value;
  return `${origin}${value.startsWith('/') ? value : `/${value}`}`;
}

export default function SEO({
  title,
  description,
  canonicalPath,
  canonicalUrl,
  ogType = 'website',
  ogImage,
  noindex = false,
  schema,
}: SEOProps) {
  const schemaJson = schema ? JSON.stringify(schema) : '';

  useEffect(() => {
    const origin = window.location.origin;
    const formattedTitle = title.includes('Essential Solar')
      ? title
      : `${title} | Essential Solar Jamaica`;
    const cleanDescription = description.trim().slice(0, 160);

    document.title = formattedTitle;

    const updateOrCreateMeta = (attrName: string, attrVal: string, content: string) => {
      let el = document.querySelector(`meta[${attrName}="${attrVal}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attrName, attrVal);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    const rawPath = canonicalPath || window.location.pathname;
    const normalizedPath = rawPath === '/' ? '' : rawPath.replace(/\/+$/, '');
    const resolvedCanonical = canonicalUrl
      ? resolveAbsoluteUrl(canonicalUrl, origin)
      : `${origin}${normalizedPath || '/'}`;
    const resolvedOgImage = resolveAbsoluteUrl(ogImage || '/og-preview.jpg', origin);

    updateOrCreateMeta('name', 'description', cleanDescription);
    updateOrCreateMeta('name', 'robots', noindex ? 'noindex, follow' : 'index, follow');

    updateOrCreateMeta('property', 'og:site_name', 'Essential Solar Jamaica');
    updateOrCreateMeta('property', 'og:title', formattedTitle);
    updateOrCreateMeta('property', 'og:description', cleanDescription);
    updateOrCreateMeta('property', 'og:image', resolvedOgImage);
    updateOrCreateMeta('property', 'og:url', resolvedCanonical);
    updateOrCreateMeta('property', 'og:type', ogType);

    updateOrCreateMeta('name', 'twitter:card', 'summary_large_image');
    updateOrCreateMeta('name', 'twitter:title', formattedTitle);
    updateOrCreateMeta('name', 'twitter:description', cleanDescription);
    updateOrCreateMeta('name', 'twitter:image', resolvedOgImage);

    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', resolvedCanonical);

    const existingSchema = document.getElementById('ld-json-schema');
    if (existingSchema) {
      existingSchema.remove();
    }

    if (schemaJson) {
      const schemaScript = document.createElement('script');
      schemaScript.setAttribute('type', 'application/ld+json');
      schemaScript.setAttribute('id', 'ld-json-schema');
      schemaScript.textContent = schemaJson;
      document.head.appendChild(schemaScript);
    }

    if (!noindex) {
      trackPageView(window.location.pathname, formattedTitle);
    }

    return () => {
      const scriptToClean = document.getElementById('ld-json-schema');
      if (scriptToClean) {
        scriptToClean.remove();
      }
    };
  }, [title, description, canonicalPath, canonicalUrl, ogType, ogImage, noindex, schemaJson]);

  return null;
}
