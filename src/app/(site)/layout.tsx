import type { Metadata, Viewport } from 'next'
import { AnnouncementBar } from '@/components/layout/announcement-bar'
import { Footer } from '@/components/layout/footer'
import { Header } from '@/components/layout/header'
import { Providers } from '@/components/layout/providers'
import { JsonLd, organizationSchema, websiteSchema } from '@/components/seo/json-ld'
import { fontVariables } from '@/lib/fonts'
import { getActiveBanner, getSettings } from '@/lib/queries'
import { SITE } from '@/lib/site'
import { siteUrl } from '@/lib/utils'
import '@/styles/globals.css'

/**
 * Metadata raíz del sitio. Cada página la extiende y sobreescribe lo que
 * necesita; `title.template` compone el sufijo de marca automáticamente.
 */
export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings().catch(() => null)

  return {
    metadataBase: new URL(siteUrl()),
    title: {
      default: settings?.defaultTitle || `${SITE.name} — ${SITE.tagline}`,
      template: settings?.titleTemplate || `%s | ${SITE.name}`,
    },
    description: settings?.defaultDescription || SITE.description,
    applicationName: SITE.name,
    generator: 'Next.js',
    referrer: 'strict-origin-when-cross-origin',
    authors: [{ name: SITE.legalName, url: siteUrl() }],
    creator: SITE.legalName,
    publisher: SITE.legalName,
    formatDetection: { telephone: true, address: true, email: true },
    alternates: {
      canonical: siteUrl(),
      languages: { 'es-CO': siteUrl() },
    },
    openGraph: {
      type: 'website',
      locale: 'es_CO',
      url: siteUrl(),
      siteName: SITE.name,
      title: settings?.defaultTitle || `${SITE.name} — ${SITE.tagline}`,
      description: settings?.defaultDescription || SITE.description,
      images: [{ url: siteUrl('/og'), width: 1200, height: 630 }],
    },
    twitter: { card: 'summary_large_image' },
    robots: settings?.noindex
      ? { index: false, follow: false }
      : { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large' } },
    ...(settings?.googleSiteVerification
      ? { verification: { google: settings.googleSiteVerification } }
      : {}),
    // Sin bloque `icons` manual: Next ya emite los <link> a partir de los
    // archivos src/app/favicon.ico, icon.svg y apple-icon.png. Declararlos aquí
    // además duplicaría las etiquetas.
    manifest: '/manifest.webmanifest',
  }
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // Sin `maximumScale`: bloquear el zoom es un fallo de accesibilidad (WCAG
  // 1.4.4) y Lighthouse lo penaliza.
  themeColor: [
    // El hero es una superficie invertida violeta profunda: la barra del
    // navegador se funde con ella en lugar de cortar contra blanco.
    { media: '(prefers-color-scheme: dark)', color: '#14082e' },
    { media: '(prefers-color-scheme: light)', color: '#14082e' },
  ],
  colorScheme: 'light dark',
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, banner] = await Promise.all([
    getSettings().catch(() => null),
    getActiveBanner().catch(() => null),
  ])

  return (
    <html lang="es-CO" suppressHydrationWarning className={fontVariables}>
      <head>
        {/* Conexión temprana al CDN de Supabase Storage: ahorra el handshake
            TLS cuando llega la primera imagen del hero. */}
        {process.env.S3_ENDPOINT ? (
          <link rel="preconnect" href={new URL(process.env.S3_ENDPOINT).origin} crossOrigin="" />
        ) : null}
      </head>
      <body className="min-h-[100dvh] antialiased">
        <Providers>
          {banner ? (
            <AnnouncementBar
              id={String(banner.id)}
              message={banner.message}
              variant={banner.variant}
              dismissible={banner.dismissible ?? true}
              href={banner.link?.type === 'custom' ? banner.link.url : null}
              linkLabel={banner.link?.label}
              newTab={banner.link?.newTab ?? false}
            />
          ) : null}

          <Header />

          {/*
            Sin `padding-top`: el hero oscuro se extiende POR DEBAJO del header
            transparente, que es lo que permite que el menú se lea sobre él. Con
            `pt-[68px]` el header quedaba sobre el fondo blanco de la página y el
            texto invertido fallaba contraste (96 en accesibilidad).

            Cada cabecera aporta su propio offset con `--header-h`.
          */}
          <main id="contenido">
            {children}
          </main>

          <Footer />
        </Providers>

        <JsonLd data={[organizationSchema(settings), websiteSchema(settings)]} />
      </body>
    </html>
  )
}
