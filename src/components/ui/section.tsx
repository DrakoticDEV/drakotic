import type { ReactNode } from 'react'
import { Reveal } from '@/components/motion/reveal'
import { cn } from '@/lib/utils'

/**
 * Contenedor de sección. Impone el ritmo vertical del design system
 * (`section-y`) para que ninguna sección invente su propio espaciado.
 */
export function Section({
  children,
  className,
  id,
  as: Tag = 'section',
  bleed = false,
  'aria-labelledby': ariaLabelledBy,
}: {
  children: ReactNode
  className?: string
  id?: string
  as?: 'section' | 'div' | 'article'
  /** `true` para fondos a ancho completo de pantalla. */
  bleed?: boolean
  'aria-labelledby'?: string
}) {
  return (
    <Tag id={id} className={cn('section-y relative', className)} aria-labelledby={ariaLabelledBy}>
      {bleed ? children : <div className="container-page">{children}</div>}
    </Tag>
  )
}

type SectionHeaderProps = {
  heading: string
  intro?: string | null
  /** `center` solo para secciones tipo manifiesto. */
  align?: 'start' | 'center'
  headingId?: string
  className?: string
  /** Nivel semántico. Solo hay un h1 por página y lo pone el hero. */
  level?: 'h2' | 'h3'
}

/**
 * Cabecera de sección: titular y, opcionalmente, introducción DEBAJO.
 *
 * **No existe eyebrow.** La etiqueta pequeña en mayúsculas encima del titular
 * está prohibida por el piso de calidad, y no hay brief que la recupere: el
 * titular carga su propio peso y la posición de la sección en la página ya la
 * categoriza. Antes había una en casi cada sección, que es justo el ritmo
 * repetido que delata una plantilla.
 *
 * Intencionalmente NO existe una variante "titular a la izquierda / párrafo
 * explicativo a la derecha". Ese split-header está prohibido en DESIGN.md: es
 * uno de los patrones más reconocibles de página generada, y parte el foco de
 * la sección en dos mensajes.
 */
export function SectionHeader({
  heading,
  intro,
  align = 'start',
  headingId,
  className,
  level = 'h2',
}: SectionHeaderProps) {
  const Heading = level

  return (
    <Reveal
      className={cn(
        'flex max-w-2xl flex-col gap-4',
        align === 'center' && 'mx-auto items-center text-center',
        /*
          Sin introducción, la cabecera cede parte del hueco que la separa del
          contenido. Quien la usa aplica `mt-14` pensando en titular + párrafo;
          cuando solo hay titular, ese margen sumaba más de 100px de vacío bajo
          una sola línea de texto. Se resta desde aquí para no tener que
          condicionar el margen en cada una de las secciones que la consumen.
        */
        !intro && '[&+*]:!mt-8 md:[&+*]:!mt-10',
        className,
      )}
    >
      <Heading id={headingId} className="text-display-md text-[var(--text-primary)]">
        {heading}
      </Heading>
      {intro ? (
        <p className="text-lead max-w-[60ch] text-[var(--text-secondary)]">{intro}</p>
      ) : null}
    </Reveal>
  )
}
