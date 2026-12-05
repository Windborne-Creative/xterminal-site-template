/**
 * Which kind of build this is, and whether search engines may index it.
 *
 * The rule (Sitedio, Dec 4 2026): a live site is indexable by default.
 * - Preview and development builds are never indexed, whatever Sitedio says.
 * - A production build is hidden only when Indexing is explicitly turned off
 *   in Sitedio (`allow_indexing === false`). Empty settings, `data: null`,
 *   missing env or a failed fetch all leave it indexable.
 *
 * Env is read on each call so tests can set it per case.
 */

type Env = Partial<Record<'VERCEL_ENV' | 'NODE_ENV', string | undefined>>

function currentEnv(): Env {
  return { VERCEL_ENV: process.env.VERCEL_ENV, NODE_ENV: process.env.NODE_ENV }
}

/**
 * False for a Vercel preview or development build (VERCEL_ENV set and not
 * `production`) and for `next dev` (NODE_ENV `development`). True otherwise,
 * including a self-hosted production build with no VERCEL_ENV.
 */
export function isProductionBuild(env: Env = currentEnv()): boolean {
  const vercelEnv = env.VERCEL_ENV?.trim()
  if (vercelEnv && vercelEnv !== 'production') return false
  if (env.NODE_ENV === 'development') return false
  return true
}

/** True only on a Vercel production deployment. Sent to Sitedio as the `live` token. */
export function isLiveDeployment(env: Env = currentEnv()): boolean {
  return env.VERCEL_ENV?.trim() === 'production'
}

/** Whether pages, robots.txt and the sitemap invite search engines in. */
export function siteIsIndexable(
  settings: { allowIndexing: boolean | null },
  env: Env = currentEnv(),
): boolean {
  if (!isProductionBuild(env)) return false
  return settings.allowIndexing !== false
}
