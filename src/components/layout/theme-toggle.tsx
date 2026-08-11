'use client'

import { Moon, Sun } from '@phosphor-icons/react/dist/ssr'
import { useTheme } from 'next-themes'
import { useHydrated } from '@/hooks/use-hydrated'
import { cn } from '@/lib/utils'

/**
 * Interruptor de tema.
 *
 * `mounted` evita el desajuste de hidratación: en el servidor no se sabe qué
 * tema tiene el visitante —puede venir de su preferencia de sistema o de una
 * elección guardada—, así que hasta montar se renderiza el botón con los dos
 * iconos ocultos, reservando su tamaño exacto. Sin ese hueco reservado, el
 * header salta cuando aparece el botón.
 *
 * Se usa `resolvedTheme` y no `theme`: con `defaultTheme="system"`, `theme` vale
 * literalmente `"system"` y no diría si lo que se está viendo es claro u oscuro.
 * `resolvedTheme` sí. Al pulsar se fija un tema concreto, que es lo que el
 * visitante espera de un interruptor.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme()
  const mounted = useHydrated()

  const isDark = resolvedTheme === 'dark'

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className={cn(
        'relative grid size-9 place-items-center rounded-full',
        'text-[var(--text-secondary)] transition-colors duration-150',
        'hover:bg-[var(--surface-overlay)] hover:text-[var(--text-primary)]',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-ring)]',
        className,
      )}
      aria-label={mounted ? (isDark ? 'Activar tema claro' : 'Activar tema oscuro') : 'Cambiar tema'}
    >
      {mounted ? (
        isDark ? (
          <Sun className="size-[18px]" aria-hidden="true" />
        ) : (
          <Moon className="size-[18px]" aria-hidden="true" />
        )
      ) : null}
    </button>
  )
}
