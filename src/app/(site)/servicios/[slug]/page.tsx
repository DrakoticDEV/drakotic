import { ArrowRight } from '@phosphor-icons/react/dist/ssr'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Breadcrumbs } from '@/components/layout/breadcrumbs'
import { Reveal, Stagger, StaggerItem } from '@/components/motion/reveal'
import { TechTag } from '@/components/ui/badge'
import { ButtonLink } from '@/components/ui/button'
import { RichText } from '@/components/ui/rich-text'
import { HeaderScene, SERVICE_SCENE } from '@/components/ui/header-scene'
import { Section } from '@/components/ui/section'
import { JsonLd, faqSchema, serviceSchema } from '@/components/seo/json-ld'
import { RenderBlocks } from '@/features/blocks/render-blocks'
import { PlanCard } from '@/features/blocks/structure'
import { ProjectCard } from '@/features/shared/cards'
import { getFaqs, getPlans, getProjects, getServiceBySlug, getServices, getSettings } from '@/lib/queries'
import { breadcrumbsFor, buildMetadata } from '@/lib/seo'
import { CTA, ROUTES } from '@/lib/site'

export const revalidate = 3600

export async function generateStaticParams() {
  const services = await getServices().catch(() => [])
  return services.map((service) => ({ slug: service.slug }))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const [service, settings] = await Promise.all([
    getServiceBySlug(slug),
    getSettings().catch(() => null),
  ])

  if (!service) return { title: 'Servicio no encontrado' }

  return buildMetadata({
    meta: service.meta,
    fallbackTitle: service.title,
    fallbackDescription: service.summary,
    fallbackImage: service.heroMedia,
    path: ROUTES.service(slug),
    settings,
  })
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params
  const service = await getServiceBySlug(slug)
  if (!service) notFound()

  // Todo lo dependiente del servicio se pide en paralelo: sin esto serían
  // tres consultas en cascada y el TTFB se triplicaría.
  const [plans, faqs, relatedProjects] = await Promise.all([
    getPlans({ serviceId: service.id }),
    getFaqs({ serviceId: service.id }),
    getProjects({ limit: 3 }),
  ])

  // `service.heroMedia` sigue usándose como imagen de Open Graph (arriba, en
  // `generateMetadata`). En el hero manda la escena, así que aquí no se resuelve.
  const projectsForService = relatedProjects.filter((project) =>
    (project.services ?? []).some((item) =>
      typeof item === 'object' ? item?.id === service.id : item === service.id,
    ),
  )
  const projects = projectsForService.length > 0 ? projectsForService : relatedProjects

  return (
    <>
      {/*
        ── Cabecera ────────────────────────────────────────────────────────

        Esta página era la única que no usaba la gramática del sitio: su hero
        vivía sobre el fondo base, sin franja oscura ni corte diagonal, y la foto
        arrancaba pegada al header porque el `pt-12` no contaba con la barra
        fija. Al lado de la portada y del detalle de portafolio se leía como otra
        plantilla.

        Ahora abre igual que el resto: `surface-invert` + `cut-bottom`, y el
        padding superior descuenta la altura del header.
      */}
      <section className="surface-invert cut-bottom relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="bg-grid absolute inset-0" />
          <div className="absolute -top-32 right-0 h-96 w-[42rem] rounded-full bg-[var(--accent)] opacity-[0.10] blur-[110px]" />
        </div>

        <div className="container-page relative pt-[calc(var(--header-h)+2rem)] pb-28 md:pb-36 lg:pb-44">
          <Breadcrumbs
            items={breadcrumbsFor(
              { name: 'Servicios', href: ROUTES.services },
              { name: service.title, href: ROUTES.service(slug) },
            )}
          />

          {/*
            Antes, sin imagen la rejilla se colapsaba a una columna y la mitad
            derecha quedaba vacía. Y eso era el caso NORMAL, no la excepción:
            cuatro de los cinco servicios no tienen `heroMedia` en el CMS.

            Ahora la derecha siempre tiene algo: la foto si existe, y si no la
            escena isométrica del servicio, con el mismo vocabulario de objetos
            que la escena de la portada.
          */}
          <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
            <div className="flex flex-col gap-5">
              <h1 className="text-display-lg text-[var(--text-primary)]">
                {service.heroHeading || service.title}
              </h1>
              <p className="text-lead max-w-[50ch] text-[var(--text-secondary)]">
                {service.heroSubheading || service.summary}
              </p>

              <div className="mt-2 flex flex-wrap gap-3">
                <ButtonLink href={ROUTES.contact} size="lg">
                  {CTA.contact}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </ButtonLink>
                {plans.length > 0 ? (
                  <ButtonLink href="#planes" variant="secondary" size="lg">
                    Ver planes
                  </ButtonLink>
                ) : null}
              </div>
            </div>

            {/*
              ── La escena manda sobre la fotografía ─────────────────────────

              Todos los servicios llevan escena, incluido el que tiene foto en el
              CMS. El motivo: cada escena está hecha para su servicio y está
              animada, mientras que la única foto asignada era una imagen de
              archivo genérica. Un escenario propio dice más de la línea de
              trabajo que una fotografía de stock.

              Para recuperar la foto en el hero de un servicio, basta invertir
              esta condición. La imagen sigue en el CMS, no se ha borrado.

              La escena va sin caja ni marco: es una pieza recortada sobre el
              violeta, no un rectángulo de contenido. Encerrarla en el
              `rounded-panel` la habría convertido en una tarjeta con un dibujo
              dentro.

              Se oculta por debajo de `md`: apilada bajo el titular en móvil solo
              alarga la cabecera antes de llegar a los botones.
            */}
            <HeaderScene
              variant={SERVICE_SCENE[service.slug] ?? 'services'}
              className="hidden h-auto w-full md:block"
            />
          </div>
        </div>
      </section>

      {/* ── Introducción y entregables ─────────────────────────────────────── */}
      {service.intro || service.deliverables?.length ? (
        <Section>
          <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:gap-16">
            {service.intro ? (
              <Reveal>
                <RichText data={service.intro} size="lg" />
              </Reveal>
            ) : null}

            {service.deliverables?.length ? (
              <Reveal delay={0.08}>
                <h2 className="text-label mb-6 font-mono uppercase text-[var(--text-tertiary)]">
                  Qué incluye
                </h2>
                {/*
                  Rejilla de 2 columnas en lugar de una lista con viñetas y
                  hairline por fila: el design system prohíbe la "hoja de
                  especificaciones" con borde en cada línea.
                */}
                <ul className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
                  {service.deliverables.map((item) => (
                    <li key={item.id ?? item.label}>
                      <p className="text-sm font-medium text-[var(--text-primary)]">{item.label}</p>
                      {item.detail ? (
                        <p className="mt-1 text-sm leading-relaxed text-[var(--text-tertiary)]">
                          {item.detail}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </Reveal>
            ) : null}
          </div>
        </Section>
      ) : null}

      {/* ── Tecnologías ────────────────────────────────────────────────────── */}
      {service.technologies?.length ? (
        <Section className="!pt-0">
          <Reveal className="border-t border-[var(--border-subtle)] pt-10">
            <h2 className="text-label mb-5 font-mono uppercase text-[var(--text-tertiary)]">
              Con qué lo construimos
            </h2>
            <ul className="flex flex-wrap gap-2">
              {service.technologies.map((tech) => (
                <li key={tech.id ?? tech.name}>
                  <TechTag>{tech.name}</TechTag>
                </li>
              ))}
            </ul>
          </Reveal>
        </Section>
      ) : null}

      {/* ── Bloques configurados en el CMS ─────────────────────────────────── */}
      <RenderBlocks blocks={service.layout} />

      {/* ── Planes ─────────────────────────────────────────────────────────── */}
      {plans.length > 0 ? (
        /*
          Franja violeta inclinada. Antes era `surface-raised`, que sobre el fondo
          base casi no se distingue: la sección de precios —la que más importa
          para decidir— no se separaba en nada del resto de la página.

          El padding extra compensa los dos cortes de `cut-band`.
        */
        <Section id="planes" className="surface-invert cut-band !py-28 md:!py-36">
          <Reveal className="max-w-2xl">
            <h2 className="text-display-md text-[var(--text-primary)]">Planes disponibles</h2>
            <p className="text-lead mt-4 text-[var(--text-secondary)]">
              Precios en pesos colombianos. Si ninguno encaja con lo que necesitas, lo cotizamos a
              medida.
            </p>
          </Reveal>

          <Stagger className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {plans.map((plan, index) => (
              <StaggerItem key={plan.id} index={index} className="h-full">
                <PlanCard plan={plan} />
              </StaggerItem>
            ))}
          </Stagger>
        </Section>
      ) : null}

      {/* ── Proyectos relacionados ─────────────────────────────────────────── */}
      {projects.length > 0 ? (
        <Section>
          <Reveal className="max-w-2xl">
            <h2 className="text-display-md text-[var(--text-primary)]">Trabajo relacionado</h2>
          </Reveal>

          <Stagger as="ul" className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.slice(0, 3).map((project, index) => (
              <StaggerItem as="li" key={project.id} index={index} className="h-full">
                <ProjectCard project={project} className="h-full" />
              </StaggerItem>
            ))}
          </Stagger>
        </Section>
      ) : null}

      <JsonLd
        data={[serviceSchema(service), ...(faqs.length > 0 ? [faqSchema(faqs)].filter(Boolean) : [])] as Record<string, unknown>[]}
      />
    </>
  )
}
