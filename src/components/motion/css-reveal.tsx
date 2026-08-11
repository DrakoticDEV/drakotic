import type { CSSProperties, ElementType, ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * Reveal de entrada en CSS puro. **No es un client component.**
 *
 * Existe por una razón medible: el `<Reveal>` basado en Motion mantiene el
 * elemento en `opacity: 0` hasta que React hidrata y Motion arranca. Para
 * contenido por debajo del pliegue eso da igual — cuando el usuario llega,
 * hace rato que hidrató. Para el hero es un problema grave: en móvil con CPU
 * limitada, el titular tardaba más de 4 s en hacerse visible y el LCP se
 * desplomaba (75 de Performance). Además, si el JS falla, el hero nunca
 * aparece.
 *
 * Esta versión anima con `@keyframes` y `animation-fill-mode: both`, así que la
 * animación empieza en el primer pintado, sin esperar a nada, y no envía ni un
 * byte de JavaScript.
 *
 * Regla del proyecto: **primer viewport → CssReveal. Debajo del pliegue →
 * Reveal (Motion, con whileInView).**
 *
 * `prefers-reduced-motion` ya está cubierto en globals.css, que anula toda
 * animación; con `fill-mode: both` el elemento queda en su estado final y
 * visible.
 */
export function CssReveal({
  children,
  className,
  /** Segundos. Se mantiene por debajo de 0.4 s en total, como el resto del motion. */
  delay = 0,
  direction = 'up',
  as: Tag = 'div',
  style,
}: {
  children: ReactNode
  className?: string
  delay?: number
  direction?: 'up' | 'left'
  as?: ElementType
  style?: CSSProperties
}) {
  return (
    <Tag
      className={cn(direction === 'left' ? 'reveal-css-left' : 'reveal-css', className)}
      style={{ '--reveal-delay': `${delay}s`, ...style } as CSSProperties}
    >
      {children}
    </Tag>
  )
}
