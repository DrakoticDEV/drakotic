import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload as getPayloadInstance } from 'payload'
import { draftMode } from 'next/headers'

/**
 * Instancia de Payload compartida.
 *
 * `getPayload` ya memoiza internamente por proceso, así que en Vercel cada
 * instancia serverless reutiliza el mismo pool de conexiones entre
 * invocaciones calientes. Llamarlo por request es correcto y no abre
 * conexiones nuevas.
 */
export async function getPayloadClient() {
  return getPayloadInstance({ config })
}

/** ¿Estamos en preview de borradores? */
export async function isDraftMode(): Promise<boolean> {
  try {
    const { isEnabled } = await draftMode()
    return isEnabled
  } catch {
    return false
  }
}

/**
 * Envuelve una consulta en la caché de datos de Next con un tag por colección.
 *
 * Los hooks `afterChange` de Payload llaman a `revalidateTag('collection:x')`,
 * así que publicar en el CMS invalida exactamente lo que depende de esa
 * colección y nada más.
 *
 * En modo borrador se salta la caché por completo: el editor tiene que ver su
 * cambio sin publicar.
 */
export function cachedQuery<Args extends unknown[], Result>(
  keyParts: string[],
  tags: string[],
  fn: (...args: Args) => Promise<Result>,
) {
  const cached = unstable_cache(fn, keyParts, { tags, revalidate: 3600 })

  return async (...args: Args): Promise<Result> => {
    if (await isDraftMode()) return fn(...args)
    return cached(...args)
  }
}

export function collectionTag(slug: string): string {
  return `collection:${slug}`
}

export function globalTag(slug: string): string {
  return `global:${slug}`
}
