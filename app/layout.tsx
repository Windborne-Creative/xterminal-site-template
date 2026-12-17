import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { GeistMono } from 'geist/font/mono'
import './globals.css'
import { getSiteMetadata } from '@/lib/site-metadata'
import { getSiteSettings, gtmIdToRender } from '@/lib/site-settings'
import SitedioPinLoader from '@/components/SitedioPinLoader'
import SitedioVisitCounter from '@/components/SitedioVisitCounter'
import {
  ConsentModeDefaults,
  GoogleTagManagerNoScript,
  GoogleTagManagerScript,
} from '@/components/SitedioGoogleTagManager'
import SiteHeader from '@/components/site/SiteHeader'
import SiteFooter from '@/components/site/SiteFooter'

const geistMono = GeistMono
const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

// Title, description, canonical and the SEO settings saved in Sitedio
// (Open Graph, Twitter, icons, Search Console, indexing). See lib/site-metadata.ts.
export async function generateMetadata(): Promise<Metadata> {
  return getSiteMetadata()
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const gtmContainerId = gtmIdToRender(await getSiteSettings())

  return (
    <html lang="en" className={`${geistMono.variable} ${inter.variable}`}>
      {gtmContainerId ? (
        <head>
          <ConsentModeDefaults gtmId={gtmContainerId} />
          <GoogleTagManagerScript gtmId={gtmContainerId} />
        </head>
      ) : null}
      <body className="font-mono">
        <GoogleTagManagerNoScript gtmId={gtmContainerId} />
        <SitedioPinLoader />
        <SitedioVisitCounter />
        <div className="site-shell-bg min-h-[100svh] overflow-x-clip text-stone-100 md:min-h-[100dvh]">
          <div className="mx-auto flex w-full max-w-6xl flex-col px-6 pb-20 pt-8">
            <SiteHeader />
            <main>{children}</main>
            <SiteFooter />
          </div>
        </div>
      </body>
    </html>
  )
}
