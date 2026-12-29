/**
 * Global Indexing Safety Lock (Default: false / non-indexed)
 *
 * Prevents staging or freshly deployed sites from being indexed before real factory
 * photos, entity details, and SEO audits are complete.
 * Set ALLOW_INDEXING=true in Cloudflare Pages environment variables when launching live.
 */
export function isIndexingAllowed(): boolean {
  const procVal =
    typeof process !== 'undefined' && process.env ? process.env.ALLOW_INDEXING : undefined;
  const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  const viteVal = metaEnv ? metaEnv.ALLOW_INDEXING : undefined;
  const raw = (procVal ?? viteVal ?? '').trim().toLowerCase();
  return raw === 'true';
}
