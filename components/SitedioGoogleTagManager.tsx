import React from 'react'
import { consentModeDefaultsScript, GTM_BOOTSTRAP, GTM_CONTAINER_PATTERN, gtmNoScriptSrc } from '../lib/google-tag-manager'

/**
 * Google Tag Manager from the container ID saved in Sitedio (Settings > SEO).
 * Each piece renders nothing when no valid `GTM-` ID is set.
 *
 * Remove any hardcoded GTM installation when adopting these components.
 */

/** Consent Mode v2 defaults. Goes in `<head>` so it runs before GTM loads. */
export function ConsentModeDefaults({ gtmId }: { gtmId: string | null }) {
  if (!gtmId || !GTM_CONTAINER_PATTERN.test(gtmId)) return null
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

/** Run in the head immediately after the consent defaults. */
export function GoogleTagManagerScript({ gtmId }: { gtmId: string | null }) {
  if (!gtmId || !GTM_CONTAINER_PATTERN.test(gtmId)) return null
  const script = `${GTM_BOOTSTRAP}(window,document,'script','dataLayer','${gtmId}');`
  return <script dangerouslySetInnerHTML={{ __html: script }} />
}
