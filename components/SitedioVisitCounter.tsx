import Script from 'next/script'
import { SITEDIO_VISIT_SCRIPT_ID, visitCounterConfig } from '../lib/sitedio-visit-counter'

/**
 * Sitedio's own visit counter. One classic script tag, loaded after the page is
 * interactive, that posts a cookie-free beacon per page view to the Sitedio
 * app. Rendered once from the root layout. Set NEXT_PUBLIC_SITEDIO_VISITS=off
 * to leave it out of the page.
 */
export default function SitedioVisitCounter() {
  const config = visitCounterConfig({
    slug: process.env.NEXT_PUBLIC_XT_TENANT_SLUG,
    visits: process.env.NEXT_PUBLIC_SITEDIO_VISITS,
    origin: process.env.NEXT_PUBLIC_SITEDIO_APP_ORIGIN,
  })
  if (!config) return null
  return <Script id={SITEDIO_VISIT_SCRIPT_ID} src={config.src} data-site={config.site} strategy="afterInteractive" />
}
