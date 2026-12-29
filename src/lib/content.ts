import { getCollection } from 'astro:content';
import {
  fetchWpBlogPosts,
  fetchWpProducts,
  type UnifiedBlogPost,
  type UnifiedProduct,
} from '@lib/wordpress';

let blogPromise: Promise<UnifiedBlogPost[]> | null = null;
let productsPromise: Promise<UnifiedProduct[]> | null = null;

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

async function loadLocalProducts(): Promise<UnifiedProduct[]> {
  const entries = await getCollection('products');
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
      localEntry: entry,
    }))
    .sort((a, b) => a.order - b.order);
}

/**
 * Returns blog posts from WordPress REST API when WP_API_URL + WP_SYNC_BLOG=true
 * are configured and reachable; otherwise falls back cleanly to local Markdown.
 */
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

/**
 * Returns product lines from WordPress REST API when WP_API_URL + WP_SYNC_PRODUCTS=true
 * are configured and reachable; otherwise falls back cleanly to local Markdown.
 */
export function getAllProducts(): Promise<UnifiedProduct[]> {
  if (!productsPromise) {
    productsPromise = (async () => {
      const wpProducts = await fetchWpProducts();
      if (wpProducts && wpProducts.length > 0) {
        return wpProducts.sort((a, b) => a.order - b.order);
      }
      return loadLocalProducts();
    })();
  }
  return productsPromise;
}

/**
 * Prevents broken internal links when WP_SYNC_PRODUCTS=true replaces local product slugs.
 */
export function resolveProductHref(
  preferredHref: string,
  activeProducts: readonly UnifiedProduct[]
): string {
  const match = /^\/products\/([^/]+)\/?$/.exec(preferredHref.trim());
  if (!match) return preferredHref;
  const slug = match[1];
  return activeProducts.some((p) => p.id === slug) ? `/products/${slug}/` : '/products/';
}
