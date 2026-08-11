import type { CollectionConfig } from 'payload'
import { authenticated, publicRead } from '../access'
import { revalidateDelete, revalidatePage } from '../hooks/revalidate'

export const TeamMembers: CollectionConfig = {
  slug: 'team-members',
  labels: { singular: 'Miembro del equipo', plural: 'Equipo' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'role', 'area', 'order'],
    group: 'Contenido',
  },
  access: {
    read: publicRead,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  defaultSort: 'order',
  hooks: { afterChange: [revalidatePage], afterDelete: [revalidateDelete] },
  fields: [
    { name: 'name', type: 'text', required: true, label: 'Nombre' },
    {
      type: 'row',
      fields: [
        { name: 'role', type: 'text', required: true, label: 'Cargo', admin: { width: '60%' } },
        {
          name: 'order',
          type: 'number',
          defaultValue: 0,
          label: 'Orden',
          admin: { width: '40%', step: 1 },
        },
      ],
    },
    {
      name: 'area',
      type: 'select',
      required: true,
      defaultValue: 'desarrollo',
      label: 'Área',
      options: [
        { label: 'Dirección', value: 'direccion' },
        { label: 'Desarrollo', value: 'desarrollo' },
        { label: 'Diseño', value: 'diseno' },
        { label: 'Comunicación', value: 'comunicacion' },
        { label: 'Comercial', value: 'comercial' },
      ],
      admin: { description: 'Agrupa el equipo en la página /equipo.' },
    },
    {
      name: 'photo',
      type: 'upload',
      relationTo: 'media',
      label: 'Foto',
      admin: { description: 'Vertical 3:4. Si falta se muestran las iniciales sobre el color de marca.' },
    },
    {
      name: 'bio',
      type: 'textarea',
      label: 'Bio',
      maxLength: 260,
      admin: { description: 'Dos frases. Se revela al pasar el cursor sobre la tarjeta.' },
    },
    {
      name: 'skills',
      type: 'array',
      label: 'Especialidades',
      maxRows: 6,
      admin: {
        description:
          'Solo nombres. Sin nivel ni porcentaje: las barras de dominio del sitio anterior se eliminaron a propósito.',
      },
      fields: [{ name: 'name', type: 'text', required: true, label: 'Nombre', maxLength: 24 }],
    },
    {
      name: 'links',
      type: 'group',
      label: 'Enlaces',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'linkedin', type: 'text', label: 'LinkedIn', admin: { width: '50%' } },
            { name: 'github', type: 'text', label: 'GitHub', admin: { width: '50%' } },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'website', type: 'text', label: 'Sitio web', admin: { width: '50%' } },
            { name: 'email', type: 'email', label: 'Correo', admin: { width: '50%' } },
          ],
        },
      ],
    },
  ],
}
