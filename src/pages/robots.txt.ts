import type { APIRoute } from 'astro';
import { SITE } from '@data/site';

export const prerender = true;

export const GET: APIRoute = () => {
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
