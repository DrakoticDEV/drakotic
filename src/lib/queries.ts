import type { Where } from 'payload'
import type {
  Banner,
  Faq,
  Footer,
  Navigation,
  Page,
  Plan,
  Post,
  Project,
  Service,
  Setting,
  TeamMember,
  Testimonial,
} from '@/payload/payload-types'
import { cachedQuery, collectionTag, getPayloadClient, globalTag, isDraftMode } from './payload'

/**
 * Capa de acceso a datos.
 *
 * Reglas:
 * - Todo pasa por aquí. Ningún componente llama a `payload.find` directamente,
 *   así el día que cambie una consulta hay un solo sitio que tocar.
 * - `depth` explícito y mínimo en cada consulta. El default de Payload (2)
 *   arrastra relaciones que casi nunca se usan y multiplica los joins.
 * - `select` en los listados: traer el richText completo de 14 proyectos para
 *   pintar tarjetas es desperdicio de red y de memoria.
 * - Cada función cachea con el tag de su colección, que los hooks de Payload
 *   invalidan al publicar.
 */

// ─── Globals ────────────────────────────────────────────────────────────────

export const getSettings = cachedQuery(
  ['settings'],
  [globalTag('settings')],
  async (): Promise<Setting> => {
    const payload = await getPayloadClient()
    return payload.findGlobal({ slug: 'settings', depth: 1, overrideAccess: false })
  },
)

export const getNavigation = cachedQuery(
  ['navigation'],
  [globalTag('navigation'), collectionTag('services')],
  async (): Promise<Navigation> => {
    const payload = await getPayloadClient()
    return payload.findGlobal({ slug: 'navigation', depth: 1, overrideAccess: false })
  },
)

export const getFooter = cachedQuery(
  ['footer'],
  [globalTag('footer')],
  async (): Promise<Footer> => {
    const payload = await getPayloadClient()
    return payload.findGlobal({ slug: 'footer', depth: 1, overrideAccess: false })
  },
)

// ─── Páginas ────────────────────────────────────────────────────────────────

/**
 * No se cachea con `cachedQuery` porque necesita `draft` dinámico: el editor
 * tiene que ver su borrador y el visitante la versión publicada. El caché de
 * ruta de Next (ISR) ya cubre el caso público.
 */
export async function getPageBySlug(slug: string): Promise<Page | null> {
  const payload = await getPayloadClient()
  const draft = await isDraftMode()

  const result = await payload.find({
    collection: 'pages',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 2,
    draft,
    overrideAccess: draft,
    pagination: false,
  })

  return result.docs[0] ?? null
}

/**
 * Cabecera de una página de listado, editable desde el CMS.
 *
 * Las rutas de servicios, portafolio, equipo, contacto, blog y preguntas generan
 * su cuerpo en código, pero su titular y su bajada son decisiones de marketing.
 * Estaban escritos en el componente, así que cambiarlos exigía un despliegue.
 *
 * Ahora cada una lee un documento de `pages` con su slug reservado. El respaldo
 * NO es decorativo: si alguien borra ese documento o aún no existe —como en una
 * base recién migrada— la página sigue teniendo un titular en vez de quedarse en
 * blanco.
 */
export async function getPageHeader(
  slug: string,
  fallback: { title: string; intro?: string },
): Promise<{ title: string; intro?: string }> {
  const page = await getPageBySlug(slug).catch(() => null)

  return {
    title: page?.title?.trim() || fallback.title,
    intro: page?.intro?.trim() || fallback.intro,
  }
}

export const getPageSlugs = cachedQuery(
  ['page-slugs'],
  [collectionTag('pages')],
  async (): Promise<Pick<Page, 'slug' | 'updatedAt'>[]> => {
    const payload = await getPayloadClient()
    const result = await payload.find({
      collection: 'pages',
      where: { _status: { equals: 'published' } },
      limit: 500,
      depth: 0,
      pagination: false,
      select: { slug: true, updatedAt: true },
    })
    return result.docs as Pick<Page, 'slug' | 'updatedAt'>[]
  },
)

// ─── Servicios ──────────────────────────────────────────────────────────────

export const getServices = cachedQuery(
  ['services'],
  [collectionTag('services')],
  async (): Promise<Service[]> => {
    const payload = await getPayloadClient()
    const result = await payload.find({
      collection: 'services',
      where: { _status: { equals: 'published' } },
      sort: 'order',
      limit: 50,
      depth: 1,
      pagination: false,
      select: {
        title: true,
        shortTitle: true,
        slug: true,
        icon: true,
        summary: true,
        featured: true,
        order: true,
        heroMedia: true,
        deliverables: true,
      },
    })
    return result.docs as Service[]
  },
)

export async function getServiceBySlug(slug: string): Promise<Service | null> {
  const payload = await getPayloadClient()
  const draft = await isDraftMode()

  const result = await payload.find({
    collection: 'services',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 2,
    draft,
    overrideAccess: draft,
    pagination: false,
  })

  return result.docs[0] ?? null
}

export async function getServicesByIds(ids: number[]): Promise<Service[]> {
  if (ids.length === 0) return []
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'services',
    where: { and: [{ id: { in: ids } }, { _status: { equals: 'published' } }] },
    limit: ids.length,
    depth: 1,
    pagination: false,
  })
  // Respeta el orden en que el editor los seleccionó, no el de la base.
  return ids
    .map((id) => result.docs.find((doc) => doc.id === id))
    .filter((doc): doc is Service => Boolean(doc))
}

// ─── Portafolio ─────────────────────────────────────────────────────────────

type ProjectQuery = {
  limit?: number
  featuredOnly?: boolean
  categorySlug?: string
  excludeId?: number
}

export const getProjects = cachedQuery(
  ['projects'],
  [collectionTag('projects')],
  async ({
    limit = 24,
    featuredOnly = false,
    categorySlug,
    excludeId,
  }: ProjectQuery = {}): Promise<Project[]> => {
    const payload = await getPayloadClient()

    const and: Where[] = [{ _status: { equals: 'published' } }]
    if (featuredOnly) and.push({ featured: { equals: true } })
    if (categorySlug) and.push({ 'categories.slug': { equals: categorySlug } })
    if (excludeId) and.push({ id: { not_equals: excludeId } })

    const result = await payload.find({
      collection: 'projects',
      where: { and },
      sort: '-year',
      limit,
      depth: 1,
      pagination: false,
      select: {
        title: true,
        slug: true,
        client: true,
        year: true,
        summary: true,
        cover: true,
        featured: true,
        categories: true,
        technologies: true,
        results: true,
      },
    })
    return result.docs as Project[]
  },
)

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const payload = await getPayloadClient()
  const draft = await isDraftMode()

  const result = await payload.find({
    collection: 'projects',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 2,
    draft,
    overrideAccess: draft,
    pagination: false,
  })

  return result.docs[0] ?? null
}

export async function getProjectsByIds(ids: number[]): Promise<Project[]> {
  if (ids.length === 0) return []
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'projects',
    where: { and: [{ id: { in: ids } }, { _status: { equals: 'published' } }] },
    limit: ids.length,
    depth: 1,
    pagination: false,
  })
  return ids
    .map((id) => result.docs.find((doc) => doc.id === id))
    .filter((doc): doc is Project => Boolean(doc))
}

// ─── Blog ───────────────────────────────────────────────────────────────────

export const getPosts = cachedQuery(
  ['posts'],
  [collectionTag('posts')],
  async ({
    limit = 24,
    categorySlug,
    excludeId,
  }: { limit?: number; categorySlug?: string; excludeId?: number } = {}): Promise<Post[]> => {
    const payload = await getPayloadClient()

    const and: Where[] = [{ _status: { equals: 'published' } }]
    if (categorySlug) and.push({ 'category.slug': { equals: categorySlug } })
    if (excludeId) and.push({ id: { not_equals: excludeId } })

    const result = await payload.find({
      collection: 'posts',
      where: { and },
      sort: '-publishedAt',
      limit,
      depth: 1,
      pagination: false,
      select: {
        title: true,
        slug: true,
        excerpt: true,
        cover: true,
        publishedAt: true,
        category: true,
        author: true,
        featured: true,
      },
    })
    return result.docs as Post[]
  },
)

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const payload = await getPayloadClient()
  const draft = await isDraftMode()

  const result = await payload.find({
    collection: 'posts',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 2,
    draft,
    overrideAccess: draft,
    pagination: false,
  })

  return result.docs[0] ?? null
}

export async function getPostsByIds(ids: number[]): Promise<Post[]> {
  if (ids.length === 0) return []
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'posts',
    where: { and: [{ id: { in: ids } }, { _status: { equals: 'published' } }] },
    limit: ids.length,
    depth: 1,
    pagination: false,
  })
  return ids
    .map((id) => result.docs.find((doc) => doc.id === id))
    .filter((doc): doc is Post => Boolean(doc))
}

// ─── Planes ─────────────────────────────────────────────────────────────────

export const getPlans = cachedQuery(
  ['plans'],
  [collectionTag('plans')],
  async ({ serviceId, ids }: { serviceId?: number; ids?: number[] } = {}): Promise<Plan[]> => {
    const payload = await getPayloadClient()

    const where: Where = {}
    if (ids?.length) where.id = { in: ids }
    else if (serviceId) where.service = { equals: serviceId }

    const result = await payload.find({
      collection: 'plans',
      where,
      sort: 'order',
      limit: 24,
      depth: 1,
      pagination: false,
    })

    if (ids?.length) {
      return ids
        .map((id) => result.docs.find((doc) => doc.id === id))
        .filter((doc): doc is Plan => Boolean(doc))
    }
    return result.docs as Plan[]
  },
)

// ─── Prueba social ──────────────────────────────────────────────────────────

export const getTestimonials = cachedQuery(
  ['testimonials'],
  [collectionTag('testimonials')],
  async ({
    featuredOnly = false,
    ids,
    limit = 9,
  }: { featuredOnly?: boolean; ids?: number[]; limit?: number } = {}): Promise<Testimonial[]> => {
    const payload = await getPayloadClient()

    const where: Where = {}
    if (ids?.length) where.id = { in: ids }
    else if (featuredOnly) where.featured = { equals: true }

    const result = await payload.find({
      collection: 'testimonials',
      where,
      limit,
      depth: 1,
      pagination: false,
    })

    if (ids?.length) {
      return ids
        .map((id) => result.docs.find((doc) => doc.id === id))
        .filter((doc): doc is Testimonial => Boolean(doc))
    }
    return result.docs as Testimonial[]
  },
)

// ─── Preguntas frecuentes ───────────────────────────────────────────────────

export const getFaqs = cachedQuery(
  ['faqs'],
  [collectionTag('faqs')],
  async ({
    topic,
    ids,
    serviceId,
    limit = 20,
  }: { topic?: string; ids?: number[]; serviceId?: number; limit?: number } = {}): Promise<Faq[]> => {
    const payload = await getPayloadClient()

    const where: Where = {}
    if (ids?.length) where.id = { in: ids }
    else if (serviceId) where.service = { equals: serviceId }
    else if (topic) where.topic = { equals: topic }

    const result = await payload.find({
      collection: 'faqs',
      where,
      sort: 'order',
      limit,
      depth: 0,
      pagination: false,
    })

    if (ids?.length) {
      return ids
        .map((id) => result.docs.find((doc) => doc.id === id))
        .filter((doc): doc is Faq => Boolean(doc))
    }
    return result.docs as Faq[]
  },
)

// ─── Equipo ─────────────────────────────────────────────────────────────────

export const getTeamMembers = cachedQuery(
  ['team-members'],
  [collectionTag('team-members')],
  async ({ ids }: { ids?: number[] } = {}): Promise<TeamMember[]> => {
    const payload = await getPayloadClient()
    const result = await payload.find({
      collection: 'team-members',
      where: ids?.length ? { id: { in: ids } } : {},
      sort: 'order',
      limit: 60,
      depth: 1,
      pagination: false,
    })

    if (ids?.length) {
      return ids
        .map((id) => result.docs.find((doc) => doc.id === id))
        .filter((doc): doc is TeamMember => Boolean(doc))
    }
    return result.docs as TeamMember[]
  },
)

// ─── Banner ─────────────────────────────────────────────────────────────────

/**
 * Banner activo dentro de su ventana de vigencia.
 *
 * El filtro por fecha se resuelve en SQL y no en el cliente: un banner
 * programado o caducado no debe llegar ni al HTML. `revalidate: 300` mantiene
 * la precisión en 5 minutos sin consultar la DB en cada visita.
 */
export async function getActiveBanner(): Promise<Banner | null> {
  const payload = await getPayloadClient()
  const now = new Date().toISOString()

  const result = await payload.find({
    collection: 'banners',
    where: {
      and: [
        { active: { equals: true } },
        { or: [{ startsAt: { less_than_equal: now } }, { startsAt: { exists: false } }] },
        { or: [{ endsAt: { greater_than_equal: now } }, { endsAt: { exists: false } }] },
      ],
    },
    limit: 1,
    depth: 1,
    pagination: false,
  })

  return result.docs[0] ?? null
}
