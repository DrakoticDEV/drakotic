import type { Field } from 'payload'

type LinkOptions = {
  /** Añade el selector de estilo de botón (primario / secundario / texto). */
  appearance?: boolean
  overrides?: Partial<Field>
}

/**
 * Campo de enlace polimórfico: interno (referencia a un documento, así el slug
 * nunca queda roto si se renombra) o externo (URL manual).
 *
 * El tipo se elige con un radio y los campos irrelevantes se ocultan con
 * `condition`, que es lo que evita el clásico "URL vacía porque el editor no
 * sabía cuál de los dos campos llenar".
 */
export function linkField({ appearance = false, overrides = {} }: LinkOptions = {}): Field {
  const base: Field = {
    name: 'link',
    type: 'group',
    label: 'Enlace',
    fields: [
      {
        type: 'row',
        fields: [
          {
            name: 'type',
            type: 'radio',
            defaultValue: 'reference',
            options: [
              { label: 'Página del sitio', value: 'reference' },
              { label: 'URL externa', value: 'custom' },
            ],
            admin: { layout: 'horizontal', width: '50%' },
          },
          {
            name: 'label',
            type: 'text',
            required: true,
            label: 'Texto del enlace',
            admin: { width: '50%' },
          },
        ],
      },
      {
        name: 'reference',
        type: 'relationship',
        relationTo: ['pages', 'services', 'projects', 'posts'],
        label: 'Documento',
        admin: { condition: (_, siblingData) => siblingData?.type === 'reference' },
      },
      {
        name: 'url',
        type: 'text',
        label: 'URL',
        admin: {
          condition: (_, siblingData) => siblingData?.type === 'custom',
          description: 'Incluye https:// para enlaces externos.',
        },
        validate: (value: unknown, { siblingData }: { siblingData?: { type?: string } }) => {
          if (siblingData?.type !== 'custom') return true
          if (typeof value !== 'string' || value.length === 0) return 'La URL es obligatoria.'
          if (!/^(https?:\/\/|\/|mailto:|tel:)/.test(value)) {
            return 'Debe empezar por https://, /, mailto: o tel:'
          }
          return true
        },
      },
      {
        name: 'newTab',
        type: 'checkbox',
        label: 'Abrir en una pestaña nueva',
        defaultValue: false,
      },
    ],
  }

  if (appearance && base.type === 'group') {
    base.fields.push({
      name: 'appearance',
      type: 'select',
      defaultValue: 'primary',
      label: 'Estilo',
      options: [
        { label: 'Botón primario', value: 'primary' },
        { label: 'Botón secundario', value: 'secondary' },
        { label: 'Enlace de texto', value: 'ghost' },
      ],
    })
  }

  return { ...base, ...overrides } as Field
}
