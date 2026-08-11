import type { MetadataRoute } from 'next'
import { getPageSlugs, getPosts, getProjects, getServices } from '@/lib/queries'
import { siteUrl } from '@/lib/utils'

/**
 * Sitemap generado del contenido real.
 *
 * Las prioridades no son decorativas: reflejan la estructura del sitio. La home
 * y los servicios son las páginas que deben rankear; un artículo antiguo del
 * blog no compite con ellas.
 *
 * `lastModified` sale de `updatedAt` de cada documento, así Google sabe qué
 * volver a rastrear cuando el editor publica un cambio.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [pages, services, projects, posts] = await Promise.all([
    getPageSlugs().catch(() => []),
    getServices().catch(() => []),
    getProjects({ limit: 200 }).catch(() => []),
    getPosts({ limit: 500 }).catch(() => []),
  ])

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: siteUrl('/'), changeFrequency: 'weekly', priority: 1 },
    { url: siteUrl('/servicios'), changeFrequency: 'monthly', priority: 0.9 },
    { url: siteUrl('/portafolio'), changeFrequency: 'weekly', priority: 0.8 },
    { url: siteUrl('/blog'), changeFrequency: 'weekly', priority: 0.7 },
    { url: siteUrl('/equipo'), changeFrequency: 'monthly', priority: 0.6 },
    { url: siteUrl('/contacto'), changeFrequency: 'yearly', priority: 0.8 },
    { url: siteUrl('/preguntas-frecuentes'), changeFrequency: 'monthly', priority: 0.6 },
  ]

  const RESERVED = new Set(['home', 'servicios', 'portafolio', 'blog', 'equipo', 'contacto', 'preguntas-frecuentes'])

  return [
    ...staticRoutes,
    ...pages
      .filter((page) => !RESERVED.has(page.slug))
      .map((page) => ({
        url: siteUrl(`/${page.slug}`),
        lastModified: page.updatedAt,
        changeFrequency: 'monthly' as const,
        priority: 0.5,
      })),
    ...services.map((service) => ({
      url: siteUrl(`/servicios/${service.slug}`),
      lastModified: service.updatedAt,
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    })),
    ...projects.map((project) => ({
      url: siteUrl(`/portafolio/${project.slug}`),
      lastModified: project.updatedAt,
      changeFrequency: 'yearly' as const,
      priority: 0.7,
    })),
    ...posts.map((post) => ({
      url: siteUrl(`/blog/${post.slug}`),
      lastModified: post.updatedAtPublished ?? post.updatedAt,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
  ]
}
