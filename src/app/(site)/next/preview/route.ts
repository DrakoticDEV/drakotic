import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import type { NextRequest } from 'next/server'
import { getPayloadClient } from '@/lib/payload'

/**
 * Activa el modo borrador para el preview en vivo del CMS.
 *
 * Doble verificación intencional:
 *
 * 1. `secret` debe coincidir con PREVIEW_SECRET. Evita que alguien active el
 *    modo borrador adivinando la URL.
 * 2. La cookie de sesión de Payload debe pertenecer a un usuario válido. El
 *    secreto por sí solo podría filtrarse en un historial o un log; exigir
 *    sesión real garantiza que quien ve borradores está autenticado en el panel.
 *
 * El destino se valida para que sea una ruta interna: sin eso, esto sería un
 * open redirect que se podría usar para phishing desde el dominio de Drakotic.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const secret = searchParams.get('secret')
  const path = searchParams.get('path') || '/'

  if (!process.env.PREVIEW_SECRET || secret !== process.env.PREVIEW_SECRET) {
    return new Response('Secreto de preview inválido.', { status: 401 })
  }

  if (!path.startsWith('/') || path.startsWith('//')) {
    return new Response('Ruta de destino inválida.', { status: 400 })
  }

  try {
    const payload = await getPayloadClient()
    const { user } = await payload.auth({
      headers: request.headers,
    })

    if (!user) {
      return new Response('Necesitas iniciar sesión en el panel para ver borradores.', {
        status: 403,
      })
    }
  } catch {
    return new Response('No se pudo verificar la sesión.', { status: 403 })
  }

  const draft = await draftMode()
  draft.enable()

  redirect(path)
}
