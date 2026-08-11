import type { CollectionConfig } from 'payload'
import { authenticated, publishedOrAuthenticated } from '../access'
import { serviceBlocks } from '../blocks'
import { iconField } from '../fields/icon'
import { basicEditor } from '../fields/richText'
import { slugField } from '../fields/slug'
import { revalidateDelete, revalidatePage } from '../hooks/revalidate'

export const Services: CollectionConfig = {
  slug: 'services',
  labels: { singular: 'Servicio', plural: 'Servicios' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'order', 'featured', '_status'],
    group: 'Contenido',
    description: 'Cada servicio genera su propia página en /servicios/[slug].',
    livePreview: { url: ({ data }) => `/servicios/${data?.slug ?? ''}` },
    preview: (doc) => `/servicios/${doc?.slug as string}`,
  },
  access: {
    read: publishedOrAuthenticated,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  versions: { drafts: { autosave: { interval: 375 } }, maxPerDoc: 20 },
  defaultSort: 'order',
  hooks: { afterChange: [revalidatePage], afterDelete: [revalidateDelete] },
  fields: [
    { name: 'title', type: 'text', required: true, label: 'Nombre del servicio' },
    slugField('title'),
    {
      name: 'shortTitle',
      type: 'text',
      label: 'Nombre corto',
      maxLength: 28,
      admin: {
        position: 'sidebar',
        description:
          'Para el menú de navegación, que debe caber en una sola línea en desktop. Ej: "Desarrollo web".',
      },
    },
    {
      name: 'order',
      type: 'number',
      defaultValue: 0,
      label: 'Orden',
      admin: { position: 'sidebar', step: 1 },
    },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
      label: 'Destacado',
      admin: { position: 'sidebar', description: 'Ocupa la celda grande del bento de la home.' },
    },
    iconField({ required: true, admin: { position: 'sidebar' } }),
    {
      name: 'summary',
      type: 'textarea',
      required: true,
      label: 'Resumen',
      maxLength: 180,
      admin: {
        description:
          'Una frase. Aparece en las tarjetas de la home y en los resultados de búsqueda.',
      },
    },
    {
      name: 'heroHeading',
      type: 'textarea',
      label: 'Titular de la página',
      maxLength: 90,
      admin: { description: 'Si se deja vacío se usa el nombre del servicio.' },
    },
    {
      name: 'heroSubheading',
      type: 'textarea',
      label: 'Subtítulo de la página',
      maxLength: 200,
    },
    {
      name: 'heroMedia',
      type: 'upload',
      relationTo: 'media',
      label: 'Imagen principal',
    },
    {
      name: 'deliverables',
      type: 'array',
      label: 'Qué incluye',
      maxRows: 10,
      labels: { singular: 'Entregable', plural: 'Entregables' },
      admin: {
        description: 'Lista concreta de lo que recibe el cliente. Se muestra como rejilla, no como viñetas.',
      },
      fields: [
        { name: 'label', type: 'text', required: true, label: 'Entregable', maxLength: 70 },
        { name: 'detail', type: 'text', label: 'Detalle', maxLength: 120 },
      ],
    },
    {
      name: 'technologies',
      type: 'array',
      label: 'Tecnologías',
      maxRows: 12,
      admin: {
        description:
          'Solo el nombre. Sin porcentajes de dominio: nadie domina una tecnología al 100% y esa barra resta credibilidad.',
      },
      fields: [
        { name: 'name', type: 'text', required: true, label: 'Nombre', maxLength: 30 },
        {
          name: 'logo',
          type: 'upload',
          relationTo: 'media',
          label: 'Logo',
          admin: { description: 'Opcional. Si no hay logo se muestra el nombre en tipografía mono.' },
        },
      ],
    },
    {
      name: 'intro',
      type: 'richText',
      editor: basicEditor,
      label: 'Introducción',
      admin: { description: 'Dos o tres párrafos. El detalle largo va en los bloques de abajo.' },
    },
    {
      name: 'layout',
      type: 'blocks',
      label: 'Secciones adicionales',
      labels: { singular: 'Bloque', plural: 'Bloques' },
      blocks: serviceBlocks,
      admin: { initCollapsed: true },
    },
  ],
}
