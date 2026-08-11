import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { RenderBlocks } from '@/features/blocks/render-blocks'
import { getPageBySlug, getSettings } from '@/lib/queries'
import { buildMetadata } from '@/lib/seo'

/**
 * Página de inicio.
 *
 * Es un documento del CMS con el slug reservado `home`, no un componente con
 * secciones fijas. El editor puede reordenar, añadir o quitar secciones enteras
 * de la portada sin tocar código, que es el requisito central del proyecto.
 */

// ISR: se sirve estática y se regenera cada hora como red de seguridad. La
// invalidación real es inmediata vía revalidateTag desde los hooks de Payload.
export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const [page, settings] = await Promise.all([getPageBySlug('home'), getSettings().catch(() => null)])

  return buildMetadata({
    meta: page?.meta,
    fallbackTitle: settings?.defaultTitle || 'Drakotic — Software, apps y automatización con IA',
    fallbackDescription: settings?.defaultDescription,
    path: '/',
    settings,
  })
}

export default async function HomePage() {
  const page = await getPageBySlug('home')

  if (!page) {
    // Sin el documento `home` no hay portada. Un 404 explícito es mejor que una
    // página en blanco que parece un error de despliegue.
    notFound()
  }

  return <RenderBlocks blocks={page.layout} />
}

