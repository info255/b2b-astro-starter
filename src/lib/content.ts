import { getCollection, type CollectionEntry } from 'astro:content';
import { localizePath, type SupportedLocale } from '@data/i18n';
import {
  fetchWpBlogPosts,
  fetchWpProducts,
  type UnifiedBlogPost,
  type UnifiedProduct,
} from '@lib/wordpress';

let blogPromise: Promise<UnifiedBlogPost[]> | null = null;
let productsEnPromise: Promise<UnifiedProduct[]> | null = null;
let productsEsPromise: Promise<UnifiedProduct[]> | null = null;

async function loadLocalBlogPosts(): Promise<UnifiedBlogPost[]> {
  const entries = await getCollection('blog');
  return entries
    .map((entry) => ({
      id: entry.id,
      source: 'local' as const,
      title: entry.data.title,
      metaTitle: entry.data.metaTitle,
      metaDescription: entry.data.metaDescription,
      pubDate: entry.data.pubDate,
      updatedDate: entry.data.updatedDate,
      authorName: entry.data.authorName,
      authorRole: entry.data.authorRole,
      category: entry.data.category,
      summary: entry.data.summary,
      heroMedia: {
        kind: 'local' as const,
        key: entry.data.heroImage,
        alt: entry.data.heroAlt,
      },
      keyTakeaways: entry.data.keyTakeaways,
      relatedProductHref: entry.data.relatedProductHref,
      relatedProductLabel: entry.data.relatedProductLabel,
      faqs: entry.data.faqs,
      localEntry: entry,
    }))
    .sort((a, b) => b.pubDate.localeCompare(a.pubDate));
}

function mapLocalProducts(
  entries: CollectionEntry<'products'>[] | CollectionEntry<'products_es'>[]
): UnifiedProduct[] {
  return entries
    .map((entry) => ({
      id: entry.id,
      source: 'local' as const,
      title: entry.data.title,
      metaTitle: entry.data.metaTitle,
      metaDescription: entry.data.metaDescription,
      h1: entry.data.h1,
      category: entry.data.category,
      summary: entry.data.summary,
      order: entry.data.order,
      heroMedia: {
        kind: 'local' as const,
        key: entry.data.heroImage,
        alt: entry.data.heroAlt,
      },
      gallery: entry.data.gallery.map((g) => ({
        media: {
          kind: 'local' as const,
          key: g.image,
          alt: g.alt,
        },
        caption: g.caption,
      })),
      specs: entry.data.specs,
      materials: entry.data.materials,
      surfaceFinishes: entry.data.surfaceFinishes,
      qcCheckpoints: entry.data.qcCheckpoints,
      moqNote: entry.data.moqNote,
      leadTimeNote: entry.data.leadTimeNote,
      faqs: entry.data.faqs,
      relatedSolutions: entry.data.relatedSolutions,
      localEntry: entry as unknown as CollectionEntry<'products'>,
    }))
    .sort((a, b) => a.order - b.order);
}

export function getAllBlogPosts(): Promise<UnifiedBlogPost[]> {
  if (!blogPromise) {
    blogPromise = (async () => {
      const wpPosts = await fetchWpBlogPosts();
      if (wpPosts && wpPosts.length > 0) {
        return wpPosts.sort((a, b) => b.pubDate.localeCompare(a.pubDate));
      }
      return loadLocalBlogPosts();
    })();
  }
  return blogPromise;
}

export function getAllProducts(locale: SupportedLocale = 'en'): Promise<UnifiedProduct[]> {
  if (locale === 'es') {
    if (!productsEsPromise) {
      productsEsPromise = (async () => {
        const enProducts = await getAllProducts('en');
        const hasWpProducts = enProducts.some((p) => p.source === 'wordpress');
        const esEntries = await getCollection('products_es');
        if (hasWpProducts) {
          const enIds = new Set(enProducts.map((p) => p.id));
          const matched = esEntries.filter((e) => enIds.has(e.id));
          return mapLocalProducts(matched);
        }
        if (esEntries.length > 0) {
          return mapLocalProducts(esEntries);
        }
        return enProducts;
      })();
    }
    return productsEsPromise;
  }

  if (!productsEnPromise) {
    productsEnPromise = (async () => {
      const wpProducts = await fetchWpProducts();
      if (wpProducts && wpProducts.length > 0) {
        return wpProducts.sort((a, b) => a.order - b.order);
      }
      const enEntries = await getCollection('products');
      return mapLocalProducts(enEntries);
    })();
  }
  return productsEnPromise;
}

export async function getAllSolutions(locale: SupportedLocale = 'en') {
  const entries =
    locale === 'es' ? await getCollection('solutions_es') : await getCollection('solutions');
  return [...entries].sort((a, b) => a.data.order - b.data.order);
}

export async function getAllQualityDocs(locale: SupportedLocale = 'en') {
  const entries =
    locale === 'es' ? await getCollection('quality_es') : await getCollection('quality');
  return [...entries].sort((a, b) => a.data.order - b.data.order);
}

/**
 * Prevents broken internal links when WP_SYNC_PRODUCTS=true replaces local product slugs,
 * and ensures /es/ pages link to /es/products/.../.
 */
export function resolveProductHref(
  preferredHref: string,
  activeProducts: readonly UnifiedProduct[],
  locale: SupportedLocale = 'en'
): string {
  const match = /^\/(?:es\/)?products\/([^/]+)\/?$/.exec(preferredHref.trim());
  if (!match) {
    return localizePath(preferredHref, locale);
  }
  const slug = match[1];
  const baseTarget = activeProducts.some((p) => p.id === slug)
    ? `/products/${slug}/`
    : '/products/';
  return localizePath(baseTarget, locale);
}
