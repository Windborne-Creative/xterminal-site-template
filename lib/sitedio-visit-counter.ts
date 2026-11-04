import { resolveSitedioAppOrigin } from './sitedio-app-origin'

export const SITEDIO_VISIT_SCRIPT_PATH = '/sitedio-visit.js'
export const SITEDIO_VISIT_SCRIPT_ID = 'sitedio-visit-script'

const SLUG_RE = /^[a-z0-9][a-z0-9._-]{0,63}$/

export type VisitCounterConfig = { src: string; site: string }

/**
 * The counter is on by default for every hosted site. It needs the workspace
 * slug (NEXT_PUBLIC_XT_TENANT_SLUG). NEXT_PUBLIC_SITEDIO_VISITS=off turns it
 * off. Anything else, including unset, leaves it on.
 */
export function visitCounterConfig(env: {
  slug?: string | null
  visits?: string | null
  origin?: string | null
}): VisitCounterConfig | null {
  const toggle = (env.visits ?? '').trim().toLowerCase()
  if (toggle === 'off' || toggle === 'false' || toggle === '0') return null
  const site = (env.slug ?? '').trim().toLowerCase()
  if (!SLUG_RE.test(site)) return null
  return {
    src: `${resolveSitedioAppOrigin(env.origin)}${SITEDIO_VISIT_SCRIPT_PATH}`,
    site,
  }
}
