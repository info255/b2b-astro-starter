import type { CollectionEntry } from 'astro:content';
import { SITE } from '@data/site';

export interface MediaSourceLocal {
  kind: 'local';
  key: string;
  alt: string;
}

export interface MediaSourceRemote {
  kind: 'remote';
  src: string;
  width: number;
  height: number;
  alt: string;
}

export type MediaSource = MediaSourceLocal | MediaSourceRemote;

export interface FaqEntry {
  question: string;
  answer: string;
}

export interface ProductSpecRow {
  parameter: string;
  options: string;
  notes: string;
}

export interface ProductGalleryItem {
  media: MediaSource;
  caption: string;
}

export interface UnifiedBlogPost {
  id: string;
  source: 'local' | 'wordpress';
  title: string;
  metaTitle: string;
  metaDescription: string;
  pubDate: string;
  updatedDate: string;
  authorName: string;
  authorRole: string;
  category: string;
  summary: string;
  heroMedia: MediaSource;
  keyTakeaways: string[];
  relatedProductHref: string;
  relatedProductLabel: string;
  faqs: FaqEntry[];
  localEntry?: CollectionEntry<'blog'>;
  htmlBody?: string;
}

export interface UnifiedProduct {
  id: string;
  source: 'local' | 'wordpress';
  title: string;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  category: string;
  summary: string;
  order: number;
  heroMedia: MediaSource;
  gallery: ProductGalleryItem[];
  specs: ProductSpecRow[];
  materials: string[];
  surfaceFinishes: string[];
  qcCheckpoints: string[];
  moqNote: string;
  leadTimeNote: string;
  faqs: FaqEntry[];
  relatedSolutions: string[];
  localEntry?: CollectionEntry<'products'>;
  htmlBody?: string;
}

export interface WpConfig {
  apiUrl: string;
  syncBlog: boolean;
  syncProducts: boolean;
  productsEndpoint: string;
  authToken: string;
}

function readEnv(key: string): string {
  const procVal = typeof process !== 'undefined' && process.env ? process.env[key] : undefined;
  const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  const viteVal = metaEnv ? metaEnv[key] : undefined;
  return (procVal ?? viteVal ?? '').trim();
}

export function getWpConfig(): WpConfig {
  const rawUrl = readEnv('WP_API_URL').replace(/\/+$/, '');
  const syncBlogRaw = readEnv('WP_SYNC_BLOG');
  const syncProductsRaw = readEnv('WP_SYNC_PRODUCTS');
  return {
    apiUrl: rawUrl,
    syncBlog: syncBlogRaw === '' ? true : syncBlogRaw.toLowerCase() === 'true',
    syncProducts: syncProductsRaw.toLowerCase() === 'true',
    productsEndpoint: readEnv('WP_PRODUCTS_ENDPOINT') || 'products',
    authToken: readEnv('WP_AUTH_TOKEN'),
  };
}

export function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#039;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>');
}

export function stripHtml(html: string): string {
  return decodeHtmlEntities(html.replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

export function clampMetaTitle(title: string, maxLen = 65): string {
  const clean = stripHtml(title);
  if (clean.length <= maxLen) return clean;
  const brandSuffix = ` | ${SITE.brandName}`;
  if (clean.endsWith(brandSuffix) && clean.length - brandSuffix.length <= maxLen) {
    return clean.slice(0, maxLen).trim();
  }
  const cut = clean.slice(0, maxLen - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > 25 ? cut.slice(0, lastSpace) : cut).trim();
}

export function normalizeMetaDescription(
  raw: string,
  fallbackTitle: string,
  minLen = 110,
  maxLen = 165
): string {
  let clean = stripHtml(raw);
  if (!clean) {
    clean = `${stripHtml(fallbackTitle)} — OEM engineering guide and technical sourcing reference from ${SITE.legalName}.`;
  }
  if (clean.length < minLen) {
    const padding = ` Technical sourcing guidance and OEM production insight from ${SITE.legalName}.`;
    clean = `${clean}${padding}`.trim();
  }
  if (clean.length > maxLen) {
    const slice = clean.slice(0, maxLen - 3);
    const lastSpace = slice.lastIndexOf(' ');
    clean = `${(lastSpace > minLen ? slice.slice(0, lastSpace) : slice).trim()}...`;
  }
  return clean;
}

/**
 * Sanitizes WordPress post/product body HTML for strict B2B SEO gate compliance:
 * - Strips inline <script>, <style>, and WP block comment markers
 * - Demotes any body <h1> to <h2> to guarantee a single H1 per page
 * - Guarantees every <img> has a non-empty alt attribute and decoding="async"
 */
export function sanitizeWpHtml(rawHtml: string, fallbackAlt = 'Manufacturing reference image'): string {
  if (!rawHtml) return '';
  let html = rawHtml
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');

  // Demote any stray <h1> inside WP body content to <h2>
  html = html
    .replace(/<h1(\b[^>]*)>/gi, '<h2$1>')
    .replace(/<\/h1>/gi, '</h2>');

  // Ensure every <img> tag has a non-empty alt attribute
  html = html.replace(/<img\b([^>]*)>/gi, (full, attrs: string) => {
    const hasAlt = /\balt\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(attrs);
    if (hasAlt) {
      const existingAlt = (hasAlt[1] ?? hasAlt[2] ?? '').trim();
      if (existingAlt.length > 0) {
        return full;
      }
      const replaced = attrs.replace(/\balt\s*=\s*(?:"[^"]*"|'[^']*')/i, `alt="${fallbackAlt}"`);
      return `<img${replaced}>`;
    }
    return `<img alt="${fallbackAlt}"${attrs}>`;
  });

  return html.trim();
}

function parseLineList(val: unknown): string[] {
  if (Array.isArray(val)) {
    return val
      .map((item) => (typeof item === 'string' ? item.trim() : ''))
      .filter(Boolean);
  }
  if (typeof val === 'string') {
    return val
      .split(/\r?\n/)
      .map((line) => line.replace(/^[-*•]\s*/, '').trim())
      .filter(Boolean);
  }
  return [];
}

function parseSpecsList(val: unknown): ProductSpecRow[] {
  if (Array.isArray(val)) {
    return val
      .map((row) => {
        if (row && typeof row === 'object') {
          const r = row as Record<string, unknown>;
          return {
            parameter: String(r.parameter ?? '').trim(),
            options: String(r.options ?? '').trim(),
            notes: String(r.notes ?? '').trim(),
          };
        }
        return null;
      })
      .filter((r): r is ProductSpecRow => Boolean(r && r.parameter));
  }
  if (typeof val === 'string') {
    return val
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const parts = line.split('|').map((p) => p.trim());
        return {
          parameter: parts[0] || '',
          options: parts[1] || 'Quoted per drawing',
          notes: parts[2] || 'Verified at FAI inspection',
        };
      })
      .filter((r) => r.parameter.length > 0);
  }
  return [];
}

function parseFaqs(val: unknown): FaqEntry[] {
  if (Array.isArray(val)) {
    return val
      .map((item) => {
        if (item && typeof item === 'object') {
          const obj = item as Record<string, unknown>;
          return {
            question: String(obj.question ?? '').trim(),
            answer: String(obj.answer ?? '').trim(),
          };
        }
        return null;
      })
      .filter((f): f is FaqEntry => Boolean(f && f.question && f.answer));
  }
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        return parseFaqs(JSON.parse(trimmed));
      } catch {
        return [];
      }
    }
    // Format: "Question? | Answer text" per line
    return trimmed
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [q, ...rest] = line.split('|');
        return {
          question: (q || '').trim(),
          answer: rest.join('|').trim(),
        };
      })
      .filter((f) => f.question && f.answer);
  }
  return [];
}

interface WpMediaEmbedded {
  source_url?: string;
  alt_text?: string;
  media_details?: {
    width?: number;
    height?: number;
  };
}

interface WpAuthorEmbedded {
  name?: string;
  description?: string;
}

interface WpTermEmbedded {
  name?: string;
  slug?: string;
}

interface WpPostRaw {
  id: number;
  slug: string;
  date: string;
  modified: string;
  title?: { rendered?: string };
  excerpt?: { rendered?: string };
  content?: { rendered?: string };
  acf?: Record<string, unknown>;
  yoast_head_json?: {
    title?: string;
    description?: string;
  };
  _embedded?: {
    'wp:featuredmedia'?: WpMediaEmbedded[];
    author?: WpAuthorEmbedded[];
    'wp:term'?: WpTermEmbedded[][];
  };
}

function extractMedia(raw: WpPostRaw, fallbackKey: string, fallbackAlt: string): MediaSource {
  const media = raw._embedded?.['wp:featuredmedia']?.[0];
  if (media?.source_url) {
    return {
      kind: 'remote',
      src: media.source_url,
      width: media.media_details?.width || 1200,
      height: media.media_details?.height || 675,
      alt: stripHtml(media.alt_text || '') || fallbackAlt,
    };
  }
  return {
    kind: 'local',
    key: fallbackKey,
    alt: fallbackAlt,
  };
}

async function fetchWpCollection<T>(endpoint: string): Promise<T[] | null> {
  const cfg = getWpConfig();
  if (!cfg.apiUrl) return null;

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (cfg.authToken) {
    headers.Authorization = cfg.authToken;
  }

  const results: T[] = [];
  const maxPages = 20;

  try {
    for (let page = 1; page <= maxPages; page++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 15000);
      const url = `${cfg.apiUrl}/${endpoint.replace(/^\/+/, '')}?_embed=1&status=publish&per_page=100&page=${page}`;

      const response = await fetch(url, { headers, signal: controller.signal });
      clearTimeout(timer);

      if (!response.ok) {
        console.warn(`[wordpress] ${endpoint} returned HTTP ${response.status}; falling back if needed.`);
        return page === 1 ? null : results;
      }

      const items = (await response.json()) as T[];
      if (!Array.isArray(items)) return page === 1 ? null : results;
      results.push(...items);

      const totalPages = Number(response.headers.get('X-WP-TotalPages') || '1');
      if (page >= totalPages || items.length === 0) break;
    }
    return results;
  } catch (err) {
    console.warn(
      `[wordpress] Failed to fetch ${endpoint}:`,
      err instanceof Error ? err.message : String(err)
    );
    return null;
  }
}

export async function fetchWpBlogPosts(): Promise<UnifiedBlogPost[] | null> {
  const cfg = getWpConfig();
  if (!cfg.apiUrl || !cfg.syncBlog) return null;

  const rawPosts = await fetchWpCollection<WpPostRaw>('posts');
  if (!rawPosts || rawPosts.length === 0) return null;

  return rawPosts.map((post) => {
    const title = stripHtml(post.title?.rendered || '') || `Engineering Brief ${post.id}`;
    const acf = post.acf || {};
    const rawExcerpt = stripHtml(post.excerpt?.rendered || '');
    const summary =
      stripHtml(String(acf.summary || '')) ||
      rawExcerpt ||
      `${title} — technical sourcing reference published by ${SITE.legalName}.`;

    const rawMetaTitle =
      String(acf.meta_title || '') ||
      post.yoast_head_json?.title ||
      `${title} | ${SITE.brandName}`;
    const rawMetaDesc =
      String(acf.meta_description || '') ||
      post.yoast_head_json?.description ||
      summary;

    const category =
      stripHtml(String(acf.category || '')) ||
      stripHtml(post._embedded?.['wp:term']?.[0]?.[0]?.name || '') ||
      'Engineering Guides';

    const author = post._embedded?.author?.[0];
    const authorName = stripHtml(author?.name || '') || SITE.contact.coordinatorName;
    const authorRole = stripHtml(String(acf.author_role || '')) || SITE.contact.coordinatorRole;

    const keyTakeaways = parseLineList(acf.key_takeaways);
    const faqs = parseFaqs(acf.faqs_json ?? acf.faqs);

    return {
      id: post.slug,
      source: 'wordpress',
      title,
      metaTitle: clampMetaTitle(rawMetaTitle),
      metaDescription: normalizeMetaDescription(rawMetaDesc, title),
      pubDate: (post.date || '').slice(0, 10) || '2026-01-01',
      updatedDate: (post.modified || post.date || '').slice(0, 10) || '2026-01-01',
      authorName,
      authorRole,
      category,
      summary,
      heroMedia: extractMedia(post, 'engineeringReview', `${title} engineering reference`),
      keyTakeaways:
        keyTakeaways.length > 0
          ? keyTakeaways
          : [summary],
      relatedProductHref: String(acf.related_product_href || '/products/').trim() || '/products/',
      relatedProductLabel:
        stripHtml(String(acf.related_product_label || '')) || 'Explore OEM Product Capabilities',
      faqs,
      htmlBody: sanitizeWpHtml(post.content?.rendered || '', `${title} illustration`),
    };
  });
}

export async function fetchWpProducts(): Promise<UnifiedProduct[] | null> {
  const cfg = getWpConfig();
  if (!cfg.apiUrl || !cfg.syncProducts) return null;

  const rawProducts = await fetchWpCollection<WpPostRaw>(cfg.productsEndpoint);
  if (!rawProducts || rawProducts.length === 0) return null;

  return rawProducts.map((item, idx) => {
    const title = stripHtml(item.title?.rendered || '') || `OEM Component ${item.id}`;
    const acf = item.acf || {};
    const h1 = stripHtml(String(acf.h1 || '')) || title;
    const category =
      stripHtml(String(acf.category || '')) ||
      stripHtml(item._embedded?.['wp:term']?.[0]?.[0]?.name || '') ||
      'OEM Manufacturing';
    const summary =
      stripHtml(String(acf.summary || '')) ||
      stripHtml(item.excerpt?.rendered || '') ||
      `Custom ${title.toLowerCase()} manufactured to customer drawings and inspection standards.`;

    const rawMetaTitle =
      String(acf.meta_title || '') ||
      item.yoast_head_json?.title ||
      `${title} OEM Manufacturing | ${SITE.brandName}`;
    const rawMetaDesc =
      String(acf.meta_description || '') ||
      item.yoast_head_json?.description ||
      summary;

    const materials = parseLineList(acf.materials);
    const surfaceFinishes = parseLineList(acf.surface_finishes);
    const qcCheckpoints = parseLineList(acf.qc_checkpoints);
    const specs = parseSpecsList(acf.specs);
    const faqs = parseFaqs(acf.faqs_json ?? acf.faqs);
    const relatedSolutions = parseLineList(acf.related_solutions);

    return {
      id: item.slug,
      source: 'wordpress',
      title,
      metaTitle: clampMetaTitle(rawMetaTitle),
      metaDescription: normalizeMetaDescription(rawMetaDesc, h1),
      h1,
      category,
      summary,
      order: Number(acf.order ?? idx + 1) || idx + 1,
      heroMedia: extractMedia(item, 'cncLine', `${title} manufacturing reference`),
      gallery: [],
      specs:
        specs.length > 0
          ? specs
          : [
              {
                parameter: 'Manufacturing Basis',
                options: 'Built to customer 2D PDF & 3D STEP/CAD',
                notes: 'DFM feedback provided prior to tooling kickoff',
              },
            ],
      materials:
        materials.length > 0
          ? materials
          : ['Quoted per drawing material specification and mill certificate'],
      surfaceFinishes:
        surfaceFinishes.length > 0
          ? surfaceFinishes
          : ['Custom surface finishing coordinated per drawing spec'],
      qcCheckpoints:
        qcCheckpoints.length > 0
          ? qcCheckpoints
          : [
              'Incoming material heat-lot check',
              'First-Article Inspection (FAI) dimensional verification',
              'Pre-shipment AQL audit & protective export packing',
            ],
      moqNote:
        stripHtml(String(acf.moq_note || '')) ||
        'Quoted per drawing complexity, material yield, and batch schedule.',
      leadTimeNote:
        stripHtml(String(acf.lead_time_note || '')) ||
        'Confirmed upon drawing review and material availability check.',
      faqs,
      relatedSolutions:
        relatedSolutions.length > 0 ? relatedSolutions : ['oem-manufacturing'],
      htmlBody: sanitizeWpHtml(item.content?.rendered || '', `${title} production detail`),
    };
  });
}
