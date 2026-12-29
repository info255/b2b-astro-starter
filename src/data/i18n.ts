/**
 * i18n Scaffolding (English-first by default)
 *
 * Per International SEO Go/No-Go rules, keep ENABLED_LOCALES strictly limited to
 * languages with verified glossary terms and reviewed copy. Once you run
 * scripts/translate_deepseek.py and add locale routes, append codes to ENABLED_LOCALES.
 */

export const DEFAULT_LOCALE = 'en' as const;

export const ENABLED_LOCALES = ['en'] as const;

export type SupportedLocale = (typeof ENABLED_LOCALES)[number];

export interface LocaleConfig {
  code: SupportedLocale;
  hreflang: string;
  label: string;
  prefix: string;
}

export const LOCALE_MAP: Record<SupportedLocale, LocaleConfig> = {
  en: {
    code: 'en',
    hreflang: 'en',
    label: 'English',
    prefix: '',
  },
};

export interface AlternateLink {
  hreflang: string;
  href: string;
}

/**
 * Generates hreflang links only when >= 2 locales are enabled.
 * Returns [] in single-locale mode to avoid redundant self-only hreflang tags.
 */
export function getAlternateLinks(pathname: string, siteUrl: string): AlternateLink[] {
  if (ENABLED_LOCALES.length <= 1) {
    return [];
  }
  const cleanPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const base = siteUrl.replace(/\/+$/, '');
  const links: AlternateLink[] = ENABLED_LOCALES.map((loc) => {
    const prefix = LOCALE_MAP[loc].prefix;
    return {
      hreflang: LOCALE_MAP[loc].hreflang,
      href: `${base}${prefix}${cleanPath}`,
    };
  });
  links.push({
    hreflang: 'x-default',
    href: `${base}${cleanPath}`,
  });
  return links;
}

export const UI_STRINGS = {
  primaryCta: 'Request Project Quote',
  secondaryCta: 'Inspect Quality Gates',
  rfqSectionEyebrow: 'Direct Engineering Desk',
  rfqSectionTitle: 'Send Your Component or Assembly Project Brief',
  rfqSectionSubtitle:
    'Share your 3D CAD link, material requirements, target market, and estimated batch volume for a structured DFM and quotation review.',
  breadcrumbsHome: 'Home',
} as const;
