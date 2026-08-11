import type { CollectionConfig } from 'payload'
import { authenticated, publicRead } from '../access'
import { basicEditor } from '../fields/richText'
import { revalidateDelete, revalidatePage } from '../hooks/revalidate'

export const Faqs: CollectionConfig = {
  slug: 'faqs',
  labels: { singular: 'Pregunta frecuente', plural: 'Preguntas frecuentes' },
  admin: {
    useAsTitle: 'question',
    defaultColumns: ['question', 'topic', 'order'],
    group: 'Contenido',
    description: 'Alimentan el acordeón del sitio y el schema.org FAQPage.',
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
    {
      name: 'question',
      type: 'text',
      required: true,
      label: 'Pregunta',
      maxLength: 120,
      admin: { description: 'Redáctala como la escribiría el cliente en Google.' },
    },
    {
      name: 'answer',
      type: 'richText',
      editor: basicEditor,
      required: true,
      label: 'Respuesta',
      admin: {
        description:
          'Responde en las dos primeras frases. Google usa el inicio de la respuesta en los resultados enriquecidos.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'topic',
          type: 'select',
          required: true,
          defaultValue: 'general',
          label: 'Tema',
          options: [
            { label: 'General', value: 'general' },
            { label: 'Desarrollo web', value: 'web' },
            { label: 'Aplicaciones', value: 'apps' },
            { label: 'Automatización e IA', value: 'ia' },
            { label: 'Marketing digital', value: 'marketing' },
            { label: 'Precios y pagos', value: 'precios' },
            { label: 'Soporte', value: 'soporte' },
          ],
          admin: { width: '60%' },
        },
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
      name: 'service',
      type: 'relationship',
      relationTo: 'services',
      label: 'Servicio relacionado',
      admin: { description: 'Si se define, la pregunta aparece en la página de ese servicio.' },
    },
  ],
}
