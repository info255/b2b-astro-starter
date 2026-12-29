import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const faqSchema = z.object({
  question: z.string(),
  answer: z.string(),
});

const solutionsSchema = z.object({
  title: z.string(),
  metaTitle: z.string().max(65),
  metaDescription: z.string().min(110).max(165),
  h1: z.string(),
  eyebrow: z.string(),
  summary: z.string(),
  order: z.number(),
  heroImage: z.string(),
  heroAlt: z.string(),
  idealBuyers: z.array(z.string()),
  deliverables: z.array(
    z.object({
      title: z.string(),
      detail: z.string(),
    })
  ),
  processSteps: z.array(
    z.object({
      step: z.string(),
      title: z.string(),
      detail: z.string(),
    })
  ),
  checkpoints: z.array(
    z.object({
      label: z.string(),
      value: z.string(),
    })
  ),
  faqs: z.array(faqSchema),
  relatedProducts: z.array(z.string()),
});

const productsSchema = z.object({
  title: z.string(),
  metaTitle: z.string().max(65),
  metaDescription: z.string().min(110).max(165),
  h1: z.string(),
  category: z.string(),
  summary: z.string(),
  order: z.number(),
  heroImage: z.string(),
  heroAlt: z.string(),
  gallery: z.array(
    z.object({
      image: z.string(),
      alt: z.string(),
      caption: z.string(),
    })
  ),
  specs: z.array(
    z.object({
      parameter: z.string(),
      options: z.string(),
      notes: z.string(),
    })
  ),
  materials: z.array(z.string()),
  surfaceFinishes: z.array(z.string()),
  qcCheckpoints: z.array(z.string()),
  moqNote: z.string(),
  leadTimeNote: z.string(),
  faqs: z.array(faqSchema),
  relatedSolutions: z.array(z.string()),
});

const qualitySchema = z.object({
  title: z.string(),
  metaTitle: z.string().max(65),
  metaDescription: z.string().min(110).max(165),
  h1: z.string(),
  summary: z.string(),
  order: z.number(),
  heroImage: z.string(),
  heroAlt: z.string(),
  evidenceBlocks: z.array(
    z.object({
      title: z.string(),
      detail: z.string(),
    })
  ),
  inspectionTable: z.array(
    z.object({
      stage: z.string(),
      check: z.string(),
      method: z.string(),
      record: z.string(),
    })
  ),
  faqs: z.array(faqSchema),
});

const solutions = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/solutions' }),
  schema: solutionsSchema,
});

const solutions_es = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/i18n/es/solutions' }),
  schema: solutionsSchema,
});

const products = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/products' }),
  schema: productsSchema,
});

const products_es = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/i18n/es/products' }),
  schema: productsSchema,
});

const quality = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/quality' }),
  schema: qualitySchema,
});

const quality_es = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/i18n/es/quality' }),
  schema: qualitySchema,
});

const cases = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/cases' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    order: z.number(),
    buyerRegion: z.string(),
    industry: z.string(),
    programType: z.string(),
    image: z.string(),
    imageAlt: z.string(),
    challenge: z.string(),
    engineeringApproach: z.string(),
    verificationGate: z.string(),
    deliveryOutcome: z.string(),
    nonProprietaryNote: z.string(),
  }),
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    metaTitle: z.string().max(65),
    metaDescription: z.string().min(110).max(165),
    pubDate: z.string(),
    updatedDate: z.string(),
    authorName: z.string(),
    authorRole: z.string(),
    category: z.string(),
    summary: z.string(),
    heroImage: z.string(),
    heroAlt: z.string(),
    keyTakeaways: z.array(z.string()),
    relatedProductHref: z.string(),
    relatedProductLabel: z.string(),
    faqs: z.array(faqSchema),
  }),
});

export const collections = {
  solutions,
  solutions_es,
  products,
  products_es,
  quality,
  quality_es,
  cases,
  blog,
};
