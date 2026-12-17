# Agent Guide: Client Site Template Foundation

This guide is for developers and coding agents who scaffold a new client website from this template.

## Core Objective

Build custom frontend UI and UX while preserving the site to Sitedio runtime and lead-capture contract.

## Scaffold a new client site

1. Start from the latest `main` of this repository (`Windborne-Creative/xterminal-site-template`). Do not scaffold from an older snapshot or a previous client repo.
2. Apply the client extraction package on top (brand, IA, copy, imagery). Match the extraction. Do not reinterpret, invent, or "improve" positioning.
3. Copy `.env.example` to `.env.local` and set the workspace slug plus the canonical Sitedio origin `https://app.xterminal.dev`.
4. Replace placeholder content and brand identity. Do not put product-agent or bot names in site copy, alt text, or form placeholders.
5. Keep Requests, Delivery, and worker UI out of this site. Those live in the Sitedio app, not the marketing site.

## Site to Sitedio contract

Live backend handler: `Windborne-Creative/xterminal` `app/api/contact/route.ts`.
Lead fields: `parseContactLeadFields` in `lib/contact-attribution.ts`.
Client env origin: `docs/CLIENT_SITE_SETUP.md` and `lib/client-env-copy-origin.ts` (`https://app.xterminal.dev`).

Preserve these contracts:

1. Browser contact submits stay same-origin (`POST /api/contact`).
2. The server proxy forwards to `XT_BACKEND_CONTACT_ENDPOINT` (example: `https://app.xterminal.dev/api/contact`).
3. The proxy sends tenant scope as header `x-xt-tenant-slug` from `XT_TENANT_SLUG` or `NEXT_PUBLIC_XT_TENANT_SLUG`.
4. `middleware.ts` writes first-party `xt_*` cookies. The contact proxy injects those values into the JSON body when the form omitted them. A non-empty body field wins over the cookie.
5. Click IDs (`gclid`, `gbraid`, `wbraid`, `fbclid`) are write-once per key. Do not map `gbraid` or `wbraid` into `gclid`.
6. UTMs overwrite when a new value arrives. `landing_page`, `referrer`, and `first_touch_at` are write-once on first visit. `last_touch_at` updates on first visit and on later tracked query params.
7. Keep runtime adapter endpoint shape in `lib/runtime-api.ts`.
8. Keep env variable names unchanged unless you migrate all docs and deployment configs.
9. `/go` is a noindex campaign landing stub and must stay out of `app/sitemap.ts`.
10. Keep `app/projects/page.tsx` on the sitemap. Team profile links go through `safeHref` in `lib/safe-href.ts` before they render.
11. Spam guard. Every contact form keeps a hidden, empty `company_website` input (`display: none`, `tabIndex={-1}`, `autoComplete="off"`) and sends its value, plus `form_elapsed_ms`: whole milliseconds from when the form (for a multi-step or modal form, its first step) first appeared to the send press, measured with `performance.now()`, never `Date.now()`. Sitedio answers `{ ok: true }` but saves nothing and emails no one when `company_website` is filled or the post came faster than `XT_CONTACT_MIN_FILL_MS` (default 2000). A custom form or proxy that builds its own JSON must pass both fields through under these names; a proxy that drops them turns the guard off for that site. If you can't measure the time reliably, leave `form_elapsed_ms` out: posts without it are still accepted. Never give a real, visible input the names `website`, `honeypot`, `hp_field` or `company_website`; those are honeypots and filled values are dropped.

## SEO settings from Sitedio

The SEO settings saved in Sitedio reach the site through `getSiteSettings()` in `lib/site-settings.ts` (site-settings API, website key plus the header `x-sitedio-seo: 1`, cached 5 minutes, never throws). Keep that function name and that header: Sitedio relies on both.

- `app/layout.tsx` uses `generateMetadata()` (built in `lib/site-metadata.ts`): title and description, Open Graph, Twitter, favicon, Apple touch icon, Search Console verification, and `noindex, nofollow` only when Indexing is explicitly off. Do not put back a static `export const metadata` in the root layout.
- GTM: `<GoogleTagManagerNoScript />` stays the first child of `<body>`, `<GoogleTagManagerScript />` loads GTM, and `<ConsentModeDefaults />` in `<head>` sets Consent Mode v2 defaults (denied in the EU, EEA, UK and Switzerland, granted elsewhere). All three render nothing without a valid `GTM-` ID.
- `app/robots.ts` disallows all and `app/sitemap.ts` returns nothing when Indexing is off, and on every preview or development build (`siteIsIndexable` in `lib/deployment.ts`; the robots meta follows the same rule).
- From a Vercel production deployment the settings request also sends `x-sitedio-seo-info: live`. If keeping an independent Google tag, set `SITE_HAS_OWN_GOOGLE_TAG` in `lib/runtime-api.ts` to true. This adds `hardcoded-google-tag` to the header for the dashboard warning.
- Empty settings and failed reads keep the template's own output exactly. Handle new settings the same way.
- When moving to Sitedio, remove the hardcoded GTM loader and noscript iframe. Keep one loader after consent in the head. Use the valid saved ID first, then a valid `NEXT_PUBLIC_GTM_ID` fallback. Omit the loader and iframe when neither ID is valid.
- Indexing in Sitedio (Settings > SEO) is on by default, so the live site is indexable unless someone turns it off. Previews never are.

## Contact QA (verify by row)

An HTTP 200 from `/api/contact` is not enough. Open the tenant Inbox in Sitedio, or read the `contact_submissions` row in Postgres, and confirm the lead exists for the correct tenant with the expected message and attribution fields.

## Allowed Customization

- Full component and page redesign
- Typography, color, and token changes
- Route architecture expansion
- Content model changes on the frontend
- Campaign landings under `/go` (keep noindex, keep out of the sitemap)

## Disallowed by Default

- Hardcoding workspace secrets in source
- Removing tenant slug wiring from contact or runtime requests
- Converting proxy contact submits to direct browser cross-origin calls
- Stripping attribution middleware or proxy injection
- Writing `gbraid` or `wbraid` into the `gclid` field
- Adding Requests, Delivery, or worker admin UI to this site

## New Client Bootstrap

1. Clone the latest `main` of this template into a new repo.
2. Set `.env.local` from `.env.example`.
3. Configure tenant slug and optional public key for the target workspace.
4. Apply the extraction package. Match, do not reinterpret.
5. Run QA:
   - `npm run dev`
   - submit contact, then confirm the `contact_submissions` row in the tenant Inbox or Postgres
   - runtime API reads resolve for the target tenant
   - at launch, the production domain's `/robots.txt` says `Allow: /` (Indexing is on by default in Sitedio)
