'use client'

import { useEffect } from 'react'
import { SITEDIO_APP_ORIGIN, resolveSitedioAppOrigin } from '../lib/sitedio-app-origin'

export { SITEDIO_APP_ORIGIN, resolveSitedioAppOrigin }

export const SITEDIO_PIN_SCRIPT_ID = 'sitedio-pin-script'
const SITEDIO_PIN_STORAGE_KEY = 'sitedio-pin'
const SITEDIO_PIN_HASH_MARK = 'sitedio-pin='

type PinWindow = Window & { __sitedioPinStarted?: boolean }

/**
 * Inject the picker once when a pin fragment or the picker's session key is present.
 * The picker reads the hash, writes sessionStorage, and strips the hash. This loader does not.
 */
export function loadSitedioPin(
  doc: Document,
  hash: string,
  readSession: () => string | null,
  started: boolean,
  origin: string,
): boolean {
  if (started || doc.getElementById(SITEDIO_PIN_SCRIPT_ID)) return false
  let stored = ''
  try {
    const value = readSession()
    if (typeof value === 'string') stored = value
  } catch {
    stored = ''
  }
  if (!hash.includes(SITEDIO_PIN_HASH_MARK) && !stored) return false
  const script = doc.createElement('script')
  script.id = SITEDIO_PIN_SCRIPT_ID
  script.async = true
  script.src = `${origin}/sitedio-pin.js`
  ;(doc.head ?? doc.documentElement).appendChild(script)
  return true
}

export function attachSitedioPinLoader(
  target: Window,
  doc: Document,
  readSession: () => string | null,
  origin: string,
): () => void {
  const pinWindow = target as PinWindow
  const run = () => {
    loadSitedioPin(doc, target.location.hash, readSession, Boolean(pinWindow.__sitedioPinStarted), origin)
  }
  run()
  target.addEventListener('hashchange', run)
  return () => target.removeEventListener('hashchange', run)
}

export default function SitedioPinLoader() {
  useEffect(() => {
    return attachSitedioPinLoader(
      window,
      document,
      () => window.sessionStorage.getItem(SITEDIO_PIN_STORAGE_KEY),
      resolveSitedioAppOrigin(process.env.NEXT_PUBLIC_SITEDIO_APP_ORIGIN),
    )
  }, [])
  return null
}
