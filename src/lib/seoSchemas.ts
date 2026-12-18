export function getSiteOrigin(): string {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return 'https://essentialsolar.jm';
}

export function buildLocalBusinessSchema() {
  const origin = getSiteOrigin();
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${origin}/#organization`,
    name: 'Essential Solar Systems Jamaica',
    alternateName: 'Essential Solar Jamaica',
    url: origin,
    logo: `${origin}/assets/optimized/logo-sunburst.webp`,
    image: `${origin}/og-preview.jpg`,
    description:
      'Turnkey residential and commercial solar energy systems, lithium battery backup, solar street lights, and engineering support across Jamaica.',
    telephone: '+1-876-852-4907',
    email: 'info@essentialsolar.jm',
    priceRange: '$$',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '23 Hope Road, Kingston 6',
      addressLocality: 'Kingston',
      addressRegion: 'St. Andrew',
      addressCountry: 'JM',
    },
    areaServed: {
      '@type': 'Country',
      name: 'Jamaica',
    },
    sameAs: [
      'https://www.instagram.com/essential.solar',
      'https://www.youtube.com/channel/UC1JxMweQxmNquKt4k2o-Qew',
    ],
  };
}

export function buildWebSiteSchema() {
  const origin = getSiteOrigin();
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Essential Solar Jamaica',
    url: origin,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${origin}/shop?search={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildServiceSchema(name: string, description: string, path: string) {
  const origin = getSiteOrigin();
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name,
    description,
    url: `${origin}${path}`,
    areaServed: {
      '@type': 'Country',
      name: 'Jamaica',
    },
    provider: {
      '@type': 'LocalBusiness',
      name: 'Essential Solar Systems Jamaica',
      url: origin,
    },
  };
}

export function buildFaqSchema(items: Array<{ question: string; answer: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}
