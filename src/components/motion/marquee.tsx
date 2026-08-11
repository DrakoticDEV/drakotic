'use client'

import type { ReactNode } from 'react'
import { usePrefersReducedMotion } from '@/hooks/use-hydrated'
import { cn } from '@/lib/utils'

/**
 * Marquesina horizontal en bucle. Máximo una por página (DESIGN.md).
 *
 * El contenido se duplica y el track se desplaza -50%: al llegar, la segunda
 * copia está exactamente donde estaba la primera, así que el bucle no tiene
 * salto. La copia duplicada va con `aria-hidden` para que un lector de pantalla
 * no lea la lista dos veces.
 *
 * La animación es CSS y no JS: un bucle infinito en el hilo principal gasta
 * batería sin ninguna ventaja. Con reduced-motion se convierte en una lista
 * desplazable a mano.
 */
export function Marquee({
  children,
  className,
  speed = 42,
  pauseOnHover = true,
}: {
  children: ReactNode
  className?: string
  /** Segundos por ciclo completo. Más alto = más lento. */
  speed?: number
  pauseOnHover?: boolean
}) {
  const reduce = usePrefersReducedMotion()

  if (reduce) {
    return (
      <div className={cn('flex gap-12 overflow-x-auto pb-2', className)}>
        <div className="flex shrink-0 items-center gap-12">{children}</div>
      </div>
    )
  }

  return (
    <div className={cn('marquee-mask group relative overflow-hidden', className)}>
      <div
        className={cn(
          'flex w-max animate-[marquee_var(--marquee-duration)_linear_infinite] items-center',
          pauseOnHover && 'group-hover:[animation-play-state:paused]',
        )}
        style={{ '--marquee-duration': `${speed}s` } as React.CSSProperties}
      >
        <div className="flex shrink-0 items-center gap-12 pr-12">{children}</div>
        <div className="flex shrink-0 items-center gap-12 pr-12" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  )
}
