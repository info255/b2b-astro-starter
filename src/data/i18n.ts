/**
 * Bilingual Subdirectory i18n Engine (English `/` + Spanish `/es/`)
 *
 * Commercial and conversion pages exist in both English and Spanish with reciprocal
 * hreflang tags (en, es, x-default). The /blog/ remains English-only by default to
 * prevent thin machine-translated blog bloat.
 */

export const DEFAULT_LOCALE = 'en' as const;

export const ENABLED_LOCALES = ['en', 'es'] as const;

export type SupportedLocale = (typeof ENABLED_LOCALES)[number];

export interface LocaleConfig {
  code: SupportedLocale;
  hreflang: string;
  label: string;
  nativeName: string;
  prefix: string;
}

export const LOCALE_MAP: Record<SupportedLocale, LocaleConfig> = {
  en: {
    code: 'en',
    hreflang: 'en',
    label: 'EN',
    nativeName: 'English',
    prefix: '',
  },
  es: {
    code: 'es',
    hreflang: 'es',
    label: 'ES',
    nativeName: 'Español',
    prefix: '/es',
  },
};

export interface AlternateLink {
  hreflang: string;
  href: string;
}

export function stripLocalePrefix(pathname: string): string {
  const normalized = pathname.startsWith('/') ? pathname : `/${pathname}`;
  for (const loc of ENABLED_LOCALES) {
    const prefix = LOCALE_MAP[loc].prefix;
    if (!prefix) continue;
    if (normalized === prefix || normalized === `${prefix}/`) {
      return '/';
    }
    if (normalized.startsWith(`${prefix}/`)) {
      return normalized.slice(prefix.length);
    }
  }
  return normalized;
}

export function localizePath(path: string, locale: SupportedLocale): string {
  if (
    !path ||
    path.startsWith('#') ||
    path.startsWith('http://') ||
    path.startsWith('https://') ||
    path.startsWith('mailto:') ||
    path.startsWith('tel:') ||
    path.startsWith('/api/') ||
    path === '/llms.txt' ||
    path === '/sitemap-index.xml' ||
    path.startsWith('/blog/') ||
    path === '/blog'
  ) {
    return path;
  }
  const basePath = stripLocalePrefix(path);
  const prefix = LOCALE_MAP[locale].prefix;
  if (!prefix) return basePath;
  return basePath === '/' ? `${prefix}/` : `${prefix}${basePath}`;
}

export function getAlternateLinks(pathname: string, siteUrl: string): AlternateLink[] {
  if (ENABLED_LOCALES.length <= 1) {
    return [];
  }
  const cleanPath = stripLocalePrefix(pathname);
  const base = siteUrl.replace(/\/+$/, '');
  const links: AlternateLink[] = ENABLED_LOCALES.map((loc) => {
    const prefix = LOCALE_MAP[loc].prefix;
    const locPath = cleanPath === '/' && prefix ? `${prefix}/` : `${prefix}${cleanPath}`;
    return {
      hreflang: LOCALE_MAP[loc].hreflang,
      href: `${base}${locPath}`,
    };
  });
  links.push({
    hreflang: 'x-default',
    href: `${base}${cleanPath}`,
  });
  return links;
}

export interface UiStrings {
  primaryCta: string;
  secondaryCta: string;
  breadcrumbsHome: string;
  navLabels: Record<string, string>;
  footerColumns: Record<string, string>;
  footerLinkLabels: Record<string, string>;
  megaMenuPrompt: string;
  allProductsLabel: string;
  allProductsDesc: string;
  rfqSectionEyebrow: string;
  rfqSectionTitle: string;
  rfqSectionSubtitle: string;
  rfqCoordinatorReplyTitle: string;
  rfqDirectChannelsTitle: string;
  faqEyebrow: string;
  faqDefaultHeading: string;
  dockWhatsapp: string;
  form: {
    fullNameLabel: string;
    fullNamePlaceholder: string;
    workEmailLabel: string;
    workEmailPlaceholder: string;
    marketLabel: string;
    marketPlaceholder: string;
    scopeLabel: string;
    companyLabel: string;
    companyPlaceholder: string;
    whatsappLabel: string;
    whatsappPlaceholder: string;
    briefLabel: string;
    briefPlaceholder: string;
    privacyPrefix: string;
    privacyLinkText: string;
    privacySuffix: string;
    submitIdle: string;
    submitBusy: string;
    ndaNote: string;
    cooldownError: string;
    defaultError: string;
    fallbackPrefix: string;
    prefillBanner: string;
    programScopes: readonly string[];
  };
}

const EN_STRINGS: UiStrings = {
  primaryCta: 'Request Project Quote',
  secondaryCta: 'Inspect Quality Gates',
  breadcrumbsHome: 'Home',
  navLabels: {
    '/solutions/': 'Solutions',
    '/products/': 'Products',
    '/quality/': 'Factory & Quality',
    '/cases/': 'Cases',
    '/about/': 'About',
    '/blog/': 'Blog',
  },
  footerColumns: {
    'Manufacturing Routes': 'Manufacturing Routes',
    'Product Capabilities': 'Product Capabilities',
    'Factory & Proof': 'Factory & Proof',
    'Company & Legal': 'Company & Legal',
  },
  footerLinkLabels: {},
  megaMenuPrompt: 'Have 2D PDF or 3D STEP drawings ready?',
  allProductsLabel: 'All Product Lines',
  allProductsDesc: 'Explore all active component and enclosure manufacturing programs.',
  rfqSectionEyebrow: 'Direct Engineering Desk',
  rfqSectionTitle: 'Send Your Component or Assembly Project Brief',
  rfqSectionSubtitle:
    'Share your 3D CAD link, material requirements, target market, and estimated batch volume for a structured DFM and quotation review.',
  rfqCoordinatorReplyTitle: 'Structured Engineering Reply',
  rfqDirectChannelsTitle: 'Direct Channels',
  faqEyebrow: 'Frequently Asked Questions',
  faqDefaultHeading: 'Buyer FAQ: Scope, Sampling & Verification',
  dockWhatsapp: 'WhatsApp',
  form: {
    fullNameLabel: 'Full Name',
    fullNamePlaceholder: 'Your full name',
    workEmailLabel: 'Work Email',
    workEmailPlaceholder: 'name@company.com',
    marketLabel: 'Destination Market',
    marketPlaceholder: 'e.g. United States, Germany, UK, Canada',
    scopeLabel: 'Program Scope',
    companyLabel: 'Company / Brand Name',
    companyPlaceholder: 'Company or brand name (optional)',
    whatsappLabel: 'Tel / WhatsApp',
    whatsappPlaceholder: 'Tel / WhatsApp number (optional)',
    briefLabel: 'Project Brief & Technical Requirements',
    briefPlaceholder:
      'Share target part category, CAD/STEP download link or reference SKU, alloy/material, surface finish, test needs (RoHS/REACH/mill certs), and estimated batch volume.',
    privacyPrefix: 'I confirm this business inquiry is covered by the',
    privacyLinkText: 'Privacy Policy',
    privacySuffix: 'and request a direct engineering review.',
    submitIdle: 'Submit Project Brief',
    submitBusy: 'Sending Project Brief...',
    ndaNote: 'NDA available on request before sharing proprietary CAD files.',
    cooldownError: 'Please wait a few seconds before sending another submission.',
    defaultError: 'Unable to deliver your project brief right now. Please email us directly.',
    fallbackPrefix: 'Direct fallback:',
    prefillBanner:
      'Project scope pre-filled below. Add your CAD link, material grade, and batch volume.',
    programScopes: [
      'OEM Custom Parts (From Drawings / STEP)',
      'ODM Adapted Enclosure / Hardware Program',
      'Wholesale & Repeat Batch Supply',
      'Component Machining / Sub-Assembly Only',
      'Sample / DFM Engineering Review',
    ],
  },
};

const ES_STRINGS: UiStrings = {
  primaryCta: 'Solicitar Cotización',
  secondaryCta: 'Ver Control de Calidad',
  breadcrumbsHome: 'Inicio',
  navLabels: {
    '/solutions/': 'Soluciones',
    '/products/': 'Productos',
    '/quality/': 'Planta y Calidad',
    '/cases/': 'Casos',
    '/about/': 'Nosotros',
    '/blog/': 'Blog (EN)',
  },
  footerColumns: {
    'Manufacturing Routes': 'Rutas de Fabricación',
    'Product Capabilities': 'Líneas de Producto',
    'Factory & Proof': 'Planta y Evidencia',
    'Company & Legal': 'Empresa y Legal',
  },
  footerLinkLabels: {
    'Solutions Overview': 'Resumen de Soluciones',
    'OEM Manufacturing': 'Fabricación OEM',
    'ODM Development': 'Desarrollo ODM',
    'Wholesale Supply': 'Suministro Mayorista',
    'Component Supply': 'Suministro de Componentes',
    'All Product Lines': 'Todas las Líneas de Producto',
    'Factory & Production Lines': 'Planta y Líneas de Producción',
    'Quality & Test Evidence': 'Calidad y Evidencia de Pruebas',
    'Material Traceability': 'Trazabilidad de Materiales',
    'Verified Project Cases': 'Casos de Proyectos Verificados',
    'Sourcing & Engineering Blog': 'Guías Técnicas y Compras (EN)',
    'About Our Company': 'Sobre Nuestra Empresa',
    'Request Project Quote': 'Solicitar Cotización',
    'Privacy Policy': 'Política de Privacidad',
    'Terms & NDA Policy': 'Términos y Política NDA',
    'AI Entity Directory (llms.txt)': 'Directorio IA (llms.txt)',
  },
  megaMenuPrompt: '¿Tiene planos 2D PDF o archivos 3D STEP listos?',
  allProductsLabel: 'Todas las Líneas de Producto',
  allProductsDesc: 'Explore todos los programas activos de piezas y envolventes metálicos.',
  rfqSectionEyebrow: 'Mesa Directa de Ingeniería',
  rfqSectionTitle: 'Envíe su Especificación de Pieza o Subensamble',
  rfqSectionSubtitle:
    'Comparta su enlace 3D CAD, aleación requerida, mercado destino y volumen estimado de lote para recibir revisión DFM y cotización.',
  rfqCoordinatorReplyTitle: 'Respuesta Estructurada de Ingeniería',
  rfqDirectChannelsTitle: 'Canales Directos',
  faqEyebrow: 'Preguntas Frecuentes',
  faqDefaultHeading: 'Preguntas Frecuentes: Alcance, Muestras y Verificación',
  dockWhatsapp: 'WhatsApp',
  form: {
    fullNameLabel: 'Nombre Completo',
    fullNamePlaceholder: 'Su nombre completo',
    workEmailLabel: 'Correo Corporativo',
    workEmailPlaceholder: 'nombre@empresa.com',
    marketLabel: 'Mercado de Destino',
    marketPlaceholder: 'Ej. México, España, Chile, EE. UU.',
    scopeLabel: 'Alcance del Programa',
    companyLabel: 'Empresa / Marca',
    companyPlaceholder: 'Nombre de su empresa o marca (opcional)',
    whatsappLabel: 'Tel / WhatsApp',
    whatsappPlaceholder: 'Número de WhatsApp o teléfono (opcional)',
    briefLabel: 'Resumen Técnico y Requisitos del Proyecto',
    briefPlaceholder:
      'Indique categoría de pieza, enlace de descarga CAD/STEP, aleación/material, acabado superficial, certificados (RoHS/REACH/material) y volumen estimado.',
    privacyPrefix: 'Confirmo que esta consulta comercial está cubierta por la',
    privacyLinkText: 'Política de Privacidad',
    privacySuffix: 'y solicito una revisión directa de ingeniería.',
    submitIdle: 'Enviar Especificación',
    submitBusy: 'Enviando Especificación...',
    ndaNote: 'Acuerdo NDA disponible bajo solicitud antes de enviar planos confidenciales.',
    cooldownError: 'Por favor espere unos segundos antes de enviar otra consulta.',
    defaultError:
      'No se pudo enviar la solicitud en este momento. Escríbanos directamente por correo.',
    fallbackPrefix: 'Contacto directo alternativo:',
    prefillBanner:
      'Alcance prellenado desde el selector. Agregue su enlace CAD, aleación y cantidad de lote.',
    programScopes: [
      'Piezas OEM a Medida (Desde Planos / STEP)',
      'Programa ODM de Envolvente o Herraje Adaptado',
      'Suministro Mayorista y Lotes Recurrentes',
      'Solo Mecanizado de Componentes / Subensamble',
      'Muestra Inicial / Revisión DFM de Ingeniería',
    ],
  },
};

export function getUiStrings(locale: SupportedLocale = 'en'): UiStrings {
  return locale === 'es' ? ES_STRINGS : EN_STRINGS;
}

export const UI_STRINGS = EN_STRINGS;
