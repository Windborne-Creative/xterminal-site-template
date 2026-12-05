import type { Metadata } from 'next'
import { siteIsIndexable } from './deployment'
import { SITE_URL } from './site'
import { getSiteSettings, type SiteSettings } from './site-settings'

/** The template's own title and description, used whenever Sitedio has none. */
export const TEMPLATE_SITE_TITLE = 'Client Site Template'
export const TEMPLATE_SITE_DESCRIPTION = 'Brand-neutral foundation for tenant-scoped website projects.'

/**
 * Root metadata from the Sitedio SEO settings. With every setting empty the
 * result is exactly the template's static metadata: title template,
 * description, metadataBase and canonical, nothing else.
 */
export function buildSiteMetadata(settings: SiteSettings): Metadata {
  const siteTitle = settings.siteName ?? TEMPLATE_SITE_TITLE
  const description = settings.tagline ?? TEMPLATE_SITE_DESCRIPTION

  const metadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    title: {
      default: siteTitle,
      template: `%s | ${siteTitle}`,
    },
    description,
    alternates: {
      canonical: '/',
    },
  }

  const hasShareSettings = Boolean(
    settings.siteName ||
      settings.tagline ||
      settings.ogTitle ||
      settings.ogDescription ||
      settings.ogImage ||
      settings.twitterHandle,
  )
  if (hasShareSettings) {
    const shareTitle = settings.ogTitle ?? siteTitle
    const shareDescription = settings.ogDescription ?? description
    metadata.openGraph = {
      type: 'website',
      title: shareTitle,
      description: shareDescription,
      ...(settings.siteName ? { siteName: settings.siteName } : {}),
      ...(settings.ogImage ? { images: [{ url: settings.ogImage }] } : {}),
    }
    metadata.twitter = {
      card: settings.ogImage ? 'summary_large_image' : 'summary',
      title: shareTitle,
      description: shareDescription,
      ...(settings.ogImage ? { images: [settings.ogImage] } : {}),
      ...(settings.twitterHandle ? { site: settings.twitterHandle, creator: settings.twitterHandle } : {}),
    }
  }

  if (settings.faviconUrl || settings.appleTouchIconUrl) {
    metadata.icons = {
      ...(settings.faviconUrl ? { icon: [{ url: settings.faviconUrl }] } : {}),
      ...(settings.appleTouchIconUrl ? { apple: [{ url: settings.appleTouchIconUrl }] } : {}),
    }
  }

  if (settings.googleVerification) {
    metadata.verification = { google: settings.googleVerification }
  }

  // Preview and development builds are never indexed. In production only an
  // explicit "off" in Sitedio hides the site; a missing value keeps today's output.
  if (!siteIsIndexable(settings)) {
    metadata.robots = { index: false, follow: false }
  }

  return metadata
}

/** What the root layout's `generateMetadata()` returns. Never throws. */
export async function getSiteMetadata(): Promise<Metadata> {
  return buildSiteMetadata(await getSiteSettings())
}
