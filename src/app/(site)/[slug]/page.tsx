import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Breadcrumbs } from '@/components/layout/breadcrumbs'
import { RenderBlocks } from '@/features/blocks/render-blocks'
import { getPageBySlug, getPageSlugs, getSettings } from '@/lib/queries'
import { breadcrumbsFor, buildMetadata } from '@/lib/seo'

export const revalidate = 3600

/** Rutas reservadas por páginas con plantilla propia. */
const RESERVED = new Set([
  'home',
  'servicios',
  'portafolio',
  'blog',
  'equipo',
  'contacto',
  'preguntas-frecuentes',
  'admin',
])

/**
 * Prerrenderiza en build todas las páginas del CMS. `dynamicParams` sigue
 * activo por defecto, así una página publicada después del deploy se genera
 * bajo demanda en la primera visita.
 */
export async function generateStaticParams() {
  const pages = await getPageSlugs().catch(() => [])
  return pages
    .filter((page) => !RESERVED.has(page.slug))
    .map((page) => ({ slug: page.slug }))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const [page, settings] = await Promise.all([getPageBySlug(slug), getSettings().catch(() => null)])

  if (!page) return { title: 'Página no encontrada' }

  return buildMetadata({
    meta: page.meta,
    fallbackTitle: page.title,
    path: `/${slug}`,
    settings,
  })
}

export default async function DynamicPage({ params }: Props) {
  const { slug } = await params

  if (RESERVED.has(slug)) notFound()

  const page = await getPageBySlug(slug)
  if (!page) notFound()

  return (
    <>
      {page.showBreadcrumbs !== false ? (
        <div className="container-page pt-10">
          <Breadcrumbs items={breadcrumbsFor({ name: page.title, href: `/${slug}` })} />
        </div>
      ) : null}

      <RenderBlocks blocks={page.layout} />
    </>
  )
}
