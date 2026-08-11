import type { Faq, Post, Project, Service, Setting } from '@/payload/payload-types'
import { resolveMedia } from '@/components/ui/media-image'
import type { Breadcrumb } from '@/lib/seo'
import { SITE } from '@/lib/site'
import { siteUrl } from '@/lib/utils'

/**
 * Inyecta datos estructurados.
 *
 * `JSON.stringify` con reemplazo de `<` evita que un contenido del CMS que
 * contenga `</script>` rompa el documento o permita inyección. Es la única
 * forma segura de escribir JSON-LD con `dangerouslySetInnerHTML`.
 */
export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, '\\u003c'),
      }}
    />
  )
}

const ORGANIZATION_ID = siteUrl('/#organization')
const WEBSITE_ID = siteUrl('/#website')

/**
 * Organization + LocalBusiness en un solo nodo.
 *
 * Drakotic es una empresa con oficina física en Ibagué, así que el tipo
 * correcto es `ProfessionalService` (subtipo de LocalBusiness), no solo
 * `Organization`: es lo que la hace elegible para el panel de negocio local en
 * Google.
 */
export function organizationSchema(settings?: Setting | null): Record<string, unknown> {
  const logo = resolveMedia(settings?.logoLight) ?? resolveMedia(settings?.logoDark)
  const social = settings?.social?.map((profile) => profile.url).filter(Boolean) ?? [
    SITE.social.instagram,
    SITE.social.facebook,
  ]

  return {
    '@context': 'https://schema.org',
    '@type': ['Organization', 'ProfessionalService'],
    '@id': ORGANIZATION_ID,
    name: settings?.companyName || SITE.legalName,
    alternateName: SITE.name,
    url: siteUrl(),
    description: settings?.shortDescription || SITE.description,
    foundingDate: settings?.foundingYear || SITE.founded,
    ...(logo?.url
      ? { logo: { '@type': 'ImageObject', url: logo.url.startsWith('http') ? logo.url : siteUrl(logo.url) } }
      : {}),
    email: settings?.email || SITE.contact.email,
    telephone: settings?.phone || SITE.contact.phone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: settings?.address?.street || SITE.address.street,
      addressLocality: settings?.address?.locality || SITE.address.locality,
      addressRegion: settings?.address?.region || SITE.address.region,
      postalCode: settings?.address?.postalCode || SITE.address.postalCode,
      addressCountry: 'CO',
    },
    ...(settings?.address?.latitude && settings?.address?.longitude
      ? {
          geo: {
            '@type': 'GeoCoordinates',
            latitude: settings.address.latitude,
            longitude: settings.address.longitude,
          },
        }
      : {}),
    openingHoursSpecification: (settings?.openingHours?.length
      ? settings.openingHours
      : SITE.openingHours
    ).map((slot) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: slot.days,
      opens: slot.opens,
      closes: slot.closes,
    })),
    areaServed: [
      { '@type': 'AdministrativeArea', name: 'Tolima' },
      { '@type': 'Country', name: 'Colombia' },
    ],
    sameAs: social,
  }
}

export function websiteSchema(settings?: Setting | null): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: siteUrl(),
    name: settings?.defaultTitle || SITE.name,
    description: settings?.defaultDescription || SITE.description,
    publisher: { '@id': ORGANIZATION_ID },
    inLanguage: 'es-CO',
  }
}

export function breadcrumbSchema(items: Breadcrumb[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: siteUrl(item.href),
    })),
  }
}

export function serviceSchema(service: Service): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.title,
    description: service.summary,
    url: siteUrl(`/servicios/${service.slug}`),
    provider: { '@id': ORGANIZATION_ID },
    areaServed: [
      { '@type': 'AdministrativeArea', name: 'Tolima' },
      { '@type': 'Country', name: 'Colombia' },
    ],
    ...(service.deliverables?.length
      ? {
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: `Qué incluye ${service.title}`,
            itemListElement: service.deliverables.map((item) => ({
              '@type': 'Offer',
              itemOffered: { '@type': 'Service', name: item.label },
            })),
          },
        }
      : {}),
  }
}

export function articleSchema(post: Post, settings?: Setting | null): Record<string, unknown> {
  const cover = resolveMedia(post.cover)
  const author = typeof post.author === 'object' && post.author ? post.author : null

  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    url: siteUrl(`/blog/${post.slug}`),
    mainEntityOfPage: { '@type': 'WebPage', '@id': siteUrl(`/blog/${post.slug}`) },
    datePublished: post.publishedAt ?? post.createdAt,
    dateModified: post.updatedAtPublished ?? post.updatedAt,
    inLanguage: 'es-CO',
    ...(cover?.url
      ? {
          image: {
            '@type': 'ImageObject',
            url: cover.url.startsWith('http') ? cover.url : siteUrl(cover.url),
            width: cover.width ?? undefined,
            height: cover.height ?? undefined,
          },
        }
      : {}),
    author: author
      ? { '@type': 'Person', name: author.name, ...(author.jobTitle ? { jobTitle: author.jobTitle } : {}) }
      : { '@id': ORGANIZATION_ID },
    publisher: { '@id': ORGANIZATION_ID },
    isPartOf: { '@id': WEBSITE_ID },
    ...(settings?.companyName ? { copyrightHolder: { '@id': ORGANIZATION_ID } } : {}),
  }
}

export function projectSchema(project: Project): Record<string, unknown> {
  const cover = resolveMedia(project.cover)

  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title,
    description: project.summary,
    url: siteUrl(`/portafolio/${project.slug}`),
    creator: { '@id': ORGANIZATION_ID },
    dateCreated: String(project.year),
    ...(cover?.url
      ? { image: cover.url.startsWith('http') ? cover.url : siteUrl(cover.url) }
      : {}),
    ...(project.client ? { about: { '@type': 'Organization', name: project.client } } : {}),
  }
}

/**
 * FAQPage a partir del contenido real del CMS.
 *
 * La respuesta se convierte a texto plano: schema.org acepta HTML limitado, y
 * meter el JSON de Lexical serializado no produce ningún resultado enriquecido.
 */
export function faqSchema(faqs: Faq[]): Record<string, unknown> | null {
  const entities = faqs
    .map((faq) => {
      const answer = lexicalToPlainText(faq.answer)
      if (!answer) return null
      return {
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: answer },
      }
    })
    .filter(Boolean)

  if (entities.length === 0) return null

  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: entities,
  }
}

type LexicalNode = { type?: string; text?: string; children?: LexicalNode[] }

/** Extrae el texto de un árbol Lexical. Recursivo y tolerante a nodos vacíos. */
export function lexicalToPlainText(data: unknown): string {
  const root = (data as { root?: LexicalNode } | null)?.root
  if (!root) return ''

  const walk = (node: LexicalNode): string => {
    if (typeof node.text === 'string') return node.text
    if (!node.children?.length) return ''
    const inner = node.children.map(walk).filter(Boolean)
    // Los párrafos y listas separan con espacio para no pegar palabras.
    return inner.join(node.type === 'paragraph' || node.type === 'listitem' ? '' : ' ')
  }

  return (root.children ?? [])
    .map(walk)
    .filter(Boolean)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()
}
