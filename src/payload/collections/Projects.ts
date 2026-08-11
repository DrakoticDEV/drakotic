import type { CollectionConfig } from 'payload'
import { authenticated, publishedOrAuthenticated } from '../access'
import { basicEditor, richEditor } from '../fields/richText'
import { slugField } from '../fields/slug'
import { revalidateDelete, revalidatePage } from '../hooks/revalidate'

/**
 * Portafolio con estructura de caso de estudio.
 *
 * El sitio actual lista 14 proyectos como nombre + imagen y nada más, lo que no
 * convence a nadie que esté evaluando contratar. Aquí el modelo obliga a lo
 * mínimo que hace creíble un proyecto: cuál era el problema, qué se hizo y qué
 * resultado dio. `challenge` y `solution` son obligatorios por eso.
 */
export const Projects: CollectionConfig = {
  slug: 'projects',
  labels: { singular: 'Proyecto', plural: 'Portafolio' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'client', 'year', 'featured', '_status'],
    group: 'Contenido',
    livePreview: { url: ({ data }) => `/portafolio/${data?.slug ?? ''}` },
    preview: (doc) => `/portafolio/${doc?.slug as string}`,
  },
  access: {
    read: publishedOrAuthenticated,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  versions: { drafts: { autosave: { interval: 375 } }, maxPerDoc: 20 },
  defaultSort: '-year',
  hooks: { afterChange: [revalidatePage], afterDelete: [revalidateDelete] },
  fields: [
    { name: 'title', type: 'text', required: true, label: 'Nombre del proyecto' },
    slugField('title'),
    {
      type: 'row',
      fields: [
        { name: 'client', type: 'text', required: true, label: 'Cliente', admin: { width: '50%' } },
        {
          name: 'year',
          type: 'number',
          required: true,
          label: 'Año',
          min: 2015,
          max: 2100,
          admin: { width: '25%', step: 1 },
        },
        {
          name: 'featured',
          type: 'checkbox',
          defaultValue: false,
          label: 'Destacado',
          admin: { width: '25%' },
        },
      ],
    },
    {
      name: 'categories',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
      label: 'Categorías',
      filterOptions: { scope: { contains: 'portfolio' } },
      admin: { position: 'sidebar' },
    },
    {
      name: 'services',
      type: 'relationship',
      relationTo: 'services',
      hasMany: true,
      label: 'Servicios aplicados',
      admin: {
        position: 'sidebar',
        description: 'Conecta el proyecto con los servicios: alimenta el "trabajo relacionado".',
      },
    },
    {
      name: 'summary',
      type: 'textarea',
      required: true,
      label: 'Resumen',
      maxLength: 180,
      admin: { description: 'Una frase para la tarjeta del portafolio.' },
    },
    {
      name: 'cover',
      type: 'upload',
      relationTo: 'media',
      required: true,
      label: 'Imagen de portada',
      admin: { description: 'Formato horizontal 16:9 o 4:3. Es la imagen de la tarjeta y del Open Graph.' },
    },
    {
      name: 'challenge',
      type: 'richText',
      editor: basicEditor,
      required: true,
      label: 'El reto',
      admin: { description: 'Qué problema tenía el cliente antes de empezar.' },
    },
    {
      name: 'solution',
      type: 'richText',
      editor: richEditor,
      required: true,
      label: 'La solución',
      admin: { description: 'Qué se construyó y por qué se decidió así.' },
    },
    {
      name: 'results',
      type: 'array',
      label: 'Resultados',
      maxRows: 4,
      labels: { singular: 'Resultado', plural: 'Resultados' },
      admin: {
        description:
          'Solo datos reales que el cliente pueda confirmar. Si no hay métricas, deja la sección vacía: es mejor que un número inventado.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'value', type: 'text', required: true, label: 'Valor', maxLength: 12, admin: { width: '30%' } },
            { name: 'label', type: 'text', required: true, label: 'Qué mide', maxLength: 60, admin: { width: '70%' } },
          ],
        },
      ],
    },
    {
      name: 'gallery',
      type: 'array',
      label: 'Galería',
      maxRows: 10,
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media', required: true, label: 'Imagen' },
        { name: 'caption', type: 'text', label: 'Pie de foto', maxLength: 140 },
      ],
    },
    {
      name: 'video',
      type: 'relationship',
      relationTo: 'videos',
      label: 'Video del proyecto',
    },
    {
      name: 'technologies',
      type: 'array',
      label: 'Tecnologías',
      maxRows: 12,
      fields: [{ name: 'name', type: 'text', required: true, label: 'Nombre', maxLength: 30 }],
    },
    {
      name: 'testimonial',
      type: 'relationship',
      relationTo: 'testimonials',
      label: 'Testimonio del cliente',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'liveUrl',
          type: 'text',
          label: 'URL en producción',
          admin: { width: '50%', description: 'Incluye https://' },
        },
        {
          name: 'liveUrlLabel',
          type: 'text',
          label: 'Texto del enlace',
          maxLength: 30,
          admin: { width: '50%', description: 'Ej: Ver sitio · Ver en App Store' },
        },
      ],
    },
  ],
}
