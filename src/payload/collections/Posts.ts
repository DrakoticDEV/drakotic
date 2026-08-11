import type { CollectionConfig } from 'payload'
import { authenticated, publishedOrAuthenticated } from '../access'
import { richEditor } from '../fields/richText'
import { slugField } from '../fields/slug'
import { revalidateDelete, revalidatePage } from '../hooks/revalidate'

export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: 'Artículo', plural: 'Blog' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'publishedAt', 'category', '_status'],
    group: 'Contenido',
    livePreview: { url: ({ data }) => `/blog/${data?.slug ?? ''}` },
    preview: (doc) => `/blog/${doc?.slug as string}`,
  },
  access: {
    read: publishedOrAuthenticated,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  versions: { drafts: { autosave: { interval: 375 } }, maxPerDoc: 30 },
  defaultSort: '-publishedAt',
  hooks: {
    afterChange: [revalidatePage],
    afterDelete: [revalidateDelete],
    beforeChange: [
      ({ data, operation }) => {
        // Al publicar por primera vez sin fecha explícita, se sella la de hoy.
        // Sin esto los artículos quedan sin `datePublished` en el JSON-LD.
        if (data?._status === 'published' && !data?.publishedAt) {
          return { ...data, publishedAt: new Date().toISOString() }
        }
        if (operation === 'update' && data?._status === 'published') {
          return { ...data, updatedAtPublished: new Date().toISOString() }
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'title', type: 'text', required: true, label: 'Título' },
    slugField('title'),
    {
      name: 'publishedAt',
      type: 'date',
      label: 'Fecha de publicación',
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime', displayFormat: 'd MMM yyyy HH:mm' },
      },
    },
    {
      name: 'updatedAtPublished',
      type: 'date',
      label: 'Última actualización',
      admin: { position: 'sidebar', readOnly: true, date: { displayFormat: 'd MMM yyyy' } },
    },
    {
      name: 'author',
      type: 'relationship',
      relationTo: 'users',
      label: 'Autor',
      admin: { position: 'sidebar' },
    },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'categories',
      label: 'Categoría',
      filterOptions: { scope: { contains: 'blog' } },
      admin: { position: 'sidebar' },
    },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
      label: 'Destacado',
      admin: { position: 'sidebar' },
    },
    {
      name: 'excerpt',
      type: 'textarea',
      required: true,
      label: 'Resumen',
      maxLength: 200,
      admin: { description: 'Aparece en la tarjeta del blog y como meta description si no defines otra.' },
    },
    {
      name: 'cover',
      type: 'upload',
      relationTo: 'media',
      required: true,
      label: 'Imagen de portada',
    },
    {
      name: 'content',
      type: 'richText',
      editor: richEditor,
      required: true,
      label: 'Contenido',
    },
    {
      name: 'relatedPosts',
      type: 'relationship',
      relationTo: 'posts',
      hasMany: true,
      maxDepth: 1,
      label: 'Artículos relacionados',
      // Evita que un artículo se recomiende a sí mismo.
      filterOptions: ({ id }) => (id ? { id: { not_equals: id } } : true),
    },
  ],
}
