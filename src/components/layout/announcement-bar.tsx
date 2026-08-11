'use client'

import { ArrowRight, X } from '@phosphor-icons/react/dist/ssr'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import Link from 'next/link'
import { useState } from 'react'
import { useHydrated } from '@/hooks/use-hydrated'
import { EASE } from '@/lib/motion'
import { cn } from '@/lib/utils'

type Props = {
  id: string
  message: string
  variant: 'neutral' | 'brand' | 'ember'
  dismissible: boolean
  href?: string | null
  linkLabel?: string | null
  newTab?: boolean
}

/**
 * Banda de anuncio.
 *
 * El estado de "cerrado" se guarda en localStorage con la clave del banner: si
 * el editor publica un banner distinto, vuelve a mostrarse. Guardar solo un
 * booleano genérico haría que quien cerró el banner de marzo no viera nunca
 * más ninguno.
 *
 * Arranca oculto y aparece tras leer localStorage. Renderizarlo primero y
 * ocultarlo después provocaría que el header salte en cada carga para quien ya
 * lo cerró.
 */
export function AnnouncementBar({
  id,
  message,
  variant,
  dismissible,
  href,
  linkLabel,
  newTab,
}: Props) {
  const reduce = useReducedMotion()
  const hydrated = useHydrated()
  const storageKey = `drakotic:banner-dismissed:${id}`

  /** Solo cambia cuando el visitante pulsa la X en esta sesión. */
  const [dismissedNow, setDismissedNow] = useState(false)

  /**
   * La visibilidad se DERIVA, no se guarda en estado sincronizado por un efecto.
   *
   * En el servidor y en el primer render `hydrated` es false, así que el banner
   * no se pinta. Tras hidratar se lee localStorage una sola vez durante el
   * render. Así no hay parpadeo para quien ya lo cerró ni setState en efecto.
   */
  const previouslyDismissed = (() => {
    if (!hydrated || !dismissible) return false
    try {
      return window.localStorage.getItem(storageKey) === '1'
    } catch {
      // Modo privado o storage bloqueado: se muestra igual.
      return false
    }
  })()

  const visible = hydrated && !previouslyDismissed && !dismissedNow

  const dismiss = () => {
    setDismissedNow(true)
    try {
      window.localStorage.setItem(storageKey, '1')
    } catch {
      /* Sin persistencia se volverá a mostrar en la próxima visita. Aceptable. */
    }
  }

  return (
    <AnimatePresence initial={false}>
      {visible ? (
        <motion.div
          initial={reduce ? false : { height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.3, ease: EASE.inOut }}
          className="overflow-hidden"
        >
          <div
            className={cn(
              'relative flex items-center justify-center gap-3 px-12 py-2.5 text-center text-sm',
              variant === 'neutral' &&
                'bg-[var(--surface-overlay)] text-[var(--text-secondary)]',
              variant === 'brand' && 'bg-[var(--accent)] text-[var(--text-onbrand)]',
              // Texto casi negro sobre ember: el naranja de marca con texto
              // blanco no llega a 4.5:1.
              variant === 'ember' && 'bg-ember-500 text-ink-1000',
            )}
            role="region"
            aria-label="Anuncio"
          >
            <p className="font-medium">{message}</p>

            {href ? (
              /^(https?:)?\/\//.test(href) ? (
                <a
                  href={href}
                  target={newTab ? '_blank' : undefined}
                  rel={newTab ? 'noopener noreferrer' : undefined}
                  className="group inline-flex shrink-0 items-center gap-1 font-semibold underline-offset-4 hover:underline"
                >
                  {linkLabel || 'Ver más'}
                  <ArrowRight
                    className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </a>
              ) : (
                <Link
                  href={href}
                  className="group inline-flex shrink-0 items-center gap-1 font-semibold underline-offset-4 hover:underline"
                >
                  {linkLabel || 'Ver más'}
                  <ArrowRight
                    className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              )
            ) : null}

            {dismissible ? (
              <button
                type="button"
                onClick={dismiss}
                className="absolute top-1/2 right-3 grid size-7 -translate-y-1/2 place-items-center rounded-full opacity-60 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
                aria-label="Cerrar anuncio"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
