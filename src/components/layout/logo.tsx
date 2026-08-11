import Link from 'next/link'
import type { Media } from '@/payload/payload-types'
import { MediaImage, resolveMedia } from '@/components/ui/media-image'
import { cn } from '@/lib/utils'

/**
 * Marca de Drakotic.
 *
 * Si el CMS tiene logo cargado se usa ese; si no, cae a un wordmark tipográfico
 * con el punto ember del dragón.
 *
 * ── Dos variantes, alternadas en CSS ──────────────────────────────────────
 *
 * Con el tema claro habilitado vuelven las dos: `dark-only` / `light-only` las
 * intercambian sin JavaScript, así que en el primer pintado ya se ve la correcta
 * y no hay parpadeo al hidratar.
 *
 * Importante: esas utilidades siguen a la SUPERFICIE, no al tema de la página.
 * El header hereda `surface-invert` mientras está sobre una franja violeta, de
 * modo que ahí se usa la variante para fondo oscuro aunque el sitio esté en
 * claro. Sin eso, el logo oscuro se pintaba encima del hero oscuro.
 *
 * ── Tres cosas que hacían que se viera mal en la primera carga ────────────
 *
 * 1. `blur={false}`. El `blurDataURL` de Payload es un WebP sin canal alfa y
 *    Next lo pinta como fondo del `<img>`: el logo aparecía dentro de un
 *    rectángulo claro hasta que cargaba el archivo real.
 * 2. `priority`. Sin él la imagen iba con `loading="lazy"`, y el logo está en el
 *    primer viewport de TODAS las páginas: solo servía para que el placeholder
 *    se quedara más tiempo a la vista.
 * 3. Sin `height` forzado. Pasar solo el alto hacía que Next combinara ese alto
 *    con el ancho real del archivo y declarara una proporción falsa (636×36 en
 *    un caso, 2650×36 en el otro). El tamaño en pantalla lo pone el CSS
 *    (`h-9 w-auto`); las dimensiones intrínsecas deben ser las del archivo.
 */
export function Logo({
  logoDark,
  logoLight,
  className,
  href = '/',
}: {
  logoDark?: number | Media | null
  logoLight?: number | Media | null
  className?: string
  href?: string
}) {
  const dark = resolveMedia(logoDark)
  const light = resolveMedia(logoLight)

  const content =
    dark || light ? (
      <>
        {dark ? (
          <span className="dark-only">
            <MediaImage
              media={dark}
              alt="Drakotic"
              sizes="180px"
              className="h-9 w-auto"
              blur={false}
              priority
            />
          </span>
        ) : null}
        {light ? (
          <span className="light-only">
            <MediaImage
              media={light}
              alt="Drakotic"
              sizes="180px"
              className="h-9 w-auto"
              blur={false}
              priority
            />
          </span>
        ) : null}
      </>
    ) : (
      <span className="font-display text-[1.35rem] leading-none font-bold tracking-tight text-[var(--text-primary)]">
        Drakotic
        <span className="text-ember-500" aria-hidden="true">
          .
        </span>
      </span>
    )

  return (
    <Link
      href={href}
      className={cn(
        'inline-flex items-center rounded-md transition-opacity duration-150 hover:opacity-80',
        'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-ring)]',
        className,
      )}
      aria-label="Drakotic — ir al inicio"
    >
      {content}
    </Link>
  )
}
