import type { CollectionConfig } from 'payload'
import { authenticated, publicRead } from '../access'
import { linkField } from '../fields/link'
import { revalidateDelete, revalidatePage } from '../hooks/revalidate'

/**
 * Planes y precios como colección propia, no como array dentro del servicio.
 *
 * Razón: los mismos planes se muestran en la página del servicio, en una página
 * de precios y en bloques de la home. Con un array anidado habría que
 * duplicarlos y mantenerlos sincronizados a mano.
 */
export const Plans: CollectionConfig = {
  slug: 'plans',
  labels: { singular: 'Plan', plural: 'Planes y precios' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'service', 'price', 'highlighted', 'order'],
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
    { name: 'name', type: 'text', required: true, label: 'Nombre del plan' },
    {
      name: 'tagline',
      type: 'textarea',
      required: true,
      label: 'Para quién es',
      maxLength: 130,
      admin: { description: 'Una frase que ayude a elegir. Ej: "Para empezar a vender en línea".' },
    },
    {
      name: 'service',
      type: 'relationship',
      relationTo: 'services',
      label: 'Servicio',
      admin: { position: 'sidebar' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'priceMode',
          type: 'select',
          required: true,
          defaultValue: 'fixed',
          label: 'Tipo de precio',
          options: [
            { label: 'Precio fijo', value: 'fixed' },
            { label: 'Desde', value: 'from' },
            { label: 'A cotizar', value: 'quote' },
          ],
          admin: { width: '40%' },
        },
        {
          name: 'price',
          type: 'number',
          label: 'Precio en COP',
          min: 0,
          admin: {
            width: '35%',
            step: 1000,
            condition: (_, siblingData) => siblingData?.priceMode !== 'quote',
            description: 'Sin puntos ni símbolo. Ej: 350000',
          },
        },
        {
          name: 'period',
          type: 'select',
          defaultValue: 'month',
          label: 'Periodicidad',
          options: [
            { label: 'Al mes', value: 'month' },
            { label: 'Pago único', value: 'once' },
            { label: 'Al año', value: 'year' },
          ],
          admin: {
            width: '25%',
            condition: (_, siblingData) => siblingData?.priceMode !== 'quote',
          },
        },
      ],
    },
    {
      name: 'features',
      type: 'array',
      required: true,
      minRows: 1,
      label: 'Qué incluye',
      labels: { singular: 'Característica', plural: 'Características' },
      fields: [
        { name: 'label', type: 'text', required: true, label: 'Característica', maxLength: 90 },
        {
          name: 'highlight',
          type: 'checkbox',
          defaultValue: false,
          label: 'Resaltar',
          admin: { description: 'Marca lo que diferencia este plan del anterior.' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'highlighted',
          type: 'checkbox',
          defaultValue: false,
          label: 'Plan recomendado',
          admin: { width: '50%', description: 'Solo uno por grupo debería estar marcado.' },
        },
        {
          name: 'order',
          type: 'number',
          defaultValue: 0,
          label: 'Orden',
          admin: { width: '50%', step: 1 },
        },
      ],
    },
    {
      name: 'badge',
      type: 'text',
      label: 'Etiqueta',
      maxLength: 20,
      admin: { description: 'Ej: Más elegido. Opcional y corta.' },
    },
    linkField({ overrides: { label: 'Botón del plan' } }),
  ],
}
