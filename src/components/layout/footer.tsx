import {
  FacebookLogo,
  GithubLogo,
  InstagramLogo,
  LinkedinLogo,
  TiktokLogo,
  WhatsappLogo,
  XLogo,
  YoutubeLogo,
} from '@phosphor-icons/react/dist/ssr'
import type { Icon as PhosphorIcon } from '@phosphor-icons/react'
import Link from 'next/link'
import { MediaImage } from '@/components/ui/media-image'
import { getFooter, getSettings } from '@/lib/queries'
import { SITE } from '@/lib/site'
import { Logo } from './logo'

const SOCIAL_ICONS: Record<string, PhosphorIcon> = {
  instagram: InstagramLogo,
  facebook: FacebookLogo,
  linkedin: LinkedinLogo,
  whatsapp: WhatsappLogo,
  youtube: YoutubeLogo,
  x: XLogo,
  tiktok: TiktokLogo,
  github: GithubLogo,
}

const SOCIAL_LABELS: Record<string, string> = {
  instagram: 'Instagram',
  facebook: 'Facebook',
  linkedin: 'LinkedIn',
  whatsapp: 'WhatsApp',
  youtube: 'YouTube',
  x: 'X',
  tiktok: 'TikTok',
  github: 'GitHub',
}

export async function Footer() {
  const [footer, settings] = await Promise.all([getFooter(), getSettings()])

  // Se calcula en cada build/revalidación. El sitio anterior tenía "© 2024"
  // escrito a mano en la plantilla y se quedó desactualizado.
  const year = new Date().getFullYear()

  // El sitio cierra en oscuro: el footer es superficie invertida con corte
  // diagonal superior, cerrando la alternancia que abre el hero.
  return (
    <footer className="surface-invert cut-top relative overflow-hidden pt-14">
      {/*
        Wordmark gigante en contorno, detrás del contenido.
        
        El movimiento del footer de Floria, pero con `text-stroke` en vez de
        relleno translúcido: el contorno lee como plano técnico y no como marca
        de agua. Es decorativo — `aria-hidden` y fuera del flujo — y está
        recortado por abajo a propósito, como una pieza que continúa fuera de la
        página.
      */}
      <span
        aria-hidden="true"
        className="wordmark-ghost pointer-events-none absolute -bottom-[0.18em] left-1/2 -translate-x-1/2 text-[clamp(5rem,17vw,15rem)] whitespace-nowrap opacity-70 select-none"
      >
        DRAKOTIC
      </span>

      <div className="container-page relative py-16 md:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_2fr]">
          {/* Marca */}
          <div className="flex flex-col gap-5">
            <Logo logoDark={settings.logoDark} logoLight={settings.logoLight} />
            {footer.tagline ? (
              <p className="max-w-[38ch] text-sm leading-relaxed text-[var(--text-secondary)]">
                {footer.tagline}
              </p>
            ) : null}

            <address className="flex flex-col gap-2 text-sm not-italic text-[var(--text-secondary)]">
              <a
                href={`mailto:${settings.email}`}
                className="inline-flex min-h-[26px] w-fit items-center py-0.5 transition-colors hover:text-[var(--accent-text)]"
              >
                {settings.email}
              </a>
              <a
                href={`tel:${settings.phone.replace(/\s/g, '')}`}
                className="inline-flex min-h-[26px] w-fit items-center py-0.5 transition-colors hover:text-[var(--accent-text)]"
              >
                {settings.phone}
              </a>
              <span className="max-w-[34ch] text-[var(--text-tertiary)]">
                {settings.address.street}
                <br />
                {settings.address.locality}, {settings.address.region}
              </span>
            </address>

            {settings.social?.length ? (
              <ul className="flex flex-wrap items-center gap-2">
                {settings.social.map((profile) => {
                  const IconComponent = SOCIAL_ICONS[profile.platform]
                  if (!IconComponent) return null
                  const label = SOCIAL_LABELS[profile.platform] ?? profile.platform
                  return (
                    <li key={profile.id ?? profile.url}>
                      <a
                        href={profile.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="grid size-9 place-items-center rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] transition-colors duration-150 hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-ring)]"
                        aria-label={`Drakotic en ${label}`}
                      >
                        <IconComponent className="size-[18px]" aria-hidden="true" />
                      </a>
                    </li>
                  )
                })}
              </ul>
            ) : null}
          </div>

          {/* Columnas de enlaces */}
          {footer.columns?.length ? (
            <nav
              className="grid grid-cols-2 gap-8 sm:grid-cols-3"
              aria-label="Enlaces del pie de página"
            >
              {footer.columns.map((column) => (
                <div key={column.id ?? column.title}>
                  <h2 className="text-label mb-4 font-mono uppercase text-[var(--text-tertiary)]">
                    {column.title}
                  </h2>
                  <ul className="flex flex-col gap-1">
                    {column.links?.map((link) => (
                      <li key={link.id ?? link.href}>
                        {/^(https?:)?\/\//.test(link.href) ? (
                          <a
                            href={link.href}
                            target={link.newTab ? '_blank' : undefined}
                            rel={link.newTab ? 'noopener noreferrer' : undefined}
                            className="inline-flex min-h-[26px] items-center py-1 text-sm text-[var(--text-secondary)] transition-colors duration-150 hover:text-[var(--text-primary)]"
                          >
                            {link.label}
                          </a>
                        ) : (
                          <Link
                            href={link.href}
                            prefetch={false}
                            className="inline-flex min-h-[26px] items-center py-1 text-sm text-[var(--text-secondary)] transition-colors duration-150 hover:text-[var(--text-primary)]"
                          >
                            {link.label}
                          </Link>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          ) : null}
        </div>

        {/* Sellos */}
        {footer.badges?.length ? (
          <div className="mt-14 flex flex-wrap items-center gap-6 border-t border-[var(--border-subtle)] pt-8">
            {footer.badges.map((badge) => {
              const image = (
                <MediaImage
                  media={badge.image}
                  sizes="120px"
                  height={36}
                  className="h-9 w-auto opacity-70 transition-opacity duration-200 hover:opacity-100"
                />
              )
              return (
                <div key={badge.id ?? String(badge.image)}>
                  {badge.url ? (
                    <a href={badge.url} target="_blank" rel="noopener noreferrer">
                      {image}
                    </a>
                  ) : (
                    image
                  )}
                </div>
              )
            })}
          </div>
        ) : null}

        {/* Línea legal */}
        <div className="mt-12 flex flex-col-reverse items-start justify-between gap-4 border-t border-[var(--border-subtle)] pt-8 sm:flex-row sm:items-center">
          <p className="text-xs text-[var(--text-tertiary)]">
            © {year} {footer.copyrightNotice || `${SITE.legalName} · Todos los derechos reservados`}
          </p>
          {footer.legalLinks?.length ? (
            <ul className="flex flex-wrap gap-x-5 gap-y-1">
              {footer.legalLinks.map((link) => (
                <li key={link.id ?? link.href}>
                  <Link
                    href={link.href}
                    prefetch={false}
                    className="inline-flex min-h-[26px] items-center py-1 text-xs text-[var(--text-tertiary)] transition-colors duration-150 hover:text-[var(--text-secondary)]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </footer>
  )
}
