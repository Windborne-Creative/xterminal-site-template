export const GTM_CONTAINER_PATTERN = /^GTM-[A-Z0-9]{5,12}$/

export function normalizeGtmContainerId(value: unknown): string | null {
  const id = typeof value === 'string' ? value.trim().toUpperCase() : ''
  return GTM_CONTAINER_PATTERN.test(id) ? id : null
}

// The template and the setup wizard use the same standard head snippet.
// Both pass a validated container ID as the final argument.
export const GTM_BOOTSTRAP = `(function(w,d,s,l,i){
  w[l]=w[l]||[];
  w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});
  var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';
  j.async=true;
  j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;
  f.parentNode.insertBefore(j,f);
})`

/** The no-JavaScript fallback uses the same container as the head script. */
export function gtmNoScriptSrc(gtmId: string | null | undefined): string | null {
  if (!gtmId || !GTM_CONTAINER_PATTERN.test(gtmId)) return null
  return `https://www.googletagmanager.com/ns.html?id=${encodeURIComponent(gtmId)}`
}

/**
 * Regions where Consent Mode starts denied: the EU and EEA, the UK and
 * Switzerland (ISO 3166-1 alpha-2). Everyone else starts granted.
 */
export const CONSENT_DENIED_REGIONS = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE',
  'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
  'IS', 'LI', 'NO',
  'GB',
  'CH',
] as const

const CONSENT_TYPES = ['ad_storage', 'ad_user_data', 'ad_personalization', 'analytics_storage'] as const

function consentState(value: 'denied' | 'granted'): Record<string, string> {
  return Object.fromEntries(CONSENT_TYPES.map((type) => [type, value]))
}

/**
 * Google Consent Mode v2 defaults, run before GTM loads. The region rule is
 * more specific than the global one, so it wins for those visitors whatever
 * the order. A consent banner (CMP) in GTM updates these when a visitor chooses.
 */
export function consentModeDefaultsScript(dataLayerName = 'dataLayer'): string {
  const denied = JSON.stringify({ ...consentState('denied'), region: CONSENT_DENIED_REGIONS })
  const granted = JSON.stringify(consentState('granted'))
  const layer = JSON.stringify(dataLayerName)
  return [
    `window[${layer}]=window[${layer}]||[];`,
    `function gtag(){window[${layer}].push(arguments);}`,
    `gtag('consent','default',${denied});`,
    `gtag('consent','default',${granted});`,
  ].join('')
}
