import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

type BadgeProps = {
  children: ReactNode
  className?: string
  variant?: 'neutral' | 'brand' | 'ember' | 'outline'
}

/**
 * Badge. Radio pill, coherente con los botones (DESIGN.md §Forma).
 *
 * La variante `ember` es el único uso del naranja de marca fuera del logo, y
 * el design system limita a uno por página.
 */
export function Badge({ children, className, variant = 'neutral' }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap',
        variant === 'neutral' &&
          'bg-[var(--surface-overlay)] text-[var(--text-secondary)]',
        variant === 'brand' && 'bg-[var(--accent-soft)] text-[var(--accent-text)]',
        variant === 'ember' && 'bg-ember-500/12 text-ember-400',
        variant === 'outline' &&
          'border border-[var(--border-default)] text-[var(--text-secondary)]',
        className,
      )}
    >
      {children}
    </span>
  )
}

/**
 * Etiqueta de tecnología en tipografía mono.
 *
 * Sin porcentaje ni barra de progreso: el sitio anterior mostraba "Docker 100%",
 * "Python 100%", y una barra al 100% en cuatro tecnologías distintas resta
 * credibilidad en lugar de sumarla.
 */
export function TechTag({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-input border border-[var(--border-subtle)] bg-[var(--surface-overlay)] px-2.5 py-1 font-mono text-xs text-[var(--text-secondary)]">
      {children}
    </span>
  )
}
