import { CaretDown } from '@phosphor-icons/react/dist/ssr'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * Acordeón sobre `<details>` / `<summary>` nativos. **Server Component, 0 KB de
 * JavaScript.**
 *
 * La versión anterior usaba `@radix-ui/react-accordion`, que entraba en el
 * chunk compartido de todas las páginas (unos 20 KB comprimidos) por una
 * interacción que el navegador ya implementa.
 *
 * No es un recorte de calidad, es lo contrario: `<details>` trae de fábrica lo
 * que una implementación propia suele hacer mal —navegación por teclado, roles
 * ARIA, `aria-expanded` sincronizado, búsqueda del navegador dentro del
 * contenido cerrado (`hidden until-found`)— y además **funciona sin
 * JavaScript**, algo que ninguna librería de React puede ofrecer.
 *
 * `name` en los `<details>` da el comportamiento de "solo uno abierto a la vez"
 * de forma declarativa, sin estado.
 *
 * La animación de apertura usa `::details-content` (soportado en navegadores
 * recientes). Donde no está soportado, el panel se abre de golpe: exactamente el
 * comportamiento nativo, nunca contenido inaccesible.
 */
export function Accordion({
  children,
  className,
}: {
  children: ReactNode
  className?: string
  /** Se mantiene por compatibilidad con las llamadas existentes. */
  type?: 'single' | 'multiple'
}) {
  return (
    <div className={cn('divide-y divide-[var(--border-subtle)]', className)}>{children}</div>
  )
}

export function AccordionItem({
  value,
  question,
  children,
  /**
   * Los items que comparten `group` se excluyen entre sí (solo uno abierto).
   * Sin `group`, cada uno abre y cierra de forma independiente.
   */
  group,
}: {
  value: string
  question: string
  children: ReactNode
  group?: string
}) {
  return (
    <details className="accordion-item group" {...(group ? { name: group } : {})}>
      <summary
        className={cn(
          'flex w-full cursor-pointer items-start justify-between gap-6 py-5 text-left',
          'font-display text-base font-medium text-[var(--text-primary)] md:text-lg',
          'transition-colors duration-150 hover:text-[var(--accent-text)]',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-ring)]',
          // Oculta el triángulo por defecto del navegador en todos los motores.
          'list-none [&::-webkit-details-marker]:hidden [&::marker]:hidden',
        )}
        id={`faq-${value}`}
      >
        <span className="flex-1">{question}</span>
        <CaretDown
          className="mt-1 size-4 shrink-0 text-[var(--text-tertiary)] transition-transform duration-300 ease-out group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>

      <div className="max-w-[65ch] pr-8 pb-6">{children}</div>
    </details>
  )
}
