import { GoogleTagManager } from '@next/third-parties/google'
// Relative import so the template's tests can load this file.
import { consentModeDefaultsScript, gtmNoScriptSrc } from '../lib/google-tag-manager'

/**
 * Google Tag Manager from the container ID saved in Sitedio (Settings > SEO).
 * Each piece renders nothing when no valid `GTM-` ID is set.
 *
 * Do not use these if the site already hardcodes a Google Analytics or GTM
 * tag: both would count every visit twice.
 */

/** Consent Mode v2 defaults. Goes in `<head>` so it runs before GTM loads. */
export function ConsentModeDefaults({ gtmId }: { gtmId: string | null }) {
  if (!gtmNoScriptSrc(gtmId)) return null
  return (
    <script
      id="consent-mode-defaults"
      dangerouslySetInnerHTML={{ __html: consentModeDefaultsScript() }}
    />
  )
}

/** The no-JavaScript fallback. Render it as the first child of `<body>`. */
export function GoogleTagManagerNoScript({ gtmId }: { gtmId: string | null }) {
  const src = gtmNoScriptSrc(gtmId)
  if (!src) return null
  return (
    <noscript>
      <iframe src={src} height="0" width="0" style={{ display: 'none', visibility: 'hidden' }} />
    </noscript>
  )
}

/** The GTM loader script (`@next/third-parties`, loads after the page is interactive). */
export function GoogleTagManagerScript({ gtmId }: { gtmId: string | null }) {
  if (!gtmId || !gtmNoScriptSrc(gtmId)) return null
  return <GoogleTagManager gtmId={gtmId} />
}
