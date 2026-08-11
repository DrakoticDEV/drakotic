import type { Metadata } from 'next'
import { PageHeader } from '@/components/layout/page-header'
import { Reveal } from '@/components/motion/reveal'
import { Accordion, AccordionItem } from '@/components/ui/accordion'
import { ButtonLink } from '@/components/ui/button'
import { RichText } from '@/components/ui/rich-text'
import { Section } from '@/components/ui/section'
import { JsonLd, faqSchema } from '@/components/seo/json-ld'
import { getFaqs, getPageHeader, getSettings } from '@/lib/queries'
import { breadcrumbsFor, buildMetadata } from '@/lib/seo'
import { CTA, ROUTES } from '@/lib/site'

export const revalidate = 3600

const TOPIC_LABELS: Record<string, string> = {
  general: 'General',
  web: 'Desarrollo web',
  apps: 'Aplicaciones',
  ia: 'Automatización e IA',
  marketing: 'Marketing digital',
  precios: 'Precios y pagos',
  soporte: 'Soporte',
}

const TOPIC_ORDER = ['general', 'precios', 'web', 'apps', 'ia', 'marketing', 'soporte']

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings().catch(() => null)

  return buildMetadata({
    fallbackTitle: 'Preguntas frecuentes',
    fallbackDescription:
      'Plazos, precios, formas de pago, soporte y todo lo que suelen preguntarnos antes de empezar un proyecto con Drakotic.',
    path: ROUTES.faq,
    settings,
  })
}

export default async function FaqPage() {
  // Titular y bajada editables desde el panel. El respaldo mantiene la
  // página con contenido si el documento no existe todavía.
  const cabecera = await getPageHeader('preguntas-frecuentes', {
    title: 'Lo que nos preguntan antes de empezar',
    intro: 'Plazos, precios, formas de pago y qué pasa después de lanzar. Si falta algo, escríbenos.',
  })

  const faqs = await getFaqs({ limit: 100 })

  const grouped = TOPIC_ORDER.map((topic) => ({
    topic,
    label: TOPIC_LABELS[topic] ?? topic,
    items: faqs.filter((faq) => faq.topic === topic),
  })).filter((group) => group.items.length > 0)

  const schema = faqSchema(faqs)

  return (
    <>
      <PageHeader
        scene="contact"
        title={cabecera.title}
        intro={cabecera.intro}
        breadcrumbs={breadcrumbsFor({ name: 'Preguntas frecuentes', href: ROUTES.faq })}
      />

      {grouped.map((group, index) => (
        <Section key={group.topic} className={index > 0 ? '!pt-0' : undefined}>
          <div className="grid gap-8 lg:grid-cols-[0.55fr_1.45fr] lg:gap-16">
            <Reveal>
              <h2 className="font-display text-xl font-semibold tracking-tight text-[var(--text-primary)]">
                {group.label}
              </h2>
            </Reveal>

            <Reveal delay={0.06}>
              <Accordion>
                {group.items.map((faq) => (
                  <AccordionItem
                    key={faq.id}
                    value={String(faq.id)}
                    question={faq.question}
                    // Un grupo por tema: dentro de cada bloque solo hay una
                    // respuesta abierta a la vez, como con el acordeón anterior.
                    group={`faq-${group.topic}`}
                  >
                    <RichText data={faq.answer} size="sm" />
                  </AccordionItem>
                ))}
              </Accordion>
            </Reveal>
          </div>
        </Section>
      ))}

      {faqs.length === 0 ? (
        <Section>
          <div className="rounded-card border border-dashed border-[var(--border-default)] px-6 py-16 text-center">
            <p className="font-display text-lg text-[var(--text-primary)]">
              Todavía no hay preguntas publicadas
            </p>
          </div>
        </Section>
      ) : null}

      <Section className="bg-[var(--surface-raised)]">
        <Reveal className="flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="text-display-sm text-[var(--text-primary)]">¿No está tu pregunta?</h2>
            <p className="mt-2.5 text-[var(--text-secondary)]">
              Escríbenos y te respondemos con claridad, sin compromiso.
            </p>
          </div>
          <ButtonLink href={ROUTES.contact} size="lg">
            {CTA.contact}
          </ButtonLink>
        </Reveal>
      </Section>

      {schema ? <JsonLd data={schema} /> : null}
    </>
  )
}
