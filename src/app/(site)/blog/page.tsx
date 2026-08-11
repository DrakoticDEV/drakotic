import type { Metadata } from 'next'
import { Suspense } from 'react'
import { PageHeader } from '@/components/layout/page-header'
import { CssReveal } from '@/components/motion/css-reveal'
import { Reveal } from '@/components/motion/reveal'
import { Section } from '@/components/ui/section'
import { PostGridSkeleton } from '@/components/ui/skeleton'
import { PostCard } from '@/features/shared/cards'
import { MediaImage } from '@/components/ui/media-image'
import { getPageHeader, getPosts, getSettings } from '@/lib/queries'
import { breadcrumbsFor, buildMetadata } from '@/lib/seo'
import { ROUTES } from '@/lib/site'
import { formatDate } from '@/lib/utils'
import Link from 'next/link'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings().catch(() => null)

  return buildMetadata({
    fallbackTitle: 'Blog',
    fallbackDescription:
      'Artículos sobre desarrollo de software, automatización con inteligencia artificial y tecnología para turismo, escritos por el equipo de Drakotic.',
    path: ROUTES.blog,
    settings,
  })
}

// `async` para poder leer la cabecera del CMS. El listado sigue detrás de su
// propio Suspense, así que la página no espera a los artículos para pintar.
export default async function BlogPage() {
  const cabecera = await getPageHeader('blog', {
    title: 'Lo que aprendemos construyendo',
    intro:
      'Notas técnicas, decisiones de arquitectura y lo que funciona (o no) automatizando procesos con inteligencia artificial.',
  })

  return (
    <>
      <PageHeader
        scene="blog"
        title={cabecera.title}
        intro={cabecera.intro}
        breadcrumbs={breadcrumbsFor({ name: 'Blog', href: ROUTES.blog })}
      />

      <Section>
        <Suspense fallback={<PostGridSkeleton count={6} />}>
          <PostList />
        </Suspense>
      </Section>
    </>
  )
}

async function PostList() {
  const posts = await getPosts({ limit: 60 })

  if (posts.length === 0) {
    return (
      <div className="rounded-card border border-dashed border-[var(--border-default)] px-6 py-16 text-center">
        <p className="font-display text-lg text-[var(--text-primary)]">
          Todavía no hay artículos publicados
        </p>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Estamos preparando el primero. Vuelve pronto.
        </p>
      </div>
    )
  }

  const [featured, ...rest] = posts

  return (
    <>
      {/* El artículo más reciente ocupa una fila completa con layout
          horizontal: rompe el patrón de rejilla y deja claro qué leer primero. */}
      {featured ? (
        <CssReveal className="mb-14">
          <article className="group">
            <Link
              href={ROUTES.post(featured.slug)}
              prefetch={false}
              className="grid items-center gap-8 lg:grid-cols-[1.2fr_1fr]"
            >
              <div className="rounded-card relative aspect-[16/9] overflow-hidden bg-[var(--surface-inset)]">
                <MediaImage
                  media={featured.cover}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 720px"
                  className="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>

              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2.5 font-mono text-xs text-[var(--text-tertiary)]">
                  <span className="text-[var(--accent-text)]">Más reciente</span>
                  {featured.publishedAt ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <time dateTime={featured.publishedAt}>{formatDate(featured.publishedAt)}</time>
                    </>
                  ) : null}
                </div>

                <h2 className="text-display-sm text-[var(--text-primary)] transition-colors duration-200 group-hover:text-[var(--accent-text)]">
                  {featured.title}
                </h2>

                <p className="max-w-[52ch] leading-relaxed text-[var(--text-secondary)]">
                  {featured.excerpt}
                </p>
              </div>
            </Link>
          </article>
        </CssReveal>
      ) : null}

      {rest.length > 0 ? (
        <ul className="grid gap-8 border-t border-[var(--border-subtle)] pt-14 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((post, index) => (
            <Reveal as="li" key={post.id} delay={Math.min(index, 3) * 0.06} className="h-full">
              <PostCard post={post} />
            </Reveal>
          ))}
        </ul>
      ) : null}
    </>
  )
}
