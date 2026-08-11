'use client'

import type { CSSProperties, ElementType, ReactNode } from 'react'
import { useEffect, useRef, useState } from 'react'
import { usePrefersReducedMotion } from '@/hooks/use-hydrated'
import { cn } from '@/lib/utils'

/**
 * Reveal al entrar en viewport.
 *
 * ── Por qué NO usa Framer Motion ──────────────────────────────────────────
 *
 * Estas primitivas aparecen unas 25 veces por página. Con Motion, cada
 * instancia arrastra el runtime completo de la librería al bundle inicial: la
 * home pesaba 542 KB y el LCP en móvil se quedaba en 4.9 s (Performance 80).
 *
 * Este componente hace exactamente lo mismo — opacidad + desplazamiento de
 * 18 px con la curva del design system — con un IntersectionObserver y un
 * atributo `data-reveal`. La transición vive en CSS (globals.css). Coste: ~1 KB
 * en total, y la animación la ejecuta el compositor.
 *
 * Framer Motion sigue usándose donde aporta algo que CSS no puede dar:
 * `Magnetic` (física de puntero interrumpible), `Counter` (interpolación
 * numérica) y las transiciones del formulario. Ahí son pocos componentes y
 * ninguno bloquea el primer pintado.
 *
 * ── Accesibilidad ────────────────────────────────────────────────────────
 *
 * - Sin JavaScript: `@media (scripting: none)` deja el contenido visible.
 * - Sin IntersectionObserver: se revela de inmediato en el efecto.
 * - `prefers-reduced-motion`: se revela sin esperar al scroll y globals.css
 *   anula la transición, así que aparece sin movimiento.
 */

type Direction = 'up' | 'left'

function useRevealed(options: { amount: number; margin: string }) {
  const ref = useRef<HTMLElement | null>(null)
  const [inView, setInView] = useState(false)
  const reduce = usePrefersReducedMotion()

  // Con movimiento reducido el contenido se muestra sin esperar al scroll. Se
  // deriva del hook durante el render en lugar de sincronizarlo con un efecto.
  const revealed = reduce || inView

  useEffect(() => {
    const node = ref.current
    if (!node || revealed) return

    if (typeof IntersectionObserver === 'undefined') {
      // Navegador sin soporte: se revela en el siguiente tick para no dejar el
      // contenido invisible.
      const timer = setTimeout(() => setInView(true), 0)
      return () => clearTimeout(timer)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setInView(true)
            // `once`: se desconecta al primer disparo. Sin esto, el observer
            // sigue vivo durante toda la sesión por cada elemento de la página.
            observer.disconnect()
          }
        }
      },
      { threshold: options.amount, rootMargin: options.margin },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [revealed, options.amount, options.margin])

  return { ref, revealed }
}

type RevealProps = {
  children: ReactNode
  className?: string
  direction?: Direction
  /** Segundos. Se mantiene por debajo de 0.4 s acumulado. */
  delay?: number
  /** `early` dispara antes: para bloques altos que llenan el viewport. */
  threshold?: 'default' | 'early'
  as?: ElementType
}

export function Reveal({
  children,
  className,
  direction = 'up',
  delay = 0,
  threshold = 'default',
  as: Tag = 'div',
}: RevealProps) {
  const { ref, revealed } = useRevealed(
    threshold === 'early'
      ? { amount: 0.05, margin: '0px 0px -10% 0px' }
      : { amount: 0.25, margin: '0px' },
  )

  return (
    <Tag
      ref={ref}
      className={className}
      data-reveal={revealed ? 'in' : direction === 'left' ? 'left' : ''}
      style={{ '--reveal-delay': `${delay}s` } as CSSProperties}
    >
      {children}
    </Tag>
  )
}

type StaggerProps = {
  children: ReactNode
  className?: string
  /** Segundos entre hijos. 0.06 es el valor calibrado del design system. */
  stagger?: number
  delay?: number
  as?: ElementType
}

/**
 * Contenedor de stagger.
 *
 * Un solo observer para todo el grupo, no uno por hijo: con 14 tarjetas en el
 * portafolio, eso son 14 observers menos. El retardo se reparte por índice a
 * través de una variable CSS.
 */
export function Stagger({
  children,
  className,
  stagger = 0.06,
  delay = 0,
  as: Tag = 'div',
}: StaggerProps) {
  const { ref, revealed } = useRevealed({ amount: 0.15, margin: '0px' })

  return (
    <Tag
      ref={ref}
      className={cn('group/stagger', className)}
      data-stagger={revealed ? 'in' : ''}
      style={
        {
          '--stagger-step': `${stagger}s`,
          '--stagger-delay': `${delay}s`,
        } as CSSProperties
      }
    >
      {children}
    </Tag>
  )
}

/**
 * Hijo de <Stagger>. Su retardo sale de la posición que ocupa, calculada por
 * CSS con `--stagger-index`.
 *
 * El tope de 8 posiciones es intencional: con 14 elementos, un retardo
 * acumulativo dejaría el último apareciendo casi un segundo después, y eso se
 * percibe como lentitud, no como coreografía.
 */
export function StaggerItem({
  children,
  className,
  index = 0,
  as: Tag = 'div',
  style,
}: {
  children: ReactNode
  className?: string
  index?: number
  as?: ElementType
  style?: CSSProperties
}) {
  return (
    <Tag
      className={cn('stagger-item', className)}
      style={{ '--stagger-index': Math.min(index, 8), ...style } as CSSProperties}
    >
      {children}
    </Tag>
  )
}
