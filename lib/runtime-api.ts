import { isLiveDeployment } from './deployment'

// Env is read on each call (Next inlines NEXT_PUBLIC_ values at build either way),
// so tests can set it per case.
function apiBaseUrl(): string | undefined {
  return process.env.NEXT_PUBLIC_XT_API_BASE_URL?.replace(/\/$/, '') || undefined
}

function tenantSlug(): string {
  return process.env.NEXT_PUBLIC_XT_TENANT_SLUG || 'default'
}

function getHeaders(extra?: Record<string, string>): Record<string, string> {
  const publicApiKey = process.env.NEXT_PUBLIC_XT_PUBLIC_API_KEY
  return {
    ...(publicApiKey ? { 'x-xt-public-api-key': publicApiKey } : {}),
    ...extra,
  }
}

interface RuntimeFetchOptions {
  /** Extra request headers, sent beside the website key header. */
  headers?: Record<string, string>
  /** Seconds Next keeps the answer in its data cache. */
  revalidate?: number
  /** Aborts the request (used for a timeout). */
  signal?: AbortSignal
}

async function fetchRuntime(path: string, options: RuntimeFetchOptions = {}) {
  const base = apiBaseUrl()
  if (!base) return null
  const res = await fetch(`${base}/api/public/v1/tenants/${tenantSlug()}${path}`, {
    headers: getHeaders(options.headers),
    next: { revalidate: options.revalidate ?? 60 },
    ...(options.signal ? { signal: options.signal } : {}),
  })
  if (!res.ok) return null
  return res.json()
}

/** Header that tells Sitedio this site applies its SEO settings ("SEO settings read recently"). */
export const SITEDIO_SEO_HEADER = 'x-sitedio-seo'

/**
 * Optional header with facts about this site, as a comma separated list.
 * Allowed tokens: `live` (a Vercel production deployment) and
 * `hardcoded-google-tag` (the site's own code loads a Google tag).
 */
export const SITEDIO_SEO_INFO_HEADER = 'x-sitedio-seo-info'

/** Report a separate Google tag for the double count warning. Keep only one GTM loader. */
export const SITE_HAS_OWN_GOOGLE_TAG = false

/** The info tokens this build sends, or an empty list. */
export function siteSeoInfoTokens(): string[] {
  const tokens = isLiveDeployment() ? ['live'] : []
  if (SITE_HAS_OWN_GOOGLE_TAG) tokens.push('hardcoded-google-tag')
  return tokens
}

/** Seconds a site keeps its SEO settings before reading them again. */
export const SITE_SETTINGS_REVALIDATE_SECONDS = 300

export async function getRuntimeSiteSettings(options: { signal?: AbortSignal } = {}) {
  const info = siteSeoInfoTokens()
  return fetchRuntime('/site-settings', {
    headers: {
      [SITEDIO_SEO_HEADER]: '1',
      ...(info.length > 0 ? { [SITEDIO_SEO_INFO_HEADER]: info.join(',') } : {}),
    },
    revalidate: SITE_SETTINGS_REVALIDATE_SECONDS,
    signal: options.signal,
  })
}

export async function getRuntimePage(slug: string) {
  return fetchRuntime(`/pages/${slug}`)
}

export async function getRuntimeBlogPosts() {
  return fetchRuntime('/blog-posts')
}

export async function getRuntimeBlogPost(slug: string) {
  return fetchRuntime(`/blog-posts/${slug}`)
}

export interface EntityItem {
  id: string
  entity_type: string
  data: Record<string, unknown>
  sort_order: number
  created_at: string
  updated_at: string
}

export async function getEntities(type: string): Promise<EntityItem[]> {
  const body = await fetchRuntime(`/entities/${type}`)
  return body?.data ?? []
}
