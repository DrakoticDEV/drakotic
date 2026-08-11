import { CaretRight } from '@phosphor-icons/react/dist/ssr'
import Link from 'next/link'
import { JsonLd, breadcrumbSchema } from '@/components/seo/json-ld'
import type { Breadcrumb } from '@/lib/seo'
import { cn } from '@/lib/utils'

/**
 * Migas de pan visibles + su JSON-LD, emitidos juntos.
 *
 * Mantenerlos en el mismo componente es intencional: si están separados, uno de
 * los dos se desincroniza en el primer refactor y Google reporta un
 * BreadcrumbList que no coincide con la página.
 *
 * El último elemento no es un enlace (ya estás ahí) y lleva `aria-current`.
 */
export function Breadcrumbs({ items, className }: { items: Breadcrumb[]; className?: string }) {
  if (items.length <= 1) return null

  return (
    <>
      <nav aria-label="Ruta de navegación" className={cn('mb-8', className)}>
        <ol className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-tertiary)]">
          {items.map((item, index) => {
            const isLast = index === items.length - 1
            return (
              <li key={item.href} className="flex items-center gap-1.5">
                {isLast ? (
                  <span aria-current="page" className="text-[var(--text-secondary)]">
                    {item.name}
                  </span>
                ) : (
                  <>
                    <Link
                      href={item.href}
                      className="transition-colors duration-150 hover:text-[var(--text-primary)]"
                    >
                      {item.name}
                    </Link>
                    <CaretRight className="size-3 opacity-50" aria-hidden="true" />
                  </>
                )}
              </li>
            )
          })}
        </ol>
      </nav>

      <JsonLd data={breadcrumbSchema(items)} />
    </>
  )
}
