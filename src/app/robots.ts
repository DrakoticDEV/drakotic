import type { MetadataRoute } from 'next'
import { getSettings } from '@/lib/queries'
import { siteUrl } from '@/lib/utils'

export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await getSettings().catch(() => null)

  // Si el interruptor global de noindex está activo (entorno de pruebas), se
  // bloquea todo. Es más seguro que confiar solo en la meta robots.
  if (settings?.noindex) {
    return {
      rules: [{ userAgent: '*', disallow: '/' }],
    }
  }

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin',
          '/api/',
          // Rutas de preview: contienen borradores que no deben indexarse.
          '/next/preview',
          '/next/exit-preview',
        ],
      },
    ],
    sitemap: siteUrl('/sitemap.xml'),
    host: siteUrl(),
  }
}
