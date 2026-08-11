import { ArrowRight, ArrowUpRight } from '@phosphor-icons/react/dist/ssr'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Breadcrumbs } from '@/components/layout/breadcrumbs'
import { Reveal, Stagger, StaggerItem } from '@/components/motion/reveal'
import { Badge, TechTag } from '@/components/ui/badge'
import { ButtonLink } from '@/components/ui/button'
import { MediaImage } from '@/components/ui/media-image'
import { RichText } from '@/components/ui/rich-text'
import { Section } from '@/components/ui/section'
import { JsonLd, projectSchema } from '@/components/seo/json-ld'
import { TestimonialCard, ProjectCard } from '@/features/shared/cards'
import { VideoPlayer } from '@/features/shared/video-player'
import type { Category } from '@/payload/payload-types'
import { getProjectBySlug, getProjects, getSettings } from '@/lib/queries'
import { breadcrumbsFor, buildMetadata } from '@/lib/seo'
import { CTA, ROUTES, SITE } from '@/lib/site'

export const revalidate = 3600

export async function generateStaticParams() {
  const projects = await getProjects({ limit: 200 }).catch(() => [])
  return projects.map((project) => ({ slug: project.slug }))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const [project, settings] = await Promise.all([
    getProjectBySlug(slug),
    getSettings().catch(() => null),
  ])

  if (!project) return { title: 'Proyecto no encontrado' }

  return buildMetadata({
    meta: project.meta,
    /*
      El cliente solo entra si NO es Drakotic. En los productos propios —IA Teté—
      el cliente es la propia empresa, y como el layout raíz ya añade
      ` | Drakotic`, el título salía «IA Teté — Drakotic | Drakotic».
    */
    fallbackTitle:
      project.client && project.client !== SITE.name
        ? `${project.title} — ${project.client}`
        : project.title,
    fallbackDescription: project.summary,
    fallbackImage: project.cover,
    path: ROUTES.project(slug),
    settings,
  })
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params
  const project = await getProjectBySlug(slug)
  if (!project) notFound()

  const related = await getProjects({ limit: 3, excludeId: project.id })

  const categories = (project.categories ?? []).filter(
    (category): category is Category => typeof category === 'object' && category !== null,
  )
  const testimonial =
    typeof project.testimonial === 'object' && project.testimonial ? project.testimonial : null
  const video = typeof project.video === 'object' && project.video ? project.video : null

  return (
    <>
      {/*
        ── Cabecera: franja oscura con corte diagonal ──────────────────────

        La página de detalle no usaba NADA del lenguaje del sitio: empezaba con
        un titular sobre el fondo base y la portada dentro de una caja con
        márgenes. Se leía como un documento, no como un caso.

        Ahora abre con la misma gramática que el resto: superficie invertida y
        corte al pie, con el titular y la portada a dos columnas dentro.

        La portada estuvo a sangre completa —el primer movimiento de DESIGN.md— y
        hubo que renunciar a él aquí. No por composición: los archivos son de
        546x396 px y el sangrado exige imágenes grandes. Ver la nota de la
        portada, más abajo.
      */}
      <section className="surface-invert cut-bottom relative overflow-hidden">
        {/*
          Ya no hay escena decorativa aquí. Estaba para rellenar la mitad derecha
          de la cabecera, que quedaba vacía porque la portada llegaba después a
          sangre. Ahora la portada ocupa ese sitio, así que la escena sobraba.
        */}

        <div className="container-page relative z-10 pt-[calc(var(--header-h)+2.5rem)] pb-20 md:pb-28 lg:pb-32">
          <Breadcrumbs
            items={breadcrumbsFor(
              { name: 'Portafolio', href: ROUTES.portfolio },
              { name: project.title, href: ROUTES.project(slug) },
            )}
          />

          {/*
            ── Portada al lado del titular, no en banda a sangre ─────────────

            Esto no es una preferencia: las portadas del CMS miden **546x396 px**
            —13 de las 14 proyectos—. A ancho completo en un viewport de 1440 se
            ampliaban 2,6 veces, y de ahí venía el pixelado. Ningún techo de
            altura lo arregla; solo mostrarlas más pequeñas.

            En esta columna la imagen ocupa unos 600px, así que el aumento baja a
            1,1x — imperceptible. Y de paso la cabecera deja de medir dos
            pantallas: la banda a sangre se elimina por completo.

            La proporción es 4/3, la nativa del archivo, para que `object-cover`
            no tenga que recortar nada.
          */}
          <div className="grid items-start gap-10 lg:grid-cols-[1fr_0.85fr] lg:gap-16">
            <div className="flex flex-col gap-5">
              <h1 className="text-display-lg text-[var(--text-primary)]">{project.title}</h1>
              <p className="text-lead max-w-[46ch] text-[var(--text-secondary)]">
                {project.summary}
              </p>
            </div>

            <div className="edge-lit rounded-panel relative aspect-[4/3] overflow-hidden bg-[var(--surface-inset)] lg:mt-2">
              <MediaImage
                media={project.cover}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 600px"
                quality={82}
              />
            </div>
          </div>

          {/* Ficha del proyecto. Las etiquetas van en micro-mayúsculas y el dato
              en el peso del cuerpo: la jerarquía la marca el contraste, no una
              tabla con bordes. */}
          <dl className="mt-12 flex flex-wrap gap-x-12 gap-y-6 border-t border-[var(--border-default)] pt-7">
            <div>
              <dt className="text-label font-mono uppercase text-[var(--text-tertiary)]">
                Cliente
              </dt>
              <dd className="mt-2 font-display text-base font-semibold text-[var(--text-primary)]">
                {project.client}
              </dd>
            </div>
            <div>
              <dt className="text-label font-mono uppercase text-[var(--text-tertiary)]">Año</dt>
              <dd className="mt-2 font-display text-base font-semibold text-[var(--text-primary)] tabular-nums">
                {project.year}
              </dd>
            </div>
            {categories.length > 0 ? (
              <div>
                <dt className="text-label font-mono uppercase text-[var(--text-tertiary)]">
                  Categoría
                </dt>
                <dd className="mt-2 flex flex-wrap gap-1.5">
                  {categories.map((category) => (
                    <Badge key={category.id} variant="outline">
                      {category.title}
                    </Badge>
                  ))}
                </dd>
              </div>
            ) : null}
            {project.liveUrl ? (
              <div>
                <dt className="text-label font-mono uppercase text-[var(--text-tertiary)]">
                  Enlace
                </dt>
                <dd className="mt-2">
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent-text)]"
                  >
                    {project.liveUrlLabel || 'Ver sitio'}
                    <ArrowUpRight
                      className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </a>
                </dd>
              </div>
            ) : null}
          </dl>
        </div>
      </section>

      {/*
        La banda a sangre se eliminó. Intenté dos veces salvarla —primero sin
        límite, luego con techo de altura— y las dos fallaban por la misma razón,
        que no era de composición: las portadas son de 546x396 px y a ancho
        completo se amplían más del doble. El sangrado exige archivos grandes, y
        aquí no los hay. La portada vive ahora junto al titular, arriba.
      */}

      {/* ── Resultados ─────────────────────────────────────────────────────
          En franja violeta inclinada cuando existen. Las cifras son lo más
          duro que tiene un caso: merecen su propia superficie, no una fila de
          números perdida entre dos hairlines. */}
      {project.results?.length ? (
        <Section className="surface-invert cut-band !py-28 md:!py-36">
          <Stagger
            as="dl"
            stagger={0.08}
            className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4"
          >
            {project.results.map((result, index) => (
              <StaggerItem key={result.id ?? result.label} index={index}>
                <dd className="text-display-lg font-display text-[var(--text-primary)] tabular-nums">
                  {result.value}
                </dd>
                <dt className="mt-2 text-sm text-[var(--text-secondary)]">{result.label}</dt>
              </StaggerItem>
            ))}
          </Stagger>
        </Section>
      ) : null}

      {/*
        ── Reto y solución ────────────────────────────────────────────────

        Antes eran dos columnas de texto pequeño flotando en mucho negro, con
        etiquetas de 11px por título. El contenido no cambia; lo que cambia es
        que ahora tiene jerarquía: titulares reales, la solución a mayor cuerpo
        porque es la parte que interesa, y un hairline por columna que las ancla
        en lugar de dejarlas sueltas.

        El stack entra aquí, bajo la solución, en vez de vivir solo al final de
        la página: pertenece a cómo se resolvió, no es un apéndice.
      */}
      <Section>
        <div className="grid gap-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <Reveal className="border-t border-[var(--border-default)] pt-7">
            <h2 className="font-display text-xl font-semibold tracking-tight text-[var(--text-primary)]">
              El reto
            </h2>
            <div className="mt-4">
              <RichText data={project.challenge} />
            </div>
          </Reveal>

          <Reveal delay={0.08} className="border-t border-[var(--border-default)] pt-7">
            <h2 className="font-display text-xl font-semibold tracking-tight text-[var(--text-primary)]">
              La solución
            </h2>
            <div className="mt-4">
              <RichText data={project.solution} size="lg" />
            </div>

            {project.technologies?.length ? (
              <div className="mt-10 border-t border-[var(--border-subtle)] pt-7">
                <h3 className="text-label mb-4 font-mono uppercase text-[var(--text-tertiary)]">
                  Con qué está construido
                </h3>
                <ul className="flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <li key={tech.id ?? tech.name}>
                      <TechTag>{tech.name}</TechTag>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </Reveal>
        </div>
      </Section>

      {/* ── Video ──────────────────────────────────────────────────────────── */}
      {video ? (
        <Section className="!pt-0">
          <Reveal>
            <VideoPlayer video={video} className="rounded-card aspect-video overflow-hidden" />
          </Reveal>
        </Section>
      ) : null}

      {/* ── Galería ────────────────────────────────────────────────────────── */}
      {project.gallery?.length ? (
        <Section className="!pt-0">
          <Stagger as="ul" className="grid gap-6 md:grid-cols-2">
            {project.gallery.map((item, index) => (
              <StaggerItem
                as="li"
                key={item.id ?? index}
                index={index}
                // La primera imagen ocupa el ancho completo: rompe el ritmo de
                // la rejilla y evita que la galería sea una cuadrícula plana.
                className={index === 0 ? 'md:col-span-2' : undefined}
              >
                <figure>
                  <div
                    className={`rounded-card relative overflow-hidden bg-[var(--surface-inset)] ${
                      index === 0 ? 'aspect-[16/9]' : 'aspect-[4/3]'
                    }`}
                  >
                    <MediaImage
                      media={item.image}
                      fill
                      sizes={index === 0 ? '(max-width: 1400px) 100vw, 1320px' : '(max-width: 768px) 100vw, 650px'}
                    />
                  </div>
                  {item.caption ? (
                    <figcaption className="mt-3 text-sm text-[var(--text-tertiary)]">
                      {item.caption}
                    </figcaption>
                  ) : null}
                </figure>
              </StaggerItem>
            ))}
          </Stagger>
        </Section>
      ) : null}

      {/* El stack ya no vive aquí: se movió junto a la solución, que es donde
          tiene sentido. Al final de la página era un apéndice suelto en medio de
          mucho vacío. */}

      {/* ── Testimonio ─────────────────────────────────────────────────────── */}
      {testimonial ? (
        <Section className="!pt-0">
          <Reveal className="mx-auto max-w-3xl">
            <TestimonialCard testimonial={testimonial} size="lg" />
          </Reveal>
        </Section>
      ) : null}

      {/*
        ── Cierre ─────────────────────────────────────────────────────────

        Superficie invertida con corte diagonal arriba. Antes era
        `surface-raised`, que sobre el fondo base casi no se distingue: la página
        terminaba difuminándose en vez de cerrar.

        `cut-top` y NO una cuña, y esto costó un bug: la cuña se apoya ENCIMA de
        la sección anterior por toda su altura (15rem en desktop), así que solo es
        segura cuando debajo hay hueco garantizado. Aquí la solución termina con
        las etiquetas del stack pegadas al borde, y la diagonal las tapaba por
        completo.

        `cut-top` recorta la propia sección: mismo resultado visual, y es
        imposible que se coma contenido ajeno. El `pt` extra compensa lo que la
        diagonal se lleva de su propio alto.
      */}
      <section className="surface-invert cut-top relative">
        <div className="container-page section-y relative !pt-32 md:!pt-40">
          <Reveal className="flex flex-wrap items-end justify-between gap-8">
            <div className="max-w-xl">
              <h2 className="text-display-md text-[var(--text-primary)]">
                ¿Tienes un proyecto parecido?
              </h2>
              <p className="text-lead mt-4 text-[var(--text-secondary)]">
                Cuéntanos qué necesitas y te decimos con claridad si podemos ayudarte y cuánto
                tomaría.
              </p>
            </div>
            <ButtonLink href={ROUTES.contact} size="lg">
              {CTA.contact}
              <ArrowRight className="size-4" aria-hidden="true" />
            </ButtonLink>
          </Reveal>

          {related.length > 0 ? (
            <div className="mt-20">
              <h2 className="font-display mb-8 text-xl font-semibold tracking-tight text-[var(--text-primary)]">
                Otros proyectos
              </h2>
              <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((item) => (
                  <li key={item.id} className="h-full">
                    <ProjectCard project={item} className="h-full" />
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </section>

      <JsonLd data={projectSchema(project)} />
    </>
  )
}
