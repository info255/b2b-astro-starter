interface MiddlewareEnv {
  ALLOW_INDEXING?: string;
}

interface MiddlewareContext {
  request: Request;
  env: MiddlewareEnv;
  next: () => Promise<Response>;
}

/**
 * Cloudflare Pages Edge Middleware:
 * 1. Permanently enforces X-Robots-Tag: noindex, nofollow on *.pages.dev preview URLs
 *    so preview/staging subdomains never compete with the custom production domain.
 * 2. Enforces X-Robots-Tag: noindex, nofollow on ALL domains unless ALLOW_INDEXING=true
 *    is explicitly set in Cloudflare Pages Environment Variables.
 */
export const onRequest = async (context: MiddlewareContext): Promise<Response> => {
  const response = await context.next();
  const url = new URL(context.request.url);

  const isPagesDev = url.hostname.endsWith('.pages.dev');
  const allowIndexing = (context.env.ALLOW_INDEXING || '').trim().toLowerCase() === 'true';

  if (isPagesDev || !allowIndexing) {
    const newHeaders = new Headers(response.headers);
    newHeaders.set('X-Robots-Tag', 'noindex, nofollow');
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: newHeaders,
    });
  }

  return response;
};
