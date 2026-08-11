'use client'

import { useEffect } from 'react'
import { Button, ButtonLink } from '@/components/ui/button'
import { SITE } from '@/lib/site'

/**
 * Límite de error del sitio.
 *
 * Deliberadamente NO muestra el mensaje técnico al visitante: un stack trace de
 * Postgres no le sirve y puede filtrar detalles de infraestructura. El error va
 * a la consola del servidor, y al usuario se le dan dos salidas reales
 * (reintentar y contactar).
 */
export default function SiteError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('[site] Error no controlado:', error)
  }, [error])

  return (
    <div className="container-page flex min-h-[70dvh] flex-col justify-center py-20">
      <p className="font-mono text-sm text-[var(--accent-text)]">Algo se rompió</p>
      <h1 className="text-display-md mt-4 max-w-2xl text-[var(--text-primary)]">
        No pudimos cargar esta página
      </h1>
      <p className="text-lead mt-4 max-w-[48ch] text-[var(--text-secondary)]">
        Es un problema nuestro, no tuyo. Puedes intentarlo de nuevo o escribirnos y lo resolvemos.
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        <Button size="lg" onClick={reset}>
          Intentar de nuevo
        </Button>
        <ButtonLink href={`mailto:${SITE.contact.email}`} variant="secondary" size="lg">
          Escribir a {SITE.contact.email}
        </ButtonLink>
      </div>

      {/* El digest sí se muestra: es un identificador opaco que le permite al
          equipo encontrar el error exacto en los logs si el usuario lo reporta. */}
      {error.digest ? (
        <p className="mt-10 font-mono text-xs text-[var(--text-tertiary)]">
          Referencia: {error.digest}
        </p>
      ) : null}
    </div>
  )
}
