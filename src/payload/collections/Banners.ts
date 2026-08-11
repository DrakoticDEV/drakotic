import type { CollectionConfig } from 'payload'
import { authenticated, publicRead } from '../access'
import { linkField } from '../fields/link'
import { revalidateDelete, revalidatePage } from '../hooks/revalidate'

/**
 * Banda de anuncio del sitio.
 *
 * La ventana de vigencia (`startsAt` / `endsAt`) existe para que el editor
 * programe una promoción y no tenga que acordarse de bajarla. El filtrado por
 * fecha se hace en la consulta del servidor, no en el cliente: un banner
 * caducado no debe llegar ni al HTML.
 */
export const Banners: CollectionConfig = {
  slug: 'banners',
  labels: { singular: 'Banner', plural: 'Banners' },
  admin: {
    useAsTitle: 'internalName',
    defaultColumns: ['internalName', 'active', 'startsAt', 'endsAt'],
    group: 'Contenido',
  },
  access: {
    read: publicRead,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  hooks: { afterChange: [revalidatePage], afterDelete: [revalidateDelete] },
  fields: [
    {
      name: 'internalName',
      type: 'text',
      required: true,
      label: 'Nombre interno',
      admin: { description: 'Solo para identificarlo en el panel. No se muestra en el sitio.' },
    },
    {
      name: 'message',
      type: 'text',
      required: true,
      label: 'Mensaje',
      maxLength: 110,
      admin: { description: 'Corto: debe caber en una línea en móvil sin recortarse.' },
    },
    {
      name: 'variant',
      type: 'select',
      defaultValue: 'neutral',
      required: true,
      label: 'Estilo',
      options: [
        { label: 'Neutro', value: 'neutral' },
        { label: 'Marca', value: 'brand' },
        { label: 'Destacado (ember)', value: 'ember' },
      ],
      admin: {
        description:
          'El estilo ember es el único uso del naranja de marca fuera del logo. Uno por página como máximo.',
      },
    },
    {
      name: 'dismissible',
      type: 'checkbox',
      defaultValue: true,
      label: 'El visitante puede cerrarlo',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'active',
          type: 'checkbox',
          defaultValue: false,
          label: 'Activo',
          admin: { width: '33%' },
        },
        {
          name: 'startsAt',
          type: 'date',
          label: 'Desde',
          admin: { width: '33%', date: { pickerAppearance: 'dayAndTime' } },
        },
        {
          name: 'endsAt',
          type: 'date',
          label: 'Hasta',
          admin: { width: '34%', date: { pickerAppearance: 'dayAndTime' } },
        },
      ],
    },
    linkField(),
  ],
}
