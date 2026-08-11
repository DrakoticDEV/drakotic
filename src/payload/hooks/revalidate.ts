import { revalidatePath, revalidateTag } from 'next/cache'
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
} from 'payload'

/**
 * Next 16 cambió la firma de `revalidateTag`: ahora exige un segundo argumento
 * con el perfil de caché. `'max'` es el perfil documentado para purgar una
 * etiqueta por completo, que es exactamente lo que queremos al publicar.
 */
const PURGE = 'max'

/**
 * Invalidación de caché al publicar.
 *
 * Todas las páginas del sitio son estáticas (SSG/ISR) para que el TTFB no
 * dependa de la latencia a Supabase. Sin estos hooks, publicar en el CMS no
 * cambiaría nada visible hasta el siguiente deploy.
 *
 * Se invalida por tag y no solo por path porque un mismo documento aparece en
 * varias rutas: un proyecto vive en /portafolio/[slug], en /portafolio y en los
 * bloques de vitrina de la home.
 */

function pathFor(collection: string, slug?: string | null): string | null {
  if (!slug) return null
  switch (collection) {
    case 'pages':
      return slug === 'home' ? '/' : `/${slug}`
    case 'services':
      return `/servicios/${slug}`
    case 'projects':
      return `/portafolio/${slug}`
    case 'posts':
      return `/blog/${slug}`
    default:
      return null
  }
}

/** Rutas índice que listan documentos de cada colección. */
const INDEX_PATHS: Record<string, string[]> = {
  pages: ['/'],
  services: ['/', '/servicios'],
  projects: ['/', '/portafolio'],
  posts: ['/', '/blog'],
  testimonials: ['/'],
  faqs: ['/', '/preguntas-frecuentes'],
  'team-members': ['/', '/equipo'],
  plans: ['/', '/servicios'],
  banners: ['/'],
  videos: ['/'],
  categories: ['/blog', '/portafolio'],
}

export const revalidatePage: CollectionAfterChangeHook = ({
  doc,
  previousDoc,
  req: { payload, context },
  collection,
}) => {
  if (context?.disableRevalidate) return doc

  const name = collection.slug

  try {
    revalidateTag(`collection:${name}`, PURGE)
    revalidateTag('global:navigation', PURGE)

    const slug = typeof doc?.slug === 'string' ? doc.slug : null
    const current = pathFor(name, slug)
    if (current) revalidatePath(current)

    // Si el slug cambió, la ruta antigua queda cacheada apuntando a un 404.
    const prevSlug = typeof previousDoc?.slug === 'string' ? previousDoc.slug : null
    if (prevSlug && prevSlug !== slug) {
      const previous = pathFor(name, prevSlug)
      if (previous) revalidatePath(previous)
    }

    for (const path of INDEX_PATHS[name] ?? []) revalidatePath(path)

    // El sitemap se regenera para que la URL nueva se indexe sin esperar al ISR.
    revalidatePath('/sitemap.xml')
  } catch (error) {
    payload.logger.error({ err: error }, 'Fallo al revalidar caché tras cambio')
  }

  return doc
}

export const revalidateDelete: CollectionAfterDeleteHook = ({
  doc,
  req: { payload, context },
  collection,
}) => {
  if (context?.disableRevalidate) return doc

  const name = collection.slug

  try {
    revalidateTag(`collection:${name}`, PURGE)
    const path = pathFor(name, typeof doc?.slug === 'string' ? doc.slug : null)
    if (path) revalidatePath(path)
    for (const indexPath of INDEX_PATHS[name] ?? []) revalidatePath(indexPath)
    revalidatePath('/sitemap.xml')
  } catch (error) {
    payload.logger.error({ err: error }, 'Fallo al revalidar caché tras borrado')
  }

  return doc
}

/** Los globals (menú, footer, ajustes) afectan a todas las rutas. */
export const revalidateGlobal: GlobalAfterChangeHook = ({
  doc,
  req: { payload, context },
  global,
}) => {
  if (context?.disableRevalidate) return doc

  try {
    revalidateTag(`global:${global.slug}`, PURGE)
    // El header y el footer están en el layout: cambian en todo el sitio.
    revalidatePath('/', 'layout')
  } catch (error) {
    payload.logger.error({ err: error }, 'Fallo al revalidar caché tras cambio global')
  }

  return doc
}
