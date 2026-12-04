import type { MetadataRoute } from 'next'
// Relative imports so the template's tests can load this file.
import { SITE_URL } from '../lib/site'
import { getSiteSettings } from '../lib/site-settings'

export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await getSiteSettings()

  // Indexing turned off in Sitedio: ask every crawler to stay out.
  if (settings.allowIndexing === false) {
    return {
      rules: {
        userAgent: '*',
        disallow: '/',
      },
    }
  }

  return {
    rules: {
      userAgent: '*',
      allow: '/',
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
