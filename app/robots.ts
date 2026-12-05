import type { MetadataRoute } from 'next'
// Relative imports so the template's tests can load this file.
import { SITE_URL } from '../lib/site'
import { siteIsIndexable } from '../lib/deployment'
import { getSiteSettings } from '../lib/site-settings'

export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await getSiteSettings()

  // A preview or development build, or Indexing turned off in Sitedio:
  // ask every crawler to stay out (lib/deployment.ts).
  if (!siteIsIndexable(settings)) {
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
