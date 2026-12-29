import { onRequestPost } from '../functions/api/rfq';

interface AssetsFetcher {
  fetch: (request: Request | string, init?: RequestInit) => Promise<Response>;
}

interface WorkerEnv {
  ASSETS: AssetsFetcher;
  ALLOW_INDEXING?: string;
  RESEND_API_KEY?: string;
  RFQ_TO_EMAIL?: string;
  RFQ_FROM_EMAIL?: string;
  WEBHOOK_URL?: string;
  FEISHU_WEBHOOK_URL?: string;
}

/**
 * Cloudflare Workers entrypoint with Static Assets:
 * 1. Routes POST /api/rfq to the shared RFQ validation & multi-channel dispatcher.
 * 2. Serves static Astro output via env.ASSETS and enforces X-Robots-Tag: noindex, nofollow
 *    on all *.workers.dev / *.pages.dev preview hosts and whenever ALLOW_INDEXING != "true".
 */
export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/rfq') {
      if (request.method === 'POST') {
        return onRequestPost({ request, env });
      }
      return new Response(
        JSON.stringify({ ok: false, error: 'Method Not Allowed' }),
        {
          status: 405,
          headers: {
            'Content-Type': 'application/json; charset=utf-8',
            Allow: 'POST',
            'Cache-Control': 'no-store',
          },
        }
      );
    }

    const response = await env.ASSETS.fetch(request);
    const isPreviewHost =
      url.hostname.endsWith('.workers.dev') || url.hostname.endsWith('.pages.dev');
    const allowIndexing =
      (env.ALLOW_INDEXING || '').trim().toLowerCase() === 'true';

    if (isPreviewHost || !allowIndexing) {
      const headers = new Headers(response.headers);
      headers.set('X-Robots-Tag', 'noindex, nofollow');
      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers,
      });
    }

    return response;
  },
};
