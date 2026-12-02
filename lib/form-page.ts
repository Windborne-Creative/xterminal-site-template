/**
 * The page a contact form was sent from, for Sitedio's Page actions
 * (Sitedio migration 104: contact_submissions.submitted_path).
 *
 * The browser's own Referer on the form post is the page the form sat on.
 * Only its path is kept: no host, no query, no fragment, so a UTM tag or a
 * token in the address never leaves the site through it. It is used only when
 * it points at this same site (the request's own host). A form that sets
 * `submitted_path` itself in the body is used as a fallback when the browser
 * sent no usable Referer. Anything else sends no page; the lead still goes.
 * No `@/` imports, so the Sitedio app's tests can load this file as is.
 */

export const SUBMITTED_PATH_FIELD = 'submitted_path'
/** Same cap as a Sitedio visit path. */
const PATH_MAX = 512
const PAGE_BASE = 'https://page.invalid'

/** A path as Sitedio stores a visit path, or null. */
export function pagePathOnly(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const text = value.trim()
  if (!text.startsWith('/') || text.length > 2048 || /[\u0000-\u001f\u007f]/.test(text)) return null
  try {
    const pathname = new URL(`${PAGE_BASE}${text}`).pathname || '/'
    if (!pathname.startsWith('/')) return null
    return pathname.length > PATH_MAX ? pathname.slice(0, PATH_MAX) : pathname
  } catch {
    return null
  }
}

/** The Referer's path when it is a page of this same site (`host` is the request's Host), else null. */
export function sameSiteRefererPath(referer: string | null, host: string | null): string | null {
  if (!referer || !host) return null
  try {
    const url = new URL(referer)
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null
    if (url.host.toLowerCase() !== host.trim().toLowerCase()) return null
    return pagePathOnly(url.pathname)
  } catch {
    return null
  }
}

/**
 * The contact payload with `submitted_path` set to the page the form was sent
 * from, or removed when there is none. Never throws.
 */
export function withSubmittedPath(
  payload: Record<string, unknown>,
  headers: { get: (name: string) => string | null },
): Record<string, unknown> {
  const next = { ...payload }
  const path = sameSiteRefererPath(headers.get('referer'), headers.get('host')) ?? pagePathOnly(next[SUBMITTED_PATH_FIELD])
  if (path) next[SUBMITTED_PATH_FIELD] = path
  else delete next[SUBMITTED_PATH_FIELD]
  return next
}
