import { SITE, getSameAsLinks } from '@data/site';

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export interface FaqSchemaItem {
  question: string;
  answer: string;
}

export function toAbsoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) {
    return pathOrUrl;
  }
  const base = SITE.url.replace(/\/+$/, '');
  if (!pathOrUrl || pathOrUrl === '/') {
    return `${base}/`;
  }
  const normalized = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  const hasExt = /\.[a-z0-9]+$/i.test(normalized);
  if (hasExt || normalized.endsWith('/')) {
    return `${base}${normalized}`;
  }
  return `${base}${normalized}/`;
}

export function buildOrganizationNode(): Record<string, unknown> {
  const sameAs = getSameAsLinks();
  return {
    '@type': 'Organization',
    '@id': `${toAbsoluteUrl('/')}#organization`,
    name: SITE.legalName,
    alternateName: SITE.brandName,
    url: toAbsoluteUrl('/'),
    description: `${SITE.inHouseScope} ${SITE.partnerScope}`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: SITE.address.street,
      addressLocality: SITE.address.city,
      addressRegion: SITE.address.region,
      postalCode: SITE.address.postalCode,
      addressCountry: SITE.address.country,
    },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'sales',
      email: SITE.contact.email,
      telephone: SITE.contact.phone,
      availableLanguage: ['English'],
    },
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

export function buildWebSiteNode(): Record<string, unknown> {
  return {
    '@type': 'WebSite',
    '@id': `${toAbsoluteUrl('/')}#website`,
    name: `${SITE.brandName} | ${SITE.legalName}`,
    url: toAbsoluteUrl('/'),
    publisher: { '@id': `${toAbsoluteUrl('/')}#organization` },
  };
}

export function buildWebPageNode(opts: {
  type?: 'WebPage' | 'CollectionPage' | 'ContactPage' | 'AboutPage';
  path: string;
  title: string;
  description: string;
}): Record<string, unknown> {
  const pageUrl = toAbsoluteUrl(opts.path);
  return {
    '@type': opts.type || 'WebPage',
    '@id': `${pageUrl}#webpage`,
    url: pageUrl,
    name: opts.title,
    description: opts.description,
    isPartOf: { '@id': `${toAbsoluteUrl('/')}#website` },
    about: { '@id': `${toAbsoluteUrl('/')}#organization` },
  };
}

export function buildBreadcrumbNode(items: BreadcrumbItem[]): Record<string, unknown> {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items
      .filter((item) => item.name.trim().length > 0)
      .map((item, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: item.name.trim(),
        item: toAbsoluteUrl(item.path),
      })),
  };
}

export function buildServiceNode(opts: {
  path: string;
  name: string;
  description: string;
  serviceType: string;
}): Record<string, unknown> {
  return {
    '@type': 'Service',
    '@id': `${toAbsoluteUrl(opts.path)}#service`,
    name: opts.name,
    description: opts.description,
    serviceType: opts.serviceType,
    provider: { '@id': `${toAbsoluteUrl('/')}#organization` },
    areaServed: 'Worldwide',
  };
}

export function buildFaqNode(faqs: readonly FaqSchemaItem[]): Record<string, unknown> | null {
  if (!faqs || faqs.length === 0) return null;
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

export function buildArticleNode(opts: {
  path: string;
  headline: string;
  description: string;
  pubDate: string;
  updatedDate: string;
  authorName: string;
  authorRole: string;
  imageUrl?: string;
}): Record<string, unknown> {
  const url = toAbsoluteUrl(opts.path);
  return {
    '@type': 'Article',
    '@id': `${url}#article`,
    headline: opts.headline,
    description: opts.description,
    datePublished: opts.pubDate,
    dateModified: opts.updatedDate,
    mainEntityOfPage: { '@id': `${url}#webpage` },
    author: {
      '@type': 'Person',
      name: opts.authorName,
      jobTitle: opts.authorRole,
    },
    publisher: { '@id': `${toAbsoluteUrl('/')}#organization` },
    ...(opts.imageUrl ? { image: opts.imageUrl } : {}),
  };
}
