import Link from 'next/link'
import { ButtonLink } from '@/components/ui/button'
import { ROUTES } from '@/lib/site'

/**
 * 404.
 *
 * No es una página vacía con un enlace a inicio: ofrece las rutas que la gente
 * realmente busca. La mayoría de los 404 de este sitio vendrán de URLs de
 * WordPress no cubiertas por los redirects de next.config.ts.
 */
export default function NotFound() {
  const links = [
    { href: ROUTES.services, label: 'Servicios', description: 'Qué hacemos y qué incluye cada línea' },
    { href: ROUTES.portfolio, label: 'Portafolio', description: 'Casos de estudio en producción' },
    { href: ROUTES.blog, label: 'Blog', description: 'Notas técnicas del equipo' },
    { href: ROUTES.contact, label: 'Contacto', description: 'Hablemos de tu proyecto' },
  ]

  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="bg-grid absolute inset-0" />
        <div className="absolute -top-32 left-1/2 h-80 w-[40rem] -translate-x-1/2 rounded-full bg-[var(--accent)] opacity-[0.09] blur-[110px]" />
      </div>

      <div className="container-page relative flex min-h-[70dvh] flex-col justify-center py-20">
        <p className="font-mono text-sm text-[var(--accent-text)]">Error 404</p>
        <h1 className="text-display-lg mt-4 max-w-2xl text-[var(--text-primary)]">
          Esta página no existe
        </h1>
        <p className="text-lead mt-4 max-w-[48ch] text-[var(--text-secondary)]">
          Puede que el enlace esté roto o que la página haya cambiado de dirección en el rediseño
          del sitio.
        </p>

        <div className="mt-8">
          <ButtonLink href={ROUTES.home} size="lg">
            Volver al inicio
          </ButtonLink>
        </div>

        <nav
          className="mt-16 grid gap-px overflow-hidden rounded-card border border-[var(--border-subtle)] bg-[var(--border-subtle)] sm:grid-cols-2"
          aria-label="Secciones principales"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              prefetch={false}
              className="group bg-[var(--surface-base)] p-5 transition-colors duration-200 hover:bg-[var(--surface-raised)]"
            >
              <span className="block font-display font-semibold tracking-tight text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-text)]">
                {link.label}
              </span>
              <span className="mt-1 block text-sm text-[var(--text-tertiary)]">
                {link.description}
              </span>
            </Link>
          ))}
        </nav>
      </div>
    </div>
  )
}
