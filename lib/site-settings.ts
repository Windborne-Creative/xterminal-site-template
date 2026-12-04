import * as React from 'react'
import { getRuntimeSiteSettings } from './runtime-api'

/**
 * SEO settings saved in Sitedio (Settings > SEO), read from
 * `GET /api/public/v1/tenants/{slug}/site-settings`.
 *
 * Every field is null when it is not set, not valid, or could not be read.
 * Null always means "keep the template's own output", so an empty workspace,
 * missing env, or a failed fetch renders exactly what the template rendered
 * before these settings existed.
 */
export interface SiteSettings {
  /** Null for Sitedio's placeholder name too. */
  siteName: string | null
  tagline: string | null
  /** `GTM-XXXXXXX`, upper case. */
  gtmContainerId: string | null
  /** The verification token only (a pasted meta tag is reduced to its content). */
  googleVerification: string | null
  ogTitle: string | null
  ogDescription: string | null
  /** Absolute http(s) URL. */
  ogImage: string | null
  /** `@handle`. */
  twitterHandle: string | null
  /** Null when Sitedio sent no boolean. Only `false` turns indexing off. */
  allowIndexing: boolean | null
  /** Absolute http(s) URL. */
  faviconUrl: string | null
  /** Absolute http(s) URL. */
  appleTouchIconUrl: string | null
}

export const EMPTY_SITE_SETTINGS: Readonly<SiteSettings> = Object.freeze({
  siteName: null,
  tagline: null,
  gtmContainerId: null,
  googleVerification: null,
  ogTitle: null,
  ogDescription: null,
  ogImage: null,
  twitterHandle: null,
  allowIndexing: null,
  faviconUrl: null,
  appleTouchIconUrl: null,
})

/** Same rule Sitedio uses when the container ID is saved. */
export const GTM_CONTAINER_PATTERN = /^GTM-[A-Z0-9]{5,12}$/

/** How long the layout waits for the settings before rendering the template defaults. */
export const SITE_SETTINGS_TIMEOUT_MS = 3000

/** The name a new Sitedio workspace starts with. It is a placeholder, never the site's real name. */
export const SITEDIO_PLACEHOLDER_SITE_NAME = 'Client Name'

const MAX_TEXT = 300

function text(value: unknown, max = MAX_TEXT): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  if (!trimmed) return null
  return trimmed.length > max ? trimmed.slice(0, max) : trimmed
}

function httpUrl(value: unknown): string | null {
  const raw = text(value, 2048)
  if (!raw) return null
  try {
    const url = new URL(raw)
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null
    return url.toString()
  } catch {
    return null
  }
}

export function normalizeGtmContainerId(value: unknown): string | null {
  const raw = text(value, 32)
  if (!raw) return null
  const upper = raw.toUpperCase()
  return GTM_CONTAINER_PATTERN.test(upper) ? upper : null
}

export function normalizeGoogleVerification(value: unknown): string | null {
  let raw = text(value, 500)
  if (!raw) return null
  const meta = raw.match(/content\s*=\s*["']([^"']+)["']/i)
  if (meta) raw = meta[1].trim()
  // Google tokens are letters, digits, `-` and `_`. Anything else is not a token.
  return /^[A-Za-z0-9_-]{1,200}$/.test(raw) ? raw : null
}

export function normalizeTwitterHandle(value: unknown): string | null {
  const raw = text(value, 64)
  if (!raw) return null
  const handle = raw.replace(/^@/, '')
  return /^[A-Za-z0-9_]{1,15}$/.test(handle) ? `@${handle}` : null
}

/** Turns a site-settings response (`{ tenant, data }`, data may be null) into `SiteSettings`. Never throws. */
export function normalizeSiteSettings(body: unknown): SiteSettings {
  if (!body || typeof body !== 'object') return { ...EMPTY_SITE_SETTINGS }
  const data = (body as { data?: unknown }).data
  if (!data || typeof data !== 'object') return { ...EMPTY_SITE_SETTINGS }
  const row = data as Record<string, unknown>

  const siteName = text(row.site_name, 120)

  return {
    siteName: siteName === SITEDIO_PLACEHOLDER_SITE_NAME ? null : siteName,
    tagline: text(row.tagline),
    gtmContainerId: normalizeGtmContainerId(row.gtm_container_id),
    googleVerification: normalizeGoogleVerification(row.google_verification),
    ogTitle: text(row.og_default_title, 200),
    ogDescription: text(row.og_default_description),
    ogImage: httpUrl(row.og_default_image),
    twitterHandle: normalizeTwitterHandle(row.twitter_handle),
    allowIndexing: typeof row.allow_indexing === 'boolean' ? row.allow_indexing : null,
    faviconUrl: httpUrl(row.favicon_url),
    appleTouchIconUrl: httpUrl(row.apple_touch_icon_url),
  }
}

/** Reads and normalizes the settings. Missing env, a failed or slow fetch, or `data: null` gives the empty settings. */
export async function loadSiteSettings(): Promise<SiteSettings> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), SITE_SETTINGS_TIMEOUT_MS)
  try {
    const body = await getRuntimeSiteSettings({ signal: controller.signal })
    return normalizeSiteSettings(body)
  } catch {
    return { ...EMPTY_SITE_SETTINGS }
  } finally {
    clearTimeout(timer)
  }
}

// React's `cache()` dedupes the read within one server render (layout,
// robots, sitemap). It exists only in React's server build, so fall back to
// the plain function anywhere else (tests, older React).
type CacheFn = <T extends (...args: never[]) => unknown>(fn: T) => T
const reactCache = (React as unknown as { cache?: CacheFn }).cache
const memo: CacheFn = typeof reactCache === 'function' ? reactCache : (fn) => fn

/**
 * The site's SEO settings from Sitedio. Cached per request with React
 * `cache()` and across requests by Next's data cache (`revalidate: 300`).
 * Never throws.
 */
export const getSiteSettings: () => Promise<SiteSettings> = memo(loadSiteSettings)
