import type { GlobalConfig } from 'payload'
import { authenticated, publicRead } from '../access'
import { revalidateGlobal } from '../hooks/revalidate'

export const Footer: GlobalConfig = {
  slug: 'footer',
  label: 'Pie de página',
  admin: { group: 'Estructura del sitio' },
  access: { read: publicRead, update: authenticated },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      name: 'tagline',
      type: 'textarea',
      label: 'Frase de cierre',
      maxLength: 180,
      admin: { description: 'Acompaña al logo en la columna izquierda.' },
    },
    {
      name: 'columns',
      type: 'array',
      label: 'Columnas de enlaces',
      maxRows: 4,
      labels: { singular: 'Columna', plural: 'Columnas' },
      fields: [
        { name: 'title', type: 'text', required: true, label: 'Título', maxLength: 28 },
        {
          name: 'links',
          type: 'array',
          required: true,
          minRows: 1,
          maxRows: 8,
          label: 'Enlaces',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'label',
                  type: 'text',
                  required: true,
                  label: 'Etiqueta',
                  maxLength: 34,
                  admin: { width: '50%' },
                },
                {
                  name: 'href',
                  type: 'text',
                  required: true,
                  label: 'Ruta o URL',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              name: 'newTab',
              type: 'checkbox',
              defaultValue: false,
              label: 'Abrir en pestaña nueva',
            },
          ],
        },
      ],
    },
    {
      name: 'legalLinks',
      type: 'array',
      label: 'Enlaces legales',
      maxRows: 4,
      admin: { description: 'Aparecen en la línea inferior, junto al aviso de copyright.' },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'label',
              type: 'text',
              required: true,
              label: 'Etiqueta',
              maxLength: 40,
              admin: { width: '50%' },
            },
            {
              name: 'href',
              type: 'text',
              required: true,
              label: 'Ruta',
              admin: { width: '50%' },
            },
          ],
        },
      ],
    },
    {
      name: 'copyrightNotice',
      type: 'text',
      label: 'Aviso de copyright',
      maxLength: 90,
      admin: {
        description:
          'Sin el año: se calcula solo. El sitio anterior quedó congelado en "© 2024" justamente por escribirlo a mano.',
      },
    },
    {
      name: 'badges',
      type: 'array',
      label: 'Sellos y afiliaciones',
      maxRows: 4,
      admin: { description: 'Ej: Alianza TIC. Logo + enlace, sin etiquetas de categoría.' },
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media', required: true, label: 'Logo' },
        { name: 'url', type: 'text', label: 'Enlace' },
      ],
    },
  ],
}
