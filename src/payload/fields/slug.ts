import type { CollectionBeforeValidateHook, Field } from 'payload'
import { slugify } from '@/lib/utils'

/**
 * Campo slug con generación automática desde otro campo.
 *
 * Se resuelve en `beforeValidate` a nivel de campo en lugar de con un
 * componente de admin custom: así el slug también se genera correctamente
 * cuando el documento se crea desde la Local API (el seed) y no solo desde el
 * panel.
 */
export function slugField(sourceField = 'title'): Field {
  return {
    name: 'slug',
    type: 'text',
    required: true,
    unique: true,
    index: true,
    admin: {
      position: 'sidebar',
      description: 'Se genera automáticamente desde el título. Editable.',
    },
    hooks: {
      beforeValidate: [
        ({ value, data, originalDoc }) => {
          if (typeof value === 'string' && value.length > 0) return slugify(value)
          const source = (data?.[sourceField] ?? originalDoc?.[sourceField]) as unknown
          if (typeof source === 'string' && source.length > 0) return slugify(source)
          return value
        },
      ],
    },
  }
}

/**
 * Impide que se publiquen dos documentos con el mismo slug en colecciones con
 * borradores, donde `unique` no alcanza porque las versiones conviven.
 */
export const ensureUniqueSlug: CollectionBeforeValidateHook = async ({
  data,
  req,
  originalDoc,
  collection,
}) => {
  if (!data?.slug || !collection) return data

  const existing = await req.payload.find({
    collection: collection.slug as Parameters<typeof req.payload.find>[0]['collection'],
    where: { slug: { equals: data.slug } },
    limit: 1,
    depth: 0,
    pagination: false,
    overrideAccess: true,
  })

  const clash = (existing.docs as { id: number }[]).find((doc) => doc.id !== originalDoc?.id)
  if (clash) {
    throw new Error(`El slug "${data.slug}" ya está en uso. Elige otro.`)
  }

  return data
}
