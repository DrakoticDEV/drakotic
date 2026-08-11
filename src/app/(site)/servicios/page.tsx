import { ArrowUpRight } from '@phosphor-icons/react/dist/ssr'
import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHeader } from '@/components/layout/page-header'
import { Reveal } from '@/components/motion/reveal'
import { TechTag } from '@/components/ui/badge'
import { Icon } from '@/components/ui/icon'
import { Section } from '@/components/ui/section'
import { JsonLd, serviceSchema } from '@/components/seo/json-ld'
import { getPageHeader, getServices, getSettings } from '@/lib/queries'
import { breadcrumbsFor, buildMetadata } from '@/lib/seo'
import { ROUTES } from '@/lib/site'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings().catch(() => null)

  return buildMetadata({
    fallbackTitle: 'Servicios',
    fallbackDescription:
      'Desarrollo web, aplicaciones móviles, automatización con inteligencia artificial y marketing digital para empresas de Colombia.',
    path: ROUTES.services,
    settings,
  })
}

export default async function ServicesPage() {
  // Titular y bajada editables desde el panel. El respaldo mantiene la
  // página con contenido si el documento no existe todavía.
  const cabecera = await getPageHeader('servicios', {
    title: 'Tecnología que resuelve problemas concretos de tu empresa',
    intro: 'Cuatro líneas de trabajo. Cada una con entregables definidos, plazos claros y acompañamiento después del lanzamiento.',
  })

  const services = await getServices()

  return (
    <>
      <PageHeader
        scene="services"
        title={cabecera.title}
        intro={cabecera.intro}
        breadcrumbs={breadcrumbsFor({ name: 'Servicios', href: ROUTES.services })}
      />

      {/*
        ── Filas editoriales, no rejilla de tarjetas ───────────────────────

        Antes eran cinco tarjetas idénticas de icono + título + texto en una
        rejilla de tres columnas. Dos problemas medibles, no de gusto:

        1. **Dejaba una celda hueca.** Cinco elementos en tres columnas = un
           agujero en la segunda fila. DESIGN.md lo prohíbe explícitamente.
        2. **Es el patrón que el piso de calidad veta como estructura de
           página**: cuando todo son cajas iguales, ninguna comunica nada.

        A ancho completo no puede haber huecos con ningún número de servicios, y
        cada fila tiene sitio para los entregables reales del CMS — que es
        información que el visitante quiere («¿qué me llevo exactamente?») y que
        en la tarjeta no cabía.
      */}
      <Section>
        <ul className="border-t border-[var(--border-default)]">
          {services.map((service, index) => {
            // Cuatro entregables: son el gancho, no la lista completa. La
            // página del servicio tiene todos.
            const deliverables = (service.deliverables ?? []).slice(0, 4)

            return (
              <Reveal
                as="li"
                key={service.id}
                delay={Math.min(index * 0.06, 0.24)}
                className="border-b border-[var(--border-default)]"
              >
                <Link
                  href={ROUTES.service(service.slug)}
                  prefetch={false}
                  className="group grid gap-6 py-10 md:grid-cols-[1.1fr_1fr] md:gap-16 lg:py-12"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-3">
                      <Icon
                        name={service.icon}
                        size={22}
                        weight="duotone"
                        className="shrink-0 text-[var(--accent-text)]"
                      />
                      <h2 className="text-display-sm text-[var(--text-primary)] transition-colors duration-200 group-hover:text-[var(--accent-text)]">
                        {service.title}
                      </h2>
                    </div>
                    <p className="mt-3 max-w-[52ch] text-[var(--text-secondary)]">
                      {service.summary}
                    </p>
                  </div>

                  {/* `gap-5` en flujo natural y NO `justify-between`: con este
                      último el enlace se iba al fondo de la fila y quedaba
                      desconectado de las etiquetas, con un hueco en medio que
                      variaba según cuántas etiquetas tuviera cada servicio. */}
                  <div className="flex flex-col items-start gap-5">
                    {deliverables.length > 0 ? (
                      <ul className="flex flex-wrap gap-2">
                        {deliverables.map((item) => (
                          <li key={item.id ?? item.label}>
                            <TechTag>{item.label}</TechTag>
                          </li>
                        ))}
                      </ul>
                    ) : null}

                    <span className="inline-flex items-center gap-2 text-sm font-medium text-[var(--accent-text)]">
                      Ver el servicio
                      <ArrowUpRight
                        className="size-4 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </Link>
              </Reveal>
            )
          })}
        </ul>
      </Section>

      {/* Un nodo Service por servicio: cada uno puede aparecer por separado en
          los resultados de búsqueda. */}
      <JsonLd data={services.map((service) => serviceSchema(service))} />
    </>
  )
}
