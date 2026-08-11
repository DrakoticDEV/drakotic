import type { CollectionConfig } from 'payload'
import { authenticated, publicRead } from '../access'

export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  labels: { singular: 'Testimonio', plural: 'Testimonios' },
  admin: {
    useAsTitle: 'authorName',
    defaultColumns: ['authorName', 'company', 'featured'],
    group: 'Prueba social',
  },
  access: {
    read: publicRead,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  fields: [
    {
      name: 'quote',
      type: 'textarea',
      required: true,
      label: 'Testimonio',
      // 240 caracteres ≈ 3 líneas. Una cita de landing es un fragmento que se
      // lee de un vistazo, no la reseña completa.
      maxLength: 240,
      admin: {
        description:
          'Máximo 3 líneas. Si la cita original es más larga, recórtala al fragmento con más fuerza.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'authorName',
          type: 'text',
          required: true,
          label: 'Nombre',
          admin: { width: '50%' },
        },
        {
          name: 'authorRole',
          type: 'text',
          required: true,
          label: 'Cargo',
          admin: {
            width: '50%',
            description: 'Obligatorio: una cita firmada solo con el nombre no tiene autoridad.',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'company', type: 'text', label: 'Empresa', admin: { width: '50%' } },
        {
          name: 'featured',
          type: 'checkbox',
          defaultValue: false,
          label: 'Destacado',
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'avatar',
      type: 'upload',
      relationTo: 'media',
      label: 'Foto',
      admin: { description: 'Opcional. Si no hay foto se muestran las iniciales.' },
    },
    {
      name: 'companyLogo',
      type: 'upload',
      relationTo: 'media',
      label: 'Logo de la empresa',
    },
    {
      name: 'project',
      type: 'relationship',
      relationTo: 'projects',
      label: 'Proyecto relacionado',
    },
  ],
}
