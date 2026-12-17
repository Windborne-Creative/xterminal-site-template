# Client Site Template Foundation

Brand-neutral starter frontend for client website projects that connect to a Sitedio workspace.

## Purpose

Use the latest `main` of this repository as the scaffold for every new client site:

- Start from this clean, debranded structure
- Apply the client extraction package on top (match the brief, do not reinterpret)
- Keep runtime and lead-capture wiring consistent across projects
- Connect to the Sitedio workspace backend when env is set

Do not put product-agent or bot names in site copy or placeholders. Requests, Delivery, and worker UI stay in the Sitedio app, not in this template.

## Site to Sitedio contract

Client sites talk to Sitedio through two paths:

1. **Contact (writes):** the browser POSTs same-origin to `/api/contact`. The server proxy forwards to `XT_BACKEND_CONTACT_ENDPOINT` (`https://app.xterminal.dev/api/contact`) with header `x-xt-tenant-slug`. The live handler is `Windborne-Creative/xterminal` `app/api/contact/route.ts`. It inserts `contact_submissions` via `parseContactLeadFields` in `lib/contact-attribution.ts`.
2. **Runtime (reads):** `lib/runtime-api.ts` calls `NEXT_PUBLIC_XT_API_BASE_URL` `/api/public/v1/tenants/{slug}/...` with an optional public API key.

Canonical API origin for env examples is `https://app.xterminal.dev` (see Sitedio `docs/CLIENT_SITE_SETUP.md` and `lib/client-env-copy-origin.ts`).

### Attribution

`middleware.ts` stores first-party `xt_*` cookies (90 days, `httpOnly`, `SameSite=lax`). The contact proxy injects cookie values into the JSON body when the form omitted them. Body wins when both are present.

| Field | Cookie behavior |
| --- | --- |
| `gclid`, `gbraid`, `wbraid`, `fbclid` | Write-once per key. Never fold `gbraid` or `wbraid` into `gclid`. |
| `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content` | Last value wins when a new query param arrives. |
| `landing_page`, `referrer`, `first_touch_at` | Write-once on the first document request. |
| `last_touch_at` | Set on first visit; updated when a tracked query param arrives. |

`phone`, `source`, and any other JSON keys pass through. Extra keys land in `custom_fields` on the backend.

### Contact QA

Do not treat HTTP 200 as proof the lead landed. Confirm the `contact_submissions` row in the tenant Inbox or Postgres (name, email, tenant, attribution fields).

## SEO settings from Sitedio

The SEO settings saved in Sitedio (Settings > SEO) apply to this site on their own. `lib/site-settings.ts` exports `getSiteSettings()`, which reads `GET /api/public/v1/tenants/{slug}/site-settings` with the website key and the header `x-sitedio-seo: 1` (Sitedio uses it to show "SEO settings read recently"). The answer is cached for 5 minutes (`revalidate: 300`) and deduped per request with React `cache()`, so a saved change reaches the site within about 5 minutes.

| Sitedio setting | Where it lands |
| --- | --- |
| Site name, tagline | Page title template (page name, then the site name) and description, in `generateMetadata()` in `app/layout.tsx` (built by `lib/site-metadata.ts`) |
| Share title, description, image | Open Graph and Twitter tags |
| Twitter handle | `twitter:site` and `twitter:creator` |
| Favicon, Apple touch icon | `<link rel="icon">` and `<link rel="apple-touch-icon">` |
| Google Search Console verification | `<meta name="google-site-verification">` |
| Google Tag Manager container ID | GTM loader plus the `<noscript>` iframe as the first child of `<body>`, with Consent Mode v2 defaults in `<head>` (`components/SitedioGoogleTagManager.tsx`) |
| Indexing | In a production build: off gives `noindex, nofollow` on every page, `robots.txt` disallows all, and the sitemap is empty; on (or not set) gives the template's normal output. Preview and development builds are always closed to search engines (`lib/deployment.ts`) |

When a setting is empty, not valid, or the read fails (no env, Sitedio down, no answer within 3 seconds, `data: null`), the site renders exactly what it rendered before: the template's title, description, canonical, `robots.txt` and sitemap. A new workspace's placeholder name "Client Name" is ignored. The `/go` campaign pages stay noindex and out of the sitemap either way.

- **Indexing is on by default.** A live (production) site can show up in Google unless Indexing is turned off in Sitedio. Empty settings or a failed read keep it indexable.
- **Preview and development builds are always closed to search engines**, whatever the setting: `noindex, nofollow`, `robots.txt` disallows all, and an empty sitemap. A build counts as a preview when `VERCEL_ENV` is set to anything but `production`, or as development under `next dev`.
- From a Vercel production deployment the settings request also sends `x-sitedio-seo-info: live`, so Sitedio can tell the live site apart from previews. A site whose own code already loads a Google tag (gtag.js, GA4, UA or GTM) adds the token `hardcoded-google-tag` to that header (comma separated).
- **Tag Manager** uses one valid container ID. The saved Sitedio ID takes priority over `NEXT_PUBLIC_GTM_ID`. If neither is valid, the layout omits the loader and iframe. When switching, remove the hardcoded GTM loader and noscript iframe in the same deployment. Keep the template loader after consent defaults and its iframe first in the body. If another Google tag remains, set `SITE_HAS_OWN_GOOGLE_TAG` in `lib/runtime-api.ts` to true to enable the dashboard warning.
- **Updates:** Keep time-based revalidation enabled for the layout. After the five minute cache window a request can still serve the previous page while the site regenerates it. The next fresh page includes the new ID without a deploy. Static exports need a server render or regeneration to pick up changes.
- **Consent Mode v2:** with a GTM container set, `ad_storage`, `ad_user_data`, `ad_personalization` and `analytics_storage` start denied for visitors in the EU, EEA, UK and Switzerland and granted everywhere else (`lib/google-tag-manager.ts`). A consent banner (CMP) in GTM updates them when a visitor chooses. If your CMP sets its own defaults, remove `<ConsentModeDefaults />` from `app/layout.tsx`.
- To change the fallback title and description, edit `TEMPLATE_SITE_TITLE` and `TEMPLATE_SITE_DESCRIPTION` in `lib/site-metadata.ts`. Pages that set their own `title` or `openGraph` keep them.

## What This Template Includes

- Next.js + TypeScript + Tailwind foundation
- Generic marketing shell (header, footer, page sections)
- Runtime API adapter (`lib/runtime-api.ts`)
- Same-origin contact proxy (`app/api/contact/route.ts`)
- Attribution cookies + proxy injection (`lib/click-ids.ts`, `middleware.ts`)
- `/go` noindex campaign landing stub (omitted from the sitemap)
- `app/sitemap.ts` and `app/robots.ts`, both following the Indexing setting in Sitedio
- SEO settings from Sitedio: title, Open Graph, Twitter, icons, Search Console, GTM (`lib/site-settings.ts`)
- Neutral env contract for tenant-scoped runtime wiring
- Project case studies (`app/projects/page.tsx`) and safe profile links (`lib/safe-href.ts`)

## What This Template Does NOT Include

- Sitedio-specific branding, copy, domains, or assets
- Client-specific design system tokens
- Backend secrets
- Requests, Delivery, or worker admin UI

## Local Development

1. Install dependencies:

```bash
npm install
```

2. Create local env file:

```bash
cp .env.example .env.local
```

3. Start dev server:

```bash
npm run dev
```

## Environment Variables

Set these on the **client site** host (Vercel project for this repo), not on the Sitedio app. Canonical API origin for these examples is `https://app.xterminal.dev`.

- `NEXT_PUBLIC_SITE_URL` - canonical origin for this frontend (sitemap, robots, metadata)
- `NEXT_PUBLIC_APP_BASE_URL` - Sitedio app origin for admin login and signup links (`https://app.xterminal.dev`)
- `XT_BACKEND_CONTACT_ENDPOINT` - server-only proxy target (`https://app.xterminal.dev/api/contact`). Browsers never call this URL directly.
- `NEXT_PUBLIC_MARKETING_ASSET_BASE_URL` - optional remote media origin (`https://app.xterminal.dev`)
- `NEXT_PUBLIC_XT_API_BASE_URL` - Sitedio backend base URL for runtime reads
- `NEXT_PUBLIC_XT_TENANT_SLUG` - tenant slug for workspace-scoped reads/writes
- `NEXT_PUBLIC_XT_PUBLIC_API_KEY` - tenant public runtime key (if required)
- `NEXT_PUBLIC_SITEDIO_APP_ORIGIN` - optional pin picker and visit counter origin for local dev (default `https://app.sitedio.ai`)
- `NEXT_PUBLIC_SITEDIO_VISITS` - Sitedio's own visit counter is on by default and uses `NEXT_PUBLIC_XT_TENANT_SLUG`. Set to `off` to leave the script out. It sets no cookie and sends no visitor details; see `components/SitedioVisitCounter.tsx`.

## Standard Build Flow Per Client

`XT_TENANT_SLUG` is an optional server-only override for the contact proxy. The Sitedio developer wizard copies `NEXT_PUBLIC_XT_TENANT_SLUG`.

1. Duplicate the latest `main` of this project into a new repo.
2. Apply the client extraction package. Match names, services, and IA. Do not reinterpret.
3. Replace site identity (name, logo, copy, color system, typography). Keep agent brand names out of copy.
4. Build custom pages and components while preserving runtime adapter and contact contracts.
5. Configure workspace domain, tenant slug, and public key in Sitedio.
6. Set project env vars and deploy.
7. Run launch QA:
   - runtime page reads
   - contact submission exists as a `contact_submissions` row in the correct workspace Inbox
   - `/go` stays noindex and absent from `/sitemap.xml`
   - `/projects` stays on the sitemap
   - admin preview points to the custom domain
   - on the production domain `/robots.txt` says `Allow: /` (Indexing is on by default in Sitedio, Settings > SEO), and on a preview it says `Disallow: /`

## Workspace Entities (Custom Content Types)

The runtime API adapter includes `getEntities(type)` for fetching workspace entity data (team members, testimonials, services, etc.) managed through the Sitedio admin dashboard.

### Usage

```typescript
import { getEntities } from '@/lib/runtime-api'
import type { EntityItem } from '@/lib/runtime-api'

const members = await getEntities('team_member')
// members[].data contains: name, title, bio, photo_url, email, etc.
```

### Available Entity Types

| Type | Key | Fields |
|------|-----|--------|
| Team Members | `team_member` | name, title, bio, photo_url, email, phone, linkedin_url, show_email, show_phone, show_linkedin |
| Menu Items | `menu_item` | category, name, description, gluten_free, vegetarian, vegan, spicy, on_lunch, on_dinner, market_price, price_lunch, price_dinner, options_lunch, options_dinner |
| Menu Sections | `menu_section` | slug, label, note_lunch, note_dinner |
| Projects | `project` | slug, title, location, body, copy_blocks, credits, hero_src, inset_src, gallery_blocks, process_slides, card_src, category, published, plus SEO/featured flags |

> **Menu (restaurant) is an Advanced-tier feature.** `menu_item` and `menu_section`
> are activated together via **+ Add content type → Menu Control** in the admin.
> The data contract, fixed section slugs, and rendering rules are defined in
> `docs/MENU_ENTITY_CONTRACT.md` in the Sitedio platform repo. Match the field
> keys and category/slug semantics exactly. Only presentation (fonts, colors,
> spacing) should vary per restaurant.

### Sample Pages

- `/team`: team members page (see `app/team/page.tsx`). Profile links use `safeHref`.
- `/menu`: restaurant menu with Lunch/Dinner tabs (see `app/menu/page.tsx` + `components/site/MenuView.tsx`)
- `/projects`: project case studies from `getEntities('project')` (see `app/projects/page.tsx`)
- `/go`: noindex campaign landing stub (see `app/(campaigns)/go/page.tsx`)

Entity data is sorted by `sort_order` and only active entities are returned by the public API. Toggle fields (e.g. `show_email`) control which contact details are exposed. Respect them in your templates.

## Agent-Friendly Rules

- Scaffold from latest `main` of this repo, then apply the extraction package.
- Keep structure developer-owned (pages, routes, components) and content client-editable.
- Do not hardcode workspace-specific secrets.
- Preserve tenant-scoped runtime headers and slug wiring.
- Keep contact form browser requests same-origin and forward server-side.
- Verify contact by reading the Inbox row, not by trusting HTTP 200.
- Keep the projects page and `safeHref` on team links.
- Treat this repo as baseline infrastructure. Client repos own branding and UX.
