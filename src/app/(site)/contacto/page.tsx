import { Envelope, MapPin, Phone, WhatsappLogo } from '@phosphor-icons/react/dist/ssr'
import type { Metadata } from 'next'
import { Breadcrumbs } from '@/components/layout/breadcrumbs'
import { CssReveal } from '@/components/motion/css-reveal'
import { ContactForm } from '@/features/contact/contact-form'
import { getPageHeader, getSettings } from '@/lib/queries'
import { breadcrumbsFor, buildMetadata } from '@/lib/seo'
import { ROUTES, SITE } from '@/lib/site'

export const revalidate = 3600

const DAY_LABELS: Record<string, string> = {
  Monday: 'Lun',
  Tuesday: 'Mar',
  Wednesday: 'Mié',
  Thursday: 'Jue',
  Friday: 'Vie',
  Saturday: 'Sáb',
  Sunday: 'Dom',
}

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings().catch(() => null)

  return buildMetadata({
    fallbackTitle: 'Contacto',
    fallbackDescription:
      'Hablemos de tu proyecto. Estamos en el Edificio TIC de Ibagué, Tolima. Respondemos en menos de 24 horas hábiles.',
    path: ROUTES.contact,
    settings,
  })
}

export default async function ContactPage() {
  const settings = await getSettings().catch(() => null)

  // Titular y bajada editables desde el panel, con respaldo para que la
  // página de conversión nunca se quede sin encabezado.
  const cabecera = await getPageHeader('contacto', {
    title: 'Cuéntanos qué quieres construir',
    intro:
      'Respondemos en menos de 24 horas hábiles. Si es urgente, WhatsApp es el camino más rápido.',
  })

  const email = settings?.email || SITE.contact.email
  const phone = settings?.phone || SITE.contact.phone
  const whatsapp = settings?.whatsappUrl || SITE.contact.whatsapp
  const address = settings?.address
  const hours = settings?.openingHours ?? []

  const mapsQuery = encodeURIComponent(
    `${address?.street ?? SITE.address.street}, ${address?.locality ?? SITE.address.locality}, ${address?.region ?? SITE.address.region}, Colombia`,
  )

  return (
    <>
      {/*
        Franja violeta con corte al pie, como el resto del sitio. Era la única
        página que arrancaba sobre el fondo base, y desde que las demás tienen
        cabecera invertida se notaba como la pieza descolgada.

        Va la sección ENTERA, formulario incluido, y no solo el titular: partirla
        habría separado el mensaje del campo donde se responde, que en una página
        de conversión es justo lo que no conviene. Los campos no necesitan una
        sola clase nueva porque `surface-invert` redefine los mismos tokens que
        ya consumen.

        **Sin corte al pie**, a diferencia de las demás cabeceras. Aquí lo
        siguiente es el footer, que también es violeta: la diagonal no separaba
        dos superficies, abría una franja negra de 100px entre dos bloques del
        mismo color y se leía como un hueco. El borde ya lo pone el footer.
      */}
      <section className="surface-invert relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="bg-grid absolute inset-0" />
          <div className="absolute -top-32 right-1/4 h-80 w-[38rem] rounded-full bg-[var(--accent)] opacity-[0.10] blur-[110px]" />
        </div>

        <div className="container-page relative pt-[calc(var(--header-h)+2.5rem)] pb-20 md:pb-28">
          <Breadcrumbs items={breadcrumbsFor({ name: 'Contacto', href: ROUTES.contact })} />

          <div className="grid gap-14 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
            {/* ── Datos de contacto ──────────────────────────────────────── */}
            <div className="flex flex-col gap-8">
              <div className="flex flex-col gap-5">
                <h1 className="text-display-lg text-[var(--text-primary)]">{cabecera.title}</h1>
                <p className="text-lead max-w-[46ch] text-[var(--text-secondary)]">
                  {cabecera.intro}
                </p>
              </div>

              <ul className="flex flex-col gap-5 border-t border-[var(--border-subtle)] pt-8">
                <ContactRow
                  icon={<Envelope className="size-[18px]" weight="duotone" aria-hidden="true" />}
                  label="Correo"
                >
                  <a
                    href={`mailto:${email}`}
                    className="text-[var(--text-primary)] transition-colors hover:text-[var(--accent-text)]"
                  >
                    {email}
                  </a>
                </ContactRow>

                <ContactRow
                  icon={<Phone className="size-[18px]" weight="duotone" aria-hidden="true" />}
                  label="Teléfono"
                >
                  <a
                    href={`tel:${phone.replace(/\s/g, '')}`}
                    className="text-[var(--text-primary)] transition-colors hover:text-[var(--accent-text)]"
                  >
                    {phone}
                  </a>
                </ContactRow>

                {whatsapp ? (
                  <ContactRow
                    icon={
                      <WhatsappLogo className="size-[18px]" weight="duotone" aria-hidden="true" />
                    }
                    label="WhatsApp"
                  >
                    <a
                      href={whatsapp}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--text-primary)] transition-colors hover:text-[var(--accent-text)]"
                    >
                      Escribir por WhatsApp
                    </a>
                  </ContactRow>
                ) : null}

                <ContactRow
                  icon={<MapPin className="size-[18px]" weight="duotone" aria-hidden="true" />}
                  label="Oficina"
                >
                  <address className="not-italic text-[var(--text-primary)]">
                    {address?.street ?? SITE.address.street}
                    <br />
                    {address?.locality ?? SITE.address.locality},{' '}
                    {address?.region ?? SITE.address.region}
                  </address>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 inline-block text-xs text-[var(--accent-text)] underline-offset-4 hover:underline"
                  >
                    Ver en Google Maps
                  </a>
                </ContactRow>
              </ul>

              {hours.length > 0 ? (
                <div className="border-t border-[var(--border-subtle)] pt-6">
                  <h2 className="text-label mb-3 font-mono uppercase text-[var(--text-tertiary)]">
                    Horario
                  </h2>
                  <ul className="flex flex-col gap-1.5">
                    {hours.map((slot, index) => (
                      <li
                        key={slot.id ?? index}
                        className="flex justify-between gap-6 text-sm text-[var(--text-secondary)]"
                      >
                        <span>
                          {slot.days.map((day) => DAY_LABELS[day] ?? day).join(', ')}
                        </span>
                        <span className="tabular-nums">
                          {slot.opens} – {slot.closes}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>

            {/* ── Formulario ─────────────────────────────────────────────── */}
            <CssReveal direction="left" delay={0.1}>
              <div className="rounded-panel border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-6 md:p-8">
                <ContactForm />
              </div>
            </CssReveal>
          </div>
        </div>
      </section>
    </>
  )
}

function ContactRow({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode
  label: string
  children: React.ReactNode
}) {
  return (
    <li className="flex gap-4">
      <span
        className="rounded-input mt-0.5 grid size-9 shrink-0 place-items-center bg-[var(--accent-soft)] text-[var(--accent-text)]"
        aria-hidden="true"
      >
        {icon}
      </span>
      <div className="min-w-0 text-sm">
        <p className="text-label mb-1 font-mono uppercase text-[var(--text-tertiary)]">{label}</p>
        {children}
      </div>
    </li>
  )
}
