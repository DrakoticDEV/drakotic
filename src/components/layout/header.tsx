import type { IconName } from '@/payload/fields/icon'
import { getNavigation, getServices, getSettings } from '@/lib/queries'
import { HeaderShell } from './header-shell'

/**
 * Header como Server Component: consulta el menú y los servicios en el
 * servidor y le pasa datos planos al shell interactivo.
 *
 * Así el HTML llega con el menú completo (bueno para SEO y para el primer
 * pintado) y al cliente solo baja la lógica de scroll, desplegable y menú móvil.
 */
export async function Header() {
  const [navigation, services, settings] = await Promise.all([
    getNavigation(),
    getServices(),
    getSettings(),
  ])

  // Los hijos "automáticos" del desplegable se resuelven aquí: al publicar un
  // servicio nuevo aparece en el menú sin que nadie edite el global.
  const serviceLinks: {
    label: string
    href: string
    summary: string | null
    icon: IconName | null
  }[] = services.map((service) => ({
    label: service.shortTitle || service.title,
    href: `/servicios/${service.slug}`,
    summary: service.summary,
    icon: service.icon ?? null,
  }))

  return (
    <HeaderShell
      items={(navigation.items ?? []).map((item) => ({
        id: String(item.id ?? item.label),
        label: item.label,
        kind: item.kind,
        href: item.href ?? null,
        description: item.description ?? null,
        children:
          item.kind === 'dropdown'
            ? (item.children ?? []).flatMap((child) =>
                child.source === 'services'
                  ? serviceLinks
                  : child.label && child.href
                    ? [
                        {
                          label: child.label,
                          href: child.href,
                          summary: child.summary ?? null,
                          icon: null,
                        },
                      ]
                    : [],
              )
            : [],
      }))}
      cta={
        navigation.cta?.link?.label
          ? {
              label: navigation.cta.link.label,
              href: resolveHref(navigation.cta.link),
            }
          : null
      }
      logoDark={settings.logoDark}
      logoLight={settings.logoLight}
    />
  )
}

/** Convierte el campo de enlace polimórfico en una ruta utilizable. */
function resolveHref(link: {
  type?: ('reference' | 'custom') | null
  url?: string | null
  reference?: unknown
}): string {
  if (link.type === 'custom' && link.url) return link.url

  const reference = link.reference as
    | { relationTo?: string; value?: { slug?: string } | number }
    | null
    | undefined

  if (reference?.relationTo && typeof reference.value === 'object' && reference.value?.slug) {
    const prefix: Record<string, string> = {
      pages: '',
      services: '/servicios',
      projects: '/portafolio',
      posts: '/blog',
    }
    const base = prefix[reference.relationTo] ?? ''
    return reference.value.slug === 'home' ? '/' : `${base}/${reference.value.slug}`
  }

  return '/contacto'
}
