import type { Metadata } from 'next'
import type { Media, Setting } from '@/payload/payload-types'
import { resolveMedia } from '@/components/ui/media-image'
import { SITE } from './site'
import { siteUrl, truncate } from './utils'

type SeoMeta = {
  title?: string | null
  description?: string | null
  image?: number | Media | null
} | null

type BuildMetadataArgs = {
  /** Campo `meta` que añade el plugin de SEO al documento. */
  meta?: SeoMeta
  /** Fallbacks cuando el editor no llenó el campo de SEO. */
  fallbackTitle: string
  fallbackDescription?: string | null
  fallbackImage?: number | Media | null
  /** Ruta relativa, ej: /servicios/desarrollo-web */
  path: string
  settings?: Setting | null
  type?: 'website' | 'article'
  publishedTime?: string | null
  modifiedTime?: string | null
  noindex?: boolean
}

/**
 * Construye la metadata de una página.
 *
 * Orden de precedencia: campo de SEO del documento → contenido del documento →
 * ajustes globales → constantes de marca. Así una página nunca queda sin título
 * ni sin descripción, incluso recién creada.
 */
export function buildMetadata({
  meta,
  fallbackTitle,
  fallbackDescription,
  fallbackImage,
  path,
  settings,
  type = 'website',
  publishedTime,
  modifiedTime,
  noindex = false,
}: BuildMetadataArgs): Metadata {
  const title = meta?.title || fallbackTitle
  const description = truncate(
    meta?.description || fallbackDescription || settings?.defaultDescription || SITE.description,
    160,
  )

  const ogSource = resolveMedia(meta?.image) ?? resolveMedia(fallbackImage) ?? resolveMedia(settings?.defaultOgImage)

  // Se prefiere la variante `og` (1200×630 exacto) sobre el original: WhatsApp y
  // LinkedIn recortan cualquier otra proporción de forma impredecible.
  const ogUrl = ogSource?.sizes?.og?.url || ogSource?.url
  const canonical = siteUrl(path)

  /**
   * Sin imagen en el CMS se usa `/og`, una ruta estable que genera la imagen en
   * el servidor (ver `app/(site)/og/route.tsx`).
   *
   * No se usa el file-convention de Next: sirve la imagen en una URL con hash y
   * solo la inyecta en el segmento donde vive el archivo, así que /equipo y
   * /contacto se compartían sin ninguna imagen.
   */
  const images = ogUrl
    ? [
        {
          url: ogUrl.startsWith('http') ? ogUrl : siteUrl(ogUrl),
          width: ogSource?.sizes?.og?.width ?? 1200,
          height: ogSource?.sizes?.og?.height ?? 630,
          alt: ogSource?.alt ?? title,
        },
      ]
    : [{ url: siteUrl('/og'), width: 1200, height: 630, alt: title }]

  const blockIndex = noindex || settings?.noindex

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type,
      title,
      description,
      url: canonical,
      siteName: SITE.name,
      locale: 'es_CO',
      images,
      ...(type === 'article' && publishedTime ? { publishedTime } : {}),
      ...(type === 'article' && modifiedTime ? { modifiedTime } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: images.map((image) => image.url),
    },
    robots: blockIndex
      ? { index: false, follow: false, googleBot: { index: false, follow: false } }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-image-preview': 'large',
            'max-snippet': -1,
            'max-video-preview': -1,
          },
        },
  }
}

/** Migas de pan. La primera siempre es Inicio. */
export type Breadcrumb = { name: string; href: string }

export function breadcrumbsFor(...segments: Breadcrumb[]): Breadcrumb[] {
  return [{ name: 'Inicio', href: '/' }, ...segments]
}
