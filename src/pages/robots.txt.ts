import type { APIRoute } from 'astro';
import { SITE } from '@data/site';
import { isIndexingAllowed } from '@lib/indexing';

export const prerender = true;

export const GET: APIRoute = () => {
  if (!isIndexingAllowed()) {
    const stagingBody = `# Staging / Default No-Index Lock
# Set ALLOW_INDEXING=true in Cloudflare Pages environment variables and rebuild to open indexing.
User-agent: *
Disallow: /
`;
    return new Response(stagingBody, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
      },
    });
  }

  const baseUrl = SITE.url.replace(/\/+$/, '');
  const body = `User-agent: *
Allow: /
Disallow: /thank-you/
Disallow: /api/

# AI Search & Citation Crawlers
User-agent: GPTBot
Allow: /
User-agent: OAI-SearchBot
Allow: /
User-agent: ChatGPT-User
Allow: /
User-agent: ClaudeBot
Allow: /
User-agent: PerplexityBot
Allow: /
User-agent: Google-Extended
Allow: /

# LLMs Directory: ${baseUrl}/llms.txt
Sitemap: ${baseUrl}/sitemap-index.xml
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
