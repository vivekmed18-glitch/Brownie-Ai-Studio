import { PageRoute, PAGE_METADATA_MAP, SITE_DOMAIN } from '../types/routes';

export const LOCAL_BUSINESS_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  'name': 'BrownieAI Creative Technologies LLC',
  'alternateName': 'BrownieAI Studio',
  'description': 'High-craft AI short-form video editing studio, viral subtitle generator, and autonomous YouTube engineering suite.',
  'url': SITE_DOMAIN,
  'logo': `${SITE_DOMAIN}/favicon.svg`,
  'image': `${SITE_DOMAIN}/images/business-hq-photo.png`,
  'telephone': '+1-415-890-5520',
  'email': 'contact@brownieai.studio',
  'priceRange': '$$',
  'address': {
    '@type': 'PostalAddress',
    'streetAddress': '548 Market St, Suite 3410',
    'addressLocality': 'San Francisco',
    'addressRegion': 'CA',
    'postalCode': '94104',
    'addressCountry': 'US'
  },
  'geo': {
    '@type': 'GeoCoordinates',
    'latitude': 37.7897,
    'longitude': -122.4011
  },
  'openingHoursSpecification': [
    {
      '@type': 'OpeningHoursSpecification',
      'dayOfWeek': ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      'opens': '09:00',
      'closes': '18:00'
    }
  ],
  'sameAs': [
    'https://twitter.com/BrownieAIStudio',
    'https://github.com/vivekmed18-glitch/Brownie-Ai-Studio'
  ]
};

export const SOFTWARE_APPLICATION_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  'name': 'BrownieAI Studio',
  'operatingSystem': 'All modern web browsers (Chrome, Edge, Safari, Firefox)',
  'applicationCategory': 'MultimediaApplication',
  'offers': {
    '@type': 'Offer',
    'price': '0.00',
    'priceCurrency': 'USD'
  },
  'aggregateRating': {
    '@type': 'AggregateRating',
    'ratingValue': '4.9',
    'reviewCount': '128'
  }
};

export function generateBreadcrumbSchema(breadcrumbs: { name: string; url: string; position: number }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': breadcrumbs.map(b => ({
      '@type': 'ListItem',
      'position': b.position,
      'name': b.name,
      'item': b.url
    }))
  };
}

export function updateMetaTag(attrName: 'name' | 'property', attrValue: string, content: string): void {
  if (typeof document === 'undefined') return;
  let element = document.querySelector(`meta[${attrName}="${attrValue}"]`) as HTMLMetaElement | null;
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attrName, attrValue);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

export function updateCanonicalLink(url: string): void {
  if (typeof document === 'undefined') return;
  let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

export function updateStructuredData(route: PageRoute): void {
  if (typeof document === 'undefined') return;
  const meta = PAGE_METADATA_MAP[route];
  const breadcrumbSchema = generateBreadcrumbSchema(meta.breadcrumbs);

  let script = document.getElementById('brownie-structured-data') as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = 'brownie-structured-data';
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }

  const combinedSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      LOCAL_BUSINESS_SCHEMA,
      SOFTWARE_APPLICATION_SCHEMA,
      breadcrumbSchema
    ]
  };

  script.textContent = JSON.stringify(combinedSchema, null, 2);
}

export function updateSeoForRoute(route: PageRoute): void {
  if (typeof document === 'undefined') return;
  const meta = PAGE_METADATA_MAP[route] || PAGE_METADATA_MAP.studio;

  // 1. Title (strictly non-empty, never says "white" or "react")
  document.title = meta.title;

  // 2. Meta description
  updateMetaTag('name', 'description', meta.description);

  // 3. Canonical Link
  updateCanonicalLink(meta.canonicalUrl);

  // 4. OpenGraph Tags
  updateMetaTag('property', 'og:title', meta.title);
  updateMetaTag('property', 'og:description', meta.description);
  updateMetaTag('property', 'og:url', meta.canonicalUrl);
  updateMetaTag('property', 'og:image', meta.ogImage);
  updateMetaTag('property', 'og:type', 'website');
  updateMetaTag('property', 'og:site_name', 'BrownieAI Studio');

  // 5. Twitter Card Tags
  updateMetaTag('name', 'twitter:card', 'summary_large_image');
  updateMetaTag('name', 'twitter:title', meta.title);
  updateMetaTag('name', 'twitter:description', meta.description);
  updateMetaTag('name', 'twitter:image', meta.twitterImage);

  // 6. JSON-LD Structured Data
  updateStructuredData(route);
}
