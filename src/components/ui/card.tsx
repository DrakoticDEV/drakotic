import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * Superficie de contenido.
 *
 * ── Por defecto NO tiene chrome ────────────────────────────────────────────
 *
 * Antes toda tarjeta era un rectángulo con borde de 1px y fondo elevado, y la
 * página entera se leía como una rejilla de cajas iguales — el contenedor
 * perezoso que el piso de calidad señala como estructura de página.
 *
 * Ahora el contenido se agrupa por espacio y por la imagen: la fotografía va con
 * radio generoso y el texto se apoya debajo, sin caja. Es el movimiento de
 * Floria y es el que hace que la imagen mande.
 *
 * `chrome` existe para los pocos casos donde la caja sí comunica algo: una
 * tarjeta de precio que hay que comparar contra sus vecinas, un panel de
 * formulario. Nunca como estructura de página.
 */
export function Card({
  children,
  className,
  interactive = false,
  chrome = false,
  as: Tag = 'div',
}: {
  children: ReactNode
  className?: string
  /** Hover de elevación. Solo cuando TODA la tarjeta es un enlace. */
  interactive?: boolean
  /** Borde y fondo. Solo cuando la caja comunica jerarquía real. */
  chrome?: boolean
  as?: 'div' | 'article' | 'li'
}) {
  return (
    <Tag
      className={cn(
        'relative',
        chrome && 'rounded-card border border-[var(--border-subtle)] bg-[var(--surface-raised)]',
        interactive && 'group transition-transform duration-500 ease-out hover:-translate-y-1',
        className,
      )}
    >
      {children}
    </Tag>
  )
}

/**
 * Cuerpo de texto de una tarjeta.
 *
 * Sin `chrome` el padding horizontal es cero: el texto se alinea con el borde
 * izquierdo de la imagen, no con un padding interior. Esa alineación es lo que
 * hace que se lea como una sola pieza en lugar de texto metido en una caja.
 */
export function CardBody({
  children,
  className,
  inset = false,
}: {
  children: ReactNode
  className?: string
  /** `true` dentro de una tarjeta con chrome. */
  inset?: boolean
}) {
  return <div className={cn(inset ? 'p-6' : 'pt-5', className)}>{children}</div>
}

export function CardTitle({
  children,
  className,
  as: Tag = 'h3',
}: {
  children: ReactNode
  className?: string
  as?: 'h2' | 'h3' | 'h4'
}) {
  return (
    <Tag
      className={cn(
        'font-display text-lg leading-snug font-semibold tracking-tight text-[var(--text-primary)]',
        className,
      )}
    >
      {children}
    </Tag>
  )
}

export function CardText({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn('text-sm leading-relaxed text-[var(--text-secondary)]', className)}>
      {children}
    </p>
  )
}
