import type { CollectionConfig } from 'payload'
import sharp from 'sharp'
import { authenticated, publicRead } from '../access'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Archivo', plural: 'Imágenes y archivos' },
  admin: {
    group: 'Contenido',
    defaultColumns: ['filename', 'alt', 'updatedAt'],
    description:
      'Las imágenes se suben a Supabase Storage y se sirven optimizadas por next/image.',
  },
  access: {
    read: publicRead,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  upload: {
    // En producción el adaptador S3 intercepta la escritura; este directorio
    // solo se usa en desarrollo local.
    staticDir: 'public/media',
    mimeTypes: ['image/*', 'video/*', 'application/pdf'],
    // Permite recortes inteligentes: el punto focal se respeta al generar cada
    // tamaño, así un retrato no queda decapitado en el thumbnail 1:1.
    focalPoint: true,
    crop: true,
    adminThumbnail: 'thumbnail',
    imageSizes: [
      { name: 'thumbnail', width: 400, height: 400, position: 'centre', withoutEnlargement: true },
      { name: 'card', width: 768, withoutEnlargement: true },
      { name: 'feature', width: 1200, withoutEnlargement: true },
      { name: 'hero', width: 1920, withoutEnlargement: true },
      // Tamaño exacto que piden Open Graph y Twitter Cards.
      { name: 'og', width: 1200, height: 630, position: 'centre' },
    ],
  },
  hooks: {
    beforeChange: [
      /**
       * Genera un placeholder borroso de 16px en base64 al subir la imagen.
       *
       * Se calcula una sola vez en la subida, no en cada request. Pesa ~200
       * bytes y es lo que hace que durante la carga se vea una versión difusa
       * de la imagen real en lugar de un rectángulo gris. Es la diferencia
       * entre "está cargando" y "está roto".
       */
      async ({ data, req }) => {
        const file = req.file
        if (!file?.data || !file.mimetype?.startsWith('image/')) return data
        if (file.mimetype === 'image/svg+xml') return data

        try {
          const buffer = await sharp(file.data)
            .resize(16, 16, { fit: 'inside' })
            .webp({ quality: 40 })
            .toBuffer()
          return { ...data, blurDataURL: `data:image/webp;base64,${buffer.toString('base64')}` }
        } catch (error) {
          req.payload.logger.warn({ err: error }, 'No se pudo generar el placeholder borroso')
          return data
        }
      },
    ],
  },
  fields: [
    {
      name: 'blurDataURL',
      type: 'text',
      label: 'Placeholder borroso',
      admin: { hidden: true, readOnly: true },
    },
    {
      name: 'alt',
      type: 'text',
      required: true,
      label: 'Texto alternativo',
      admin: {
        description:
          'Describe la imagen para lectores de pantalla y buscadores. Si es puramente decorativa, escribe: decorativa',
      },
    },
    {
      name: 'caption',
      type: 'text',
      label: 'Pie de foto',
      admin: { description: 'Opcional. Se muestra bajo la imagen en artículos.' },
    },
    {
      name: 'credit',
      type: 'text',
      label: 'Crédito',
      admin: { description: 'Autoría de la fotografía, si aplica.' },
    },
  ],
}
