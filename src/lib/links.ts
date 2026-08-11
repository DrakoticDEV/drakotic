/**
 * Resolución del campo de enlace polimórfico de Payload.
 *
 * Un enlace por referencia guarda el ID del documento, no la ruta. Eso es lo
 * que evita los enlaces roto del sitio anterior: si un editor renombra el slug
 * de un servicio, todos los enlaces que apuntan a él siguen funcionando porque
 * la ruta se recalcula aquí en cada render.
 */

const PATH_PREFIX: Record<string, string> = {
  pages: '',
  services: '/servicios',
  projects: '/portafolio',
  posts: '/blog',
}

export type PayloadLink = {
  type?: ('reference' | 'custom') | null
  label?: string | null
  url?: string | null
  newTab?: boolean | null
  appearance?: ('primary' | 'secondary' | 'ghost') | null
  reference?:
    | {
        relationTo?: string
        value?: { slug?: string | null } | number | null
      }
    | null
}

export function resolveLinkHref(link: PayloadLink | null | undefined): string | null {
  if (!link) return null

  if (link.type === 'custom') {
    return link.url || null
  }

  const reference = link.reference
  if (!reference?.relationTo) return null

  // Con `depth: 0` la relación llega como número y no se puede construir la
  // ruta. Se devuelve null en lugar de un href inventado: un enlace ausente es
  // mejor que uno que lleva a un 404.
  if (typeof reference.value !== 'object' || !reference.value?.slug) return null

  const slug = reference.value.slug
  if (reference.relationTo === 'pages') {
    return slug === 'home' ? '/' : `/${slug}`
  }

  const prefix = PATH_PREFIX[reference.relationTo]
  if (prefix === undefined) return null

  return `${prefix}/${slug}`
}

export function isExternalHref(href: string): boolean {
  return /^(https?:)?\/\//.test(href) || href.startsWith('mailto:') || href.startsWith('tel:')
}
