import type { Metadata } from 'next'
import { Suspense } from 'react'
import { PageHeader } from '@/components/layout/page-header'
import { Reveal } from '@/components/motion/reveal'
import { Section } from '@/components/ui/section'
import { ProjectGridSkeleton } from '@/components/ui/skeleton'
import { ProjectCard } from '@/features/shared/cards'
import { getPageHeader, getProjects, getSettings } from '@/lib/queries'
import { breadcrumbsFor, buildMetadata } from '@/lib/seo'
import { ROUTES } from '@/lib/site'
import { cn } from '@/lib/utils'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings().catch(() => null)

  return buildMetadata({
    fallbackTitle: 'Portafolio',
    fallbackDescription:
      'Casos de estudio de plataformas turísticas, aplicaciones móviles y automatizaciones con IA construidas por Drakotic en Tolima y Colombia.',
    path: ROUTES.portfolio,
    settings,
  })
}

export default async function PortfolioPage() {
  // Titular y bajada editables desde el panel. El respaldo mantiene la
  // página con contenido si el documento no existe todavía.
  const cabecera = await getPageHeader('portafolio', {
    title: 'Proyectos que están funcionando en producción',
    intro: 'Cada caso cuenta el problema del cliente, qué construimos y qué cambió después.',
  })

  return (
    <>
      <PageHeader
        scene="portfolio"
        title={cabecera.title}
        intro={cabecera.intro}
        breadcrumbs={breadcrumbsFor({ name: 'Portafolio', href: ROUTES.portfolio })}
      />

      <Section>
        {/*
          Suspense con un skeleton que replica la forma exacta de la rejilla.
          Mientras la consulta a Supabase responde, el layout ya está reservado,
          así que el contenido real no provoca salto (CLS ≈ 0).
        */}
        <Suspense fallback={<ProjectGridSkeleton count={6} />}>
          <ProjectGrid />
        </Suspense>
      </Section>
    </>
  )
}

async function ProjectGrid() {
  const projects = await getProjects({ limit: 60 })

  if (projects.length === 0) {
    return (
      <div className="rounded-card border border-dashed border-[var(--border-default)] px-6 py-16 text-center">
        <p className="font-display text-lg text-[var(--text-primary)]">
          Todavía no hay proyectos publicados
        </p>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          En cuanto se publique el primer caso de estudio aparecerá aquí.
        </p>
      </div>
    )
  }

  const [lead, ...rest] = projects

  return (
    <>
      {/*
        ── El primer proyecto va destacado ─────────────────────────────────

        Antes eran 14 tarjetas del mismo tamaño en una rejilla plana de tres. La
        página con más fotografía real del sitio no tenía ninguna jerarquía: el
        proyecto más importante pesaba igual que el decimocuarto.

        El primero —el más reciente, o el destacado si lo hay— ocupa dos tercios
        con la variante `featured`, que da más alto a la imagen. Es el mismo
        movimiento que ya usa la vitrina de la portada.
      */}
      {lead ? (
        <Reveal className="mb-6">
          <div className="lg:w-2/3">
            <ProjectCard project={lead} featured priority headingLevel="h2" />
          </div>
        </Reveal>
      ) : null}

      {/*
        ── Composición desfasada ───────────────────────────────────────────

        El cuarto movimiento de DESIGN.md: las tarjetas no comparten línea base.
        El patrón se repite cada tres, así que con cualquier número de proyectos
        la composición sigue equilibrada, y el desfase solo existe desde `lg` —
        en móvil una columna desfasada es espacio perdido.

        Faltaba justo aquí, aunque la vitrina de la portada sí lo aplicaba.
      */}
      <ul className="grid items-start gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((project, index) => (
          <Reveal
            as="li"
            key={project.id}
            // El stagger se corta a los 4 primeros: con 14 proyectos, un retardo
            // acumulativo dejaría el último apareciendo casi un segundo después.
            delay={Math.min(index, 3) * 0.06}
            className={cn(
              index % 3 === 1 && 'lg:mt-12',
              index % 3 === 2 && 'lg:mt-5',
            )}
          >
            <ProjectCard
              project={project}
              // En el índice, las tarjetas son el contenido de primer nivel bajo
              // el h1: con h3 la página saltaba un nivel de encabezado.
              headingLevel="h2"
              // Las dos siguientes siguen cerca del primer viewport: cargan sin
              // lazy para que el LCP no espere al observer.
              priority={index < 2}
            />
          </Reveal>
        ))}
      </ul>
    </>
  )
}
