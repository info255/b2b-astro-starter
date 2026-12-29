# b2b-astro-starter

Production-ready, configuration-driven B2B foreign trade OEM/ODM website starter template built on **Astro 7**, **Tailwind CSS 4**, **React 19**, and **Cloudflare Pages Functions**, refactored from the MIT-licensed [AstroFlow](https://github.com/sudeep2003/AstroFlow) template.

## Key Features

- **Zero-Database Content Architecture (with Optional Headless WordPress Mode)**: Entity config in `src/data/site.ts`, homepage narrative in `src/data/home.ts`, and commercial pages driven by Astro 7 Content Collections (`src/content.config.ts`)—plus built-in WP REST API adapter (`src/lib/wordpress.ts`) and WordPress bridge plugin (`wordpress-bridge/`) to optionally pull posts/products from WordPress at build time.
- **Full B2B Conversion Funnel**: Embedded 7-field RFQ form across all commercial pages with 90-day `localStorage` first-touch attribution (`first_touch_landing`, `first_touch_referrer`, UTM params), 6-second submit cooldown, honeypot filtering, GA4 `generate_lead` firing on 2xx success, and `/thank-you/` redirect.
- **Cloudflare Pages Function (`/api/rfq`)**: Serverless handler in `functions/api/rfq.ts` supporting Resend email, Feishu bot webhooks, and generic CRM webhooks.
- **Bilingual Subdirectory Routing (`/en` at `/` + `/es/`) & DeepSeek Incremental i18n**: Reciprocal `hreflang` tags (`en`, `es`, `x-default`) across all 19 commercial & conversion routes, localized Mega-Menu/RFQ/Schema, English-only `/blog/` protection, and SHA-256 cached `scripts/translate_deepseek.py` synced to `i18n-glossary.json`.
- **SEO & GEO Ready**: Strict single-H1 heading hierarchy, absolute HTTPS canonicals, `@astrojs/sitemap`, page-typed JSON-LD (`Organization` + `sameAs`, `BreadcrumbList`, `Service`, `FAQPage`, `ContactPage`, `Article`), AI-crawler-friendly `/robots.txt` (when `ALLOW_INDEXING=true`), and dynamic `/llms.txt`.
- **Automated SEO Compliance Gate**: Built-in `npm run audit:seo` powered by `scripts/seo_compliance_gate.py`.

## Commands

```powershell
# Start local dev server
npm run dev

# Build staging output (default ALLOW_INDEXING=false / noindex safe lock)
npm run build

# Deploy directly to Cloudflare Pages via Wrangler CLI
npm run deploy:cf

# Run production build (ALLOW_INDEXING=true) + SEO compliance gate
npm run verify:prod

# Run Astro type & template check
npm run check

# Clone this starter into an isolated new B2B project
python scripts/new_site.py --slug site-brand --brand "BRAND" --legal "Brand Industrial Co., Ltd." --domain "https://example.com"

# Preview pending DeepSeek incremental translations (commercial pages)
npm run i18n:dry-run
```

## New Site Setup

See [NEW_SITE_GUIDE.md](./NEW_SITE_GUIDE.md) for the complete step-by-step checklist to clone this template for any B2B manufacturing or export vertical.

## License

MIT License (preserving original AstroFlow MIT attribution in `LICENSE`).
