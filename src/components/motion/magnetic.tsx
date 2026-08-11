'use client'

import { useRef, type ReactNode } from 'react'
import { usePrefersReducedMotion } from '@/hooks/use-hydrated'

/**
 * Hover magnético: el elemento sigue ligeramente al puntero.
 *
 * ── Por qué no usa Framer Motion ──────────────────────────────────────────
 *
 * Este componente envuelve el CTA primario del hero y de los bloques de
 * llamada a la acción, es decir aparece en casi todas las páginas del sitio.
 * Con `useSpring` de Motion, la librería entera entraba en el chunk compartido
 * global por un desplazamiento de pointer de unos pocos píxeles.
 *
 * La versión actual escribe el `transform` directamente en el nodo y deja el
 * suavizado a una transición CSS. Es interrumpible por definición —una
 * transición CSS se reorienta a mitad de camino hacia el nuevo valor— que era
 * la razón real para querer un spring aquí.
 *
 * Framer Motion sigue en el proyecto para lo que CSS no puede hacer:
 * interpolación numérica (`Counter`), animación a altura automática con salida
 * (`AnnouncementBar`) y entradas/salidas coordinadas del formulario. Ninguno de
 * esos está en el camino crítico del primer pintado.
 *
 * ── Detalles ─────────────────────────────────────────────────────────────
 *
 * - Solo se activa con puntero de ratón: en táctil no hay hover y el efecto se
 *   quedaría enganchado tras el primer toque.
 * - El estilo se escribe con `requestAnimationFrame`, nunca con `useState`: el
 *   puntero emite decenas de eventos por segundo y cada uno provocaría un
 *   render de React.
 * - Con `prefers-reduced-motion` se devuelve un `div` inerte.
 */
export function Magnetic({
  children,
  strength = 0.25,
  className,
}: {
  children: ReactNode
  /** Fracción de la distancia al centro que se recorre. 0.25 = discreto. */
  strength?: number
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const frame = useRef(0)
  const reduce = usePrefersReducedMotion()

  if (reduce) {
    return <div className={className}>{children}</div>
  }

  const move = (x: number, y: number) => {
    if (frame.current) cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(() => {
      frame.current = 0
      const node = ref.current
      if (node) node.style.transform = `translate3d(${x}px, ${y}px, 0)`
    })
  }

  return (
    <div
      ref={ref}
      className={className}
      // 180ms es el punto donde el seguimiento se siente inmediato pero no
      // nervioso; equivale al spring stiffness 400 / damping 32 anterior.
      style={{ transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)', willChange: 'transform' }}
      onPointerMove={(event) => {
        if (event.pointerType !== 'mouse') return
        const node = ref.current
        if (!node) return
        const rect = node.getBoundingClientRect()
        move(
          (event.clientX - (rect.left + rect.width / 2)) * strength,
          (event.clientY - (rect.top + rect.height / 2)) * strength,
        )
      }}
      onPointerLeave={() => move(0, 0)}
    >
      {children}
    </div>
  )
}
