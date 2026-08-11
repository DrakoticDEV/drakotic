import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'

/**
 * De dónde sale el host de las imágenes remotas.
 *
 * `next/image` solo optimiza hosts declarados aquí; uno no declarado devuelve
 * 400. Y el host público NO siempre coincide con el endpoint S3:
 *
 * - Supabase sirve por el mismo dominio del endpoint, bajo
 *   `/storage/v1/object/public/`.
 * - Cloudflare R2 sirve por un dominio propio (`cdn.midominio.co`) o por su
 *   subdominio `r2.dev`, y la ruta es directamente el prefijo del bucket.
 *
 * Por eso `MEDIA_PUBLIC_URL` manda cuando existe: es la URL base pública real,
 * cualquiera que sea el proveedor. Sin ella se cae al comportamiento anterior,
 * derivado de `S3_ENDPOINT`, para no romper una instalación con Supabase que
 * todavía no declare la variable nueva.
 */
type Patron = { protocol: 'https'; hostname: string; pathname: string }

/**
 * Hosts de imagen permitidos por el optimizador de Next.
 *
 * `next/image` devuelve **400** ante cualquier host no declarado aquí, y esta
 * lista se resuelve en tiempo de COMPILACIÓN.
 *
 * ── El fallo que corrige esto ──────────────────────────────────────────────
 *
 * La versión anterior solo añadía el host de Vercel Blob si existía
 * `BLOB_READ_WRITE_TOKEN` al compilar. Es una dependencia falsa: la lista de
 * hosts permitidos no es un secreto, y atarla a uno provocó un fallo difícil de
 * leer en producción.
 *
 * Al conectar el store DESPUÉS del despliegue, las páginas se regeneraron con
 * URLs de Blob —el adaptador ya tenía el token en ejecución— pero `remotePatterns`
 * seguía siendo el del build anterior, sin ese host. Resultado: las imágenes
 * aparecían un instante y el optimizador las rechazaba con 400.
 *
 * El host de Blob se declara SIEMPRE. No expone nada: es un patrón público, y
 * sin token la aplicación no puede escribir en él de todos modos.
 */
function patronesDeMedia(): Patron[] {
  const patrones: Patron[] = [
    /*
      Vercel Blob sirve desde `<store-id>.public.blob.vercel-storage.com`, y el
      id lo genera Vercel: no se puede declarar a mano, de ahí el comodín.
    */
    { protocol: 'https', hostname: '**.public.blob.vercel-storage.com', pathname: '/**' },
  ]

  /*
    Alternativa S3 (Cloudflare R2, Supabase). `MEDIA_PUBLIC_URL` manda cuando
    existe, porque el host público no siempre coincide con el endpoint S3: R2
    sirve por un dominio propio, y Supabase bajo `/storage/v1/object/public/`.
  */
  const publicUrl = process.env.MEDIA_PUBLIC_URL
  if (publicUrl) {
    try {
      const url = new URL(publicUrl)
      const base = url.pathname.replace(/\/+$/, '')
      patrones.push({ protocol: 'https', hostname: url.hostname, pathname: `${base}/**` })
    } catch {
      // URL mal formada: se ignora en lugar de tumbar el build.
    }
  } else if (process.env.S3_ENDPOINT) {
    try {
      patrones.push({
        protocol: 'https',
        hostname: new URL(process.env.S3_ENDPOINT).hostname,
        pathname: '/storage/v1/object/public/**',
      })
    } catch {
      // Igual que arriba.
    }
  }

  return patrones
}

const remoteMedia = patronesDeMedia()

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,

  images: {
    // AVIF primero: ~30% menos peso que WebP con la misma calidad percibida.
    formats: ['image/avif', 'image/webp'],
    // Alineados con los breakpoints del design system.
    deviceSizes: [640, 768, 1024, 1280, 1536, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    // Next 16 rechaza con 400 cualquier `q` que no esté declarado aquí (el
    // default es solo [75]). Una sola calidad en todo el sitio a propósito: dos
    // valores distintos sobre el mismo archivo generan dos descargas separadas.
    qualities: [82],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    // El logo de Drakotic es SVG. Sin esto, next/image no lo optimiza y en
    // Next 16 los SVG remotos se rechazan por defecto. La CSP que aplica Next a
    // los SVG servidos (`script-src 'none'; sandbox`) impide que un SVG con
    // script se ejecute, así que el riesgo queda cubierto.
    dangerouslyAllowSVG: true,
    contentDispositionType: 'attachment',
    remotePatterns: remoteMedia,
  },

  experimental: {
    /**
     * El especificador tiene que coincidir EXACTAMENTE con el que se importa.
     * El código usa `@phosphor-icons/react/dist/ssr` (la entrada sin
     * `'use client'`), así que declarar solo `@phosphor-icons/react` no
     * optimizaba nada: el barrel entero, con más de mil iconos, terminaba en el
     * chunk compartido de todas las páginas.
     */
    optimizePackageImports: [
      '@phosphor-icons/react',
      '@phosphor-icons/react/dist/ssr',
      'motion',
      'motion/react',
    ],
  },

  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
        ],
      },
      // Nada de Cache-Control propio sobre /_next/static/*: Next ya sirve esos
      // assets como immutable con hash en el nombre, y sobrescribirlo rompe el
      // comportamiento en desarrollo (el build lo avisa explícitamente).
    ]
  },

  async redirects() {
    // Preserva el link equity de las URLs de WordPress que ya están indexadas.
    return [
      {
        source: '/diseno-desarrollo-web',
        destination: '/servicios/diseno-desarrollo-web',
        permanent: true,
      },
      {
        source: '/aplicaciones-web-y-moviles',
        destination: '/servicios/aplicaciones-web-y-moviles',
        permanent: true,
      },
      {
        source: '/automatizaciones-ia',
        destination: '/servicios/automatizaciones-ia',
        permanent: true,
      },
      {
        source: '/marketing-digital-turistico',
        destination: '/servicios/marketing-digital',
        permanent: true,
      },
      {
        source: '/fotografia-video-360',
        destination: '/servicios/fotografia-video-360',
        permanent: true,
      },
      { source: '/teamdrako', destination: '/equipo', permanent: true },
      { source: '/contact-us', destination: '/contacto', permanent: true },
      { source: '/portfolio/:slug', destination: '/portafolio/:slug', permanent: true },
    ]
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
