import type { CollectionConfig } from 'payload'
import { authenticated, publicRead } from '../access'
import { slugField } from '../fields/slug'

/**
 * Taxonomía compartida entre blog y portafolio. Una sola colección con un
 * campo `scope` en lugar de dos colecciones separadas: el editor administra
 * las categorías en un único sitio y los filtros del front las consultan por
 * scope.
 */
export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: 'Categoría', plural: 'Categorías' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'scope', 'slug'],
    group: 'Contenido',
  },
  access: {
    read: publicRead,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      label: 'Nombre',
    },
    slugField('title'),
    {
      name: 'scope',
      type: 'select',
      required: true,
      defaultValue: 'blog',
      label: 'Se usa en',
      hasMany: true,
      options: [
        { label: 'Blog', value: 'blog' },
        { label: 'Portafolio', value: 'portfolio' },
      ],
    },
    {
      name: 'description',
      type: 'textarea',
      label: 'Descripción',
      maxLength: 200,
      admin: { description: 'Se usa como meta description en la página de la categoría.' },
    },
  ],
}
