/** App that serves /sitedio-pin.js and /sitedio-visit.js. Override with NEXT_PUBLIC_SITEDIO_APP_ORIGIN for local dev. */
export const SITEDIO_APP_ORIGIN = 'https://app.sitedio.ai'

const ALLOWED_APP_ORIGINS = [
  'https://app.sitedio.ai',
  'https://app.xterminal.dev',
  'https://www.sitedio.ai',
  'https://www.xterminal.dev',
]

export function resolveSitedioAppOrigin(override?: string | null): string {
  const value = (override ?? '').trim()
  if (ALLOWED_APP_ORIGINS.includes(value)) return value
  try {
    const url = new URL(value)
    if (url.protocol === 'http:' && (url.hostname === 'localhost' || url.hostname === '127.0.0.1')) {
      return url.origin
    }
  } catch {
    // A bad override falls through to SITEDIO_APP_ORIGIN.
  }
  return SITEDIO_APP_ORIGIN
}
