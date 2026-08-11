import Image from 'next/image'
import type { Media } from '@/payload/payload-types'
import { cn } from '@/lib/utils'

type MediaValue = number | Media | null | undefined

/** Normaliza el campo de Payload, que puede venir como id o como documento. */
export function resolveMedia(value: MediaValue): Media | null {
  if (!value || typeof value === 'number') return null
  return value
}

/**
 * Normaliza la URL del archivo para `next/image`.
 *
 * Payload devuelve rutas distintas según dónde esté el archivo:
 *
 * - Sin adaptador S3 (desarrollo local) sirve una URL ABSOLUTA a su propio
 *   `serverURL`: `http://localhost:3000/api/media/file/foo.png`. El optimizador
 *   de Next rechaza cualquier host que no esté en `remotePatterns` y responde
 *   400, así que la imagen simplemente no carga.
 * - Con Supabase Storage devuelve la URL absoluta del CDN, que sí está
 *   declarada en `remotePatterns`.
 *
 * Convertir la URL propia en relativa resuelve el primer caso sin tocar el
 * segundo: las rutas relativas nunca pasan por la validación de host.
 */
function normalizeSrc(url: string): string {
  const origin = process.env.NEXT_PUBLIC_SERVER_URL?.replace(/\/$/, '')
  if (origin && url.startsWith(origin)) return url.slice(origin.length) || '/'
  return url
}

type MediaImageProps = {
  media: MediaValue
  className?: string
  /** `sizes` es obligatorio con `fill`: sin él el navegador descarga la variante más grande. */
  sizes: string
  priority?: boolean
  fill?: boolean
  width?: number
  height?: number
  /** Sobrescribe el alt del CMS. Usar solo cuando el contexto lo exige. */
  alt?: string
  quality?: number
  /**
   * Placeholder borroso mientras carga.
   *
   * **Ponlo a `false` en cualquier imagen con transparencia** (logos, iconos,
   * ilustraciones recortadas). El `blurDataURL` que genera Payload es un WebP
   * diminuto SIN canal alfa, y Next lo pinta como `background-image` detrás del
   * `<img>`: donde el archivo real es transparente, el placeholder es opaco, así
   * que un logo aparece dentro de un rectángulo claro hasta que carga.
   *
   * En fotografías es justo lo que se quiere y por eso sigue activo por defecto.
   */
  blur?: boolean
}

/**
 * Envoltorio de `next/image` para archivos de Payload.
 *
 * Aporta tres cosas que un `<Image>` suelto no da:
 *
 * 1. `alt` desde el CMS, con el convenio "decorativa" → `alt=""`. Un alt
 *    repetido en una imagen decorativa es ruido para el lector de pantalla.
 * 2. `blurDataURL` cuando Payload tiene el blurhash, para que no haya un hueco
 *    gris durante la carga.
 * 3. `width`/`height` reales desde el documento, que es lo que reserva el
 *    espacio y mantiene el CLS en cero.
 */
export function MediaImage({
  media,
  className,
  sizes,
  priority = false,
  fill = false,
  width,
  height,
  alt,
  quality = 82,
  blur = true,
}: MediaImageProps) {
  const doc = resolveMedia(media)
  if (!doc?.url) return null

  const rawAlt = alt ?? doc.alt ?? ''
  const isDecorative = rawAlt.trim().toLowerCase() === 'decorativa'
  const resolvedAlt = isDecorative ? '' : rawAlt

  // `alt` va aparte y se escribe literal en el JSX de abajo: dentro de un objeto
  // esparcido, la regla jsx-a11y/alt-text no puede verificarlo y avisa en cada
  // uso del componente.
  const common = {
    src: normalizeSrc(doc.url),
    className: cn(className),
    sizes,
    quality,
    priority,
    // Sin `priority`, lazy explícito: Next ya lo hace, pero dejarlo escrito
    // evita que un refactor lo pierda.
    ...(priority ? {} : { loading: 'lazy' as const }),
    ...(blur && doc.blurDataURL
      ? { placeholder: 'blur' as const, blurDataURL: doc.blurDataURL }
      : {}),
  }

  if (fill) {
    return (
      <Image
        {...common}
        alt={resolvedAlt}
        fill
        style={{
          objectFit: 'cover',
          // Respeta el punto focal definido en el CMS: al recortar, se
          // conserva lo importante de la imagen en lugar del centro geométrico.
          objectPosition:
            typeof doc.focalX === 'number' && typeof doc.focalY === 'number'
              ? `${doc.focalX}% ${doc.focalY}%`
              : 'center',
        }}
      />
    )
  }

  const resolvedWidth = width ?? doc.width ?? 1200
  const resolvedHeight = height ?? doc.height ?? 800

  return (
    <Image {...common} alt={resolvedAlt} width={resolvedWidth} height={resolvedHeight} />
  )
}

/**
 * Iniciales sobre color de marca. Fallback cuando no hay foto de equipo o de
 * testimonio: mejor que un icono de usuario genérico, y no deja el hueco vacío.
 */
export function InitialsAvatar({
  name,
  className,
}: {
  name: string
  className?: string
}) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')

  return (
    <div
      className={cn(
        'flex items-center justify-center bg-[var(--accent-soft)] font-display font-semibold text-[var(--accent-text)]',
        className,
      )}
      aria-hidden="true"
    >
      {initials}
    </div>
  )
}
