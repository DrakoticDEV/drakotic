import type { GlobalConfig } from 'payload'
import { authenticated, publicRead } from '../access'
import { linkField } from '../fields/link'
import { revalidateGlobal } from '../hooks/revalidate'

export const Navigation: GlobalConfig = {
  slug: 'navigation',
  label: 'Menú de navegación',
  admin: {
    group: 'Estructura del sitio',
    description:
      'La barra debe caber en una sola línea en desktop: 5 elementos como máximo, etiquetas cortas.',
  },
  access: { read: publicRead, update: authenticated },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      name: 'items',
      type: 'array',
      required: true,
      maxRows: 5,
      label: 'Elementos del menú',
      labels: { singular: 'Elemento', plural: 'Elementos' },
      admin: {
        description: 'Máximo 5. Con más, el menú se parte en dos líneas y eso es un error de diseño.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'label',
              type: 'text',
              required: true,
              label: 'Etiqueta',
              maxLength: 22,
              admin: { width: '50%' },
            },
            {
              name: 'kind',
              type: 'select',
              required: true,
              defaultValue: 'link',
              label: 'Tipo',
              options: [
                { label: 'Enlace simple', value: 'link' },
                { label: 'Menú desplegable', value: 'dropdown' },
              ],
              admin: { width: '50%' },
            },
          ],
        },
        {
          name: 'href',
          type: 'text',
          label: 'Ruta',
          admin: {
            condition: (_, siblingData) => siblingData?.kind === 'link',
            description: 'Ruta interna empezando por / — ej: /portafolio',
          },
        },
        {
          name: 'description',
          type: 'text',
          label: 'Descripción del grupo',
          maxLength: 90,
          admin: {
            condition: (_, siblingData) => siblingData?.kind === 'dropdown',
            description: 'Se muestra dentro del desplegable, sobre la lista.',
          },
        },
        {
          name: 'children',
          type: 'array',
          label: 'Elementos del desplegable',
          maxRows: 8,
          admin: { condition: (_, siblingData) => siblingData?.kind === 'dropdown' },
          fields: [
            {
              name: 'source',
              type: 'select',
              required: true,
              defaultValue: 'services',
              label: 'Contenido',
              options: [
                { label: 'Todos los servicios publicados (automático)', value: 'services' },
                { label: 'Enlace manual', value: 'manual' },
              ],
              admin: {
                description:
                  'Automático: al publicar un servicio nuevo aparece en el menú sin tocar nada.',
              },
            },
            {
              name: 'label',
              type: 'text',
              label: 'Etiqueta',
              maxLength: 34,
              admin: { condition: (_, siblingData) => siblingData?.source === 'manual' },
            },
            {
              name: 'href',
              type: 'text',
              label: 'Ruta',
              admin: { condition: (_, siblingData) => siblingData?.source === 'manual' },
            },
            {
              name: 'summary',
              type: 'text',
              label: 'Descripción',
              maxLength: 80,
              admin: { condition: (_, siblingData) => siblingData?.source === 'manual' },
            },
          ],
        },
      ],
    },
    {
      name: 'cta',
      type: 'group',
      label: 'Botón de acción',
      fields: [linkField({ overrides: { name: 'link', label: 'Enlace del botón' } })],
    },
    /*
      No hay campo para el interruptor de tema.

      El sitio es oscuro siempre (`forcedTheme="dark"` en providers.tsx), así que
      una casilla que no controla nada solo confunde a quien edita. Si algún día
      vuelve el tema claro, vuelve también este campo.
    */
  ],
}
