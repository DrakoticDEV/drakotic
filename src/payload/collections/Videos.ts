import type { CollectionConfig } from 'payload'
import { authenticated, publicRead } from '../access'

/**
 * Videos como colección propia en lugar de un campo suelto.
 *
 * Guardar el proveedor y el ID por separado permite renderizar una miniatura
 * propia con `next/image` y cargar el iframe solo al hacer clic (facade
 * pattern). Incrustar YouTube directo mete ~1.5 MB de JS de terceros y hunde
 * el LCP y el bloqueo de hilo principal en Lighthouse.
 */
export const Videos: CollectionConfig = {
  slug: 'videos',
  labels: { singular: 'Video', plural: 'Videos' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'provider', 'updatedAt'],
    group: 'Contenido',
  },
  access: {
    read: publicRead,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  fields: [
    { name: 'title', type: 'text', required: true, label: 'Título' },
    {
      name: 'provider',
      type: 'select',
      required: true,
      defaultValue: 'youtube',
      label: 'Origen',
      options: [
        { label: 'YouTube', value: 'youtube' },
        { label: 'Vimeo', value: 'vimeo' },
        { label: 'Archivo subido', value: 'file' },
      ],
    },
    {
      name: 'videoId',
      type: 'text',
      label: 'ID del video',
      admin: {
        condition: (_, siblingData) => siblingData?.provider !== 'file',
        description:
          'Solo el ID, no la URL completa. En https://youtu.be/dQw4w9WgXcQ el ID es dQw4w9WgXcQ',
      },
      validate: (value: unknown, { siblingData }: { siblingData?: { provider?: string } }) => {
        if (siblingData?.provider === 'file') return true
        if (typeof value !== 'string' || value.length === 0) return 'El ID es obligatorio.'
        if (/^https?:\/\//.test(value)) return 'Pega solo el ID, no la URL completa.'
        return true
      },
    },
    {
      name: 'file',
      type: 'upload',
      relationTo: 'media',
      label: 'Archivo de video',
      admin: { condition: (_, siblingData) => siblingData?.provider === 'file' },
    },
    {
      name: 'poster',
      type: 'upload',
      relationTo: 'media',
      label: 'Miniatura',
      admin: {
        description:
          'Recomendada. Se muestra hasta que el visitante pulsa play, así el reproductor no lastra la carga.',
      },
    },
    {
      name: 'description',
      type: 'textarea',
      label: 'Descripción',
      maxLength: 300,
      admin: { description: 'Se usa en el schema.org VideoObject.' },
    },
    {
      name: 'duration',
      type: 'number',
      label: 'Duración en segundos',
      min: 0,
      admin: { description: 'Opcional. Mejora el resultado enriquecido de video en Google.' },
    },
  ],
}
