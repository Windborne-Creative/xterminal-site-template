import type { MetadataRoute } from 'next'
// Relative imports so the template's tests can load this file.
import { SITE_URL } from '../lib/site'
import { siteIsIndexable } from '../lib/deployment'
import { getSiteSettings } from '../lib/site-settings'

// Campaign landings under /go stay out of the sitemap. They are noindex.
const PUBLIC_PATHS = [
  '/',
  '/about',
  '/features',
  '/pricing',
  '/blog',
  '/contact',
  '/team',
  '/menu',
  '/projects',
] as const

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const settings = await getSiteSettings()

  // A preview or development build, or Indexing turned off in Sitedio: list nothing.
  if (!siteIsIndexable(settings)) return []

  return PUBLIC_PATHS.map((path) => ({
    url: path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`,
    changeFrequency: 'weekly',
    priority: path === '/' ? 1 : 0.6,
  }))
}
