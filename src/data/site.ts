import type { ImageKey } from '@lib/images';

export interface NavChildItem {
  name: string;
  href: string;
  description?: string;
}

export interface NavItem {
  name: string;
  href: string;
  children?: readonly NavChildItem[];
}

export interface FooterLink {
  name: string;
  href: string;
}

export interface FooterColumn {
  title: string;
  links: readonly FooterLink[];
}

export interface SpecialistProfile {
  name: string;
  role: string;
  focus: string;
  email: string;
  image: ImageKey;
  imageAlt: string;
}

/**
 * Single Source of Truth for the B2B Export Factory Template.
 * When cloning this starter for a new domain/industry, start by updating SITE,
 * NAVIGATION, and FOOTER_COLUMNS here.
 */
export const SITE = {
  brandName: 'APEXFORGE',
  legalName: 'Apex Precision Components Co., Ltd.',
  tagline: 'OEM & ODM Metal Components and Sub-Assembly Manufacturing Partner',
  defaultTitle: 'OEM Metal Parts & Enclosure Manufacturing Partner',
  defaultDescription:
    'In-house CNC machining and sheet metal fabrication with coordinated die-casting, surface finishing, and export assembly for industrial OEM buyers.',
  url: 'https://example-oem-factory.com',
  logoSubtitle: 'Precision OEM & Component Plant',
  inHouseScope:
    'In-house multi-axis CNC machining, precision sheet metal fabrication, dimensional CMM inspection, and custom fixture tooling.',
  partnerScope:
    'High-pressure die casting, specialized anodizing/plating, and multi-component mechanical sub-assembly coordinated with audited local partner workshops under unified QC.',
  address: {
    street: 'No. 88 Haibin Industrial Avenue, Beilun District',
    city: 'Ningbo',
    region: 'Zhejiang',
    postalCode: '315800',
    country: 'CN',
    countryName: 'China',
    fullFormatted:
      'No. 88 Haibin Industrial Avenue, Beilun District, Ningbo, Zhejiang 315800, China',
  },
  contact: {
    coordinatorName: 'Daniel Chen',
    coordinatorRole: 'Senior OEM & Engineering Project Coordinator',
    email: 'rfq@example-oem-factory.com',
    phone: '+86-574-8000-0188',
    whatsappNumber: '8613800000188',
    whatsappDisplay: '+86 138 0000 0188',
    whatsappPrefill:
      'Hello Apex Precision team, I would like to request a quote for an OEM manufacturing brief.',
    responseTime: 'Engineering & quote review within 1 business day (UTC+8)',
    workingHours: 'Mon-Sat 08:30-18:00 (UTC+8)',
  },
  factoryVideo: {
    enabled: false,
    youtubeEmbedUrl: '',
    posterImage: 'cncLine' as ImageKey,
    posterAlt: 'Ningbo multi-axis CNC machining bay during precision housing production',
    title: 'Ningbo Plant Walkthrough & Inline Metrology',
    caption:
      'Replace with your real 90-second workshop tour video URL in src/data/site.ts when ready.',
  },
  specialists: [
    {
      name: 'Daniel Chen',
      role: 'Senior OEM & DFM Project Coordinator',
      focus: 'CAD/STEP tolerance review, NRE fixture scoping, and multi-process OEM quotations.',
      email: 'rfq@example-oem-factory.com',
      image: 'teamMeeting',
      imageAlt: 'Engineering project coordinator reviewing OEM CAD package with manufacturing staff',
    },
    {
      name: 'Rachel Zhou',
      role: 'Quality Assurance & Compliance Lead',
      focus: 'Incoming mill certificates, ballooned FAI metrology reports, and RoHS/REACH test coordination.',
      email: 'rfq@example-oem-factory.com',
      image: 'qualityAudit',
      imageAlt: 'Quality lead auditing dimensional inspection records and alloy lot tags',
    },
    {
      name: 'Kevin Wu',
      role: 'Export Kitting & Logistics Coordinator',
      focus: 'VCI packaging design, ISPM-15 export palletization, and FOB Ningbo / CIF dispatch.',
      email: 'rfq@example-oem-factory.com',
      image: 'engineeringReview',
      imageAlt: 'Export operations coordinator reviewing shipment packing schedules and BOM checklists',
    },
  ] satisfies SpecialistProfile[],
  social: {
    linkedin: 'https://www.linkedin.com/company/example-apexforge-oem',
    youtube: 'https://www.youtube.com/@example-apexforge',
    facebook: '',
    instagram: '',
  },
  analytics: {
    /** Leave empty until your GA4 property is ready (e.g. 'G-XXXXXXXXXX') */
    ga4MeasurementId: '',
  },
  rfq: {
    endpoint: '/api/rfq',
    cooldownSeconds: 6,
    privacyPath: '/privacy/',
    thankYouPath: '/thank-you/',
    programScopes: [
      'OEM Custom Parts (From Drawings / STEP)',
      'ODM Adapted Enclosure / Hardware Program',
      'Wholesale & Repeat Batch Supply',
      'Component Machining / Sub-Assembly Only',
      'Sample / DFM Engineering Review',
    ] as const,
  },
} as const;

export function getSameAsLinks(): string[] {
  return (Object.values(SITE.social) as string[]).filter((url) =>
    Boolean(url && url.trim())
  );
}

export function getWhatsAppUrl(customMessage?: string): string {
  const msg = encodeURIComponent(customMessage || SITE.contact.whatsappPrefill);
  return `https://wa.me/${SITE.contact.whatsappNumber}?text=${msg}`;
}

export const NAVIGATION: readonly NavItem[] = [
  {
    name: 'Solutions',
    href: '/solutions/',
    children: [
      {
        name: 'Solutions Overview',
        href: '/solutions/',
        description: 'Compare OEM, ODM, wholesale, and standalone component routes.',
      },
      {
        name: 'OEM Manufacturing',
        href: '/solutions/oem-manufacturing/',
        description: 'Build-to-print machining and fabrication from your 3D CAD & tolerances.',
      },
      {
        name: 'ODM Development',
        href: '/solutions/odm-development/',
        description: 'Adapt proven structural enclosures and mounting platforms to your spec.',
      },
      {
        name: 'Wholesale Supply',
        href: '/solutions/wholesale-supply/',
        description: 'Scheduled repeat batch replenishment with lot-level inspection logs.',
      },
      {
        name: 'Component Supply',
        href: '/solutions/component-supply/',
        description: 'Standalone precision housings, brackets, and heat-sink sub-parts.',
      },
    ],
  },
  {
    name: 'Products',
    href: '/products/',
    children: [
      {
        name: 'All Product Lines',
        href: '/products/',
        description: 'Explore machined, stamped, cast, and assembled component categories.',
      },
      {
        name: 'CNC Machined Parts',
        href: '/products/cnc-machined-parts/',
        description: '3-, 4-, and 5-axis milled and turned aluminum, steel, and brass parts.',
      },
      {
        name: 'Sheet Metal Enclosures',
        href: '/products/sheet-metal-enclosures/',
        description: 'Laser-cut, CNC-bent, and welded industrial cabinets and housings.',
      },
      {
        name: 'Die-Cast Housings',
        href: '/products/die-cast-housings/',
        description: 'High-volume aluminum die-cast bodies finished with CNC secondary ops.',
      },
      {
        name: 'Custom Assemblies',
        href: '/products/custom-assemblies/',
        description: 'Kitted mechanical sub-assemblies with fasteners, gaskets, and labeling.',
      },
    ],
  },
  {
    name: 'Factory & Quality',
    href: '/quality/',
    children: [
      {
        name: 'Quality & Test Evidence',
        href: '/quality/',
        description: 'Inline dimensional gates, lab equipment, and order-specific inspection packs.',
      },
      {
        name: 'Factory & Production Lines',
        href: '/factory/',
        description: 'Workstations, machine list, and transparent in-house vs partner boundaries.',
      },
      {
        name: 'Material Traceability',
        href: '/quality/material-traceability/',
        description: 'Mill certs, heat-lot tracking, and incoming alloy verification workflows.',
      },
      {
        name: 'Compliance Documentation',
        href: '/quality/compliance-documentation/',
        description: 'RoHS/REACH material declarations and third-party lab coordination.',
      },
    ],
  },
  { name: 'Cases', href: '/cases/' },
  { name: 'About', href: '/about/' },
  { name: 'Blog', href: '/blog/' },
] as const;

export const FOOTER_COLUMNS: readonly FooterColumn[] = [
  {
    title: 'Manufacturing Routes',
    links: [
      { name: 'Solutions Overview', href: '/solutions/' },
      { name: 'OEM Manufacturing', href: '/solutions/oem-manufacturing/' },
      { name: 'ODM Development', href: '/solutions/odm-development/' },
      { name: 'Wholesale Supply', href: '/solutions/wholesale-supply/' },
      { name: 'Component Supply', href: '/solutions/component-supply/' },
    ],
  },
  {
    title: 'Product Capabilities',
    links: [
      { name: 'All Product Lines', href: '/products/' },
      { name: 'CNC Machined Parts', href: '/products/cnc-machined-parts/' },
      { name: 'Sheet Metal Enclosures', href: '/products/sheet-metal-enclosures/' },
      { name: 'Die-Cast Housings', href: '/products/die-cast-housings/' },
      { name: 'Custom Assemblies', href: '/products/custom-assemblies/' },
    ],
  },
  {
    title: 'Factory & Proof',
    links: [
      { name: 'Factory & Production Lines', href: '/factory/' },
      { name: 'Quality & Test Evidence', href: '/quality/' },
      { name: 'Material Traceability', href: '/quality/material-traceability/' },
      { name: 'Verified Project Cases', href: '/cases/' },
      { name: 'Sourcing & Engineering Blog', href: '/blog/' },
    ],
  },
  {
    title: 'Company & Legal',
    links: [
      { name: 'About Our Company', href: '/about/' },
      { name: 'Request Project Quote', href: '/contact/' },
      { name: 'Privacy Policy', href: '/privacy/' },
      { name: 'Terms & NDA Policy', href: '/terms/' },
      { name: 'AI Entity Directory (llms.txt)', href: '/llms.txt' },
    ],
  },
] as const;
