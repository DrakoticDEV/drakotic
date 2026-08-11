import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Breadcrumbs } from '@/components/layout/breadcrumbs'
import { Reveal } from '@/components/motion/reveal'
import { Badge } from '@/components/ui/badge'
import { InitialsAvatar, MediaImage, resolveMedia } from '@/components/ui/media-image'
import { RichText } from '@/components/ui/rich-text'
import { Section } from '@/components/ui/section'
import { JsonLd, articleSchema, lexicalToPlainText } from '@/components/seo/json-ld'
import { PostCard } from '@/features/shared/cards'
import { getPostBySlug, getPosts, getPostsByIds, getSettings } from '@/lib/queries'
import { breadcrumbsFor, buildMetadata } from '@/lib/seo'
import { ROUTES } from '@/lib/site'
import { formatDate, readingTime } from '@/lib/utils'

export const revalidate = 3600

export async function generateStaticParams() {
  const posts = await getPosts({ limit: 200 }).catch(() => [])
  return posts.map((post) => ({ slug: post.slug }))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const [post, settings] = await Promise.all([
    getPostBySlug(slug),
    getSettings().catch(() => null),
  ])

  if (!post) return { title: 'Artículo no encontrado' }

  return buildMetadata({
    meta: post.meta,
    fallbackTitle: post.title,
    fallbackDescription: post.excerpt,
    fallbackImage: post.cover,
    path: ROUTES.post(slug),
    settings,
    type: 'article',
    publishedTime: post.publishedAt,
    modifiedTime: post.updatedAtPublished ?? post.updatedAt,
  })
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params
  const [post, settings] = await Promise.all([
    getPostBySlug(slug),
    getSettings().catch(() => null),
  ])
  if (!post) notFound()

  const relatedIds = (post.relatedPosts ?? [])
    .map((item) => (typeof item === 'number' ? item : item?.id))
    .filter((id): id is number => typeof id === 'number')

  // Si el editor no eligió relacionados, se rellena con los más recientes: la
  // página nunca termina en un callejón sin salida.
  const related =
    relatedIds.length > 0
      ? await getPostsByIds(relatedIds)
      : await getPosts({ limit: 3, excludeId: post.id })

  const author = typeof post.author === 'object' && post.author ? post.author : null
  const category = typeof post.category === 'object' && post.category ? post.category : null
  const avatar = resolveMedia(author?.avatar)
  const minutes = readingTime(lexicalToPlainText(post.content))

  return (
    <>
      <article>
        {/* ── Cabecera ─────────────────────────────────────────────────────── */}
        <div className="container-page pt-12">
          <Breadcrumbs
            items={breadcrumbsFor(
              { name: 'Blog', href: ROUTES.blog },
              { name: post.title, href: ROUTES.post(slug) },
            )}
          />

          <header className="mx-auto max-w-[70ch]">
            <div className="mb-5 flex flex-wrap items-center gap-3">
              {category ? <Badge variant="brand">{category.title}</Badge> : null}
              <span className="font-mono text-xs text-[var(--text-tertiary)]">
                {minutes} min de lectura
              </span>
            </div>

            <h1 className="text-display-lg text-[var(--text-primary)]">{post.title}</h1>

            <p className="text-lead mt-5 text-[var(--text-secondary)]">{post.excerpt}</p>

            <div className="mt-8 flex items-center gap-3 border-t border-[var(--border-subtle)] pt-6">
              {author ? (
                <>
                  {avatar ? (
                    <MediaImage
                      media={avatar}
                      sizes="40px"
                      width={40}
                      height={40}
                      className="size-10 rounded-full object-cover"
                    />
                  ) : (
                    <InitialsAvatar name={author.name} className="size-10 rounded-full text-xs" />
                  )}
                  <div>
                    <p className="text-sm font-medium text-[var(--text-primary)]">{author.name}</p>
                    <p className="text-xs text-[var(--text-tertiary)]">
                      {author.jobTitle ? `${author.jobTitle} · ` : ''}
                      {post.publishedAt ? (
                        <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
                      ) : null}
                    </p>
                  </div>
                </>
              ) : post.publishedAt ? (
                <time dateTime={post.publishedAt} className="text-sm text-[var(--text-tertiary)]">
                  {formatDate(post.publishedAt)}
                </time>
              ) : null}
            </div>
          </header>
        </div>

        {/* ── Portada ──────────────────────────────────────────────────────── */}
        <div className="container-page mt-10 md:mt-12">
          <div className="rounded-panel relative mx-auto aspect-[16/9] max-w-4xl overflow-hidden bg-[var(--surface-inset)]">
            <MediaImage
              media={post.cover}
              fill
              priority
              sizes="(max-width: 896px) 100vw, 896px"
              quality={82}
            />
          </div>
        </div>

        {/* ── Cuerpo ───────────────────────────────────────────────────────── */}
        <Section>
          <div className="mx-auto max-w-[70ch]">
            <RichText data={post.content} size="lg" />
          </div>
        </Section>
      </article>

      {/* ── Relacionados ───────────────────────────────────────────────────── */}
      {related.length > 0 ? (
        <Section className="border-t border-[var(--border-subtle)] bg-[var(--surface-raised)]">
          <Reveal>
            <h2 className="text-display-sm mb-10 text-[var(--text-primary)]">Seguir leyendo</h2>
          </Reveal>
          <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <li key={item.id} className="h-full">
                <PostCard post={item} />
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <JsonLd data={articleSchema(post, settings)} />
    </>
  )
}
