import type { Block } from 'payload'
import { basicEditor, richEditor } from '../fields/richText'
import { linkField } from '../fields/link'

export const RichTextBlock: Block = {
  slug: 'richText',
  labels: { singular: 'Texto', plural: 'Bloques de texto' },
  fields: [
    {
      name: 'width',
      type: 'select',
      defaultValue: 'prose',
      label: 'Ancho',
      options: [
        { label: 'Lectura (65 caracteres)', value: 'prose' },
        { label: 'Ancho completo', value: 'wide' },
      ],
      admin: {
        description:
          'Lectura por defecto: una línea de más de 65 caracteres cansa y baja la comprensión.',
      },
    },
    { name: 'content', type: 'richText', required: true, editor: richEditor, label: 'Contenido' },
  ],
}

/** Dos columnas de texto. Alternativa al split-header, que está prohibido. */
export const ContentColumnsBlock: Block = {
  slug: 'contentColumns',
  labels: { singular: 'Columnas de texto', plural: 'Columnas de texto' },
  fields: [
    { name: 'heading', type: 'text', label: 'Titular', maxLength: 80 },
    {
      name: 'columns',
      type: 'array',
      required: true,
      minRows: 2,
      maxRows: 3,
      label: 'Columnas',
      fields: [
        { name: 'title', type: 'text', label: 'Título', maxLength: 60 },
        { name: 'content', type: 'richText', required: true, editor: basicEditor, label: 'Contenido' },
      ],
    },
  ],
}

export const MediaBlock: Block = {
  slug: 'mediaBlock',
  labels: { singular: 'Imagen o video', plural: 'Imágenes y videos' },
  fields: [
    {
      name: 'kind',
      type: 'select',
      defaultValue: 'image',
      required: true,
      label: 'Tipo',
      options: [
        { label: 'Imagen', value: 'image' },
        { label: 'Video', value: 'video' },
      ],
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      label: 'Imagen',
      admin: { condition: (_, siblingData) => siblingData?.kind === 'image' },
    },
    {
      name: 'video',
      type: 'relationship',
      relationTo: 'videos',
      label: 'Video',
      admin: { condition: (_, siblingData) => siblingData?.kind === 'video' },
    },
    {
      name: 'size',
      type: 'select',
      defaultValue: 'container',
      label: 'Tamaño',
      options: [
        { label: 'Dentro del contenedor', value: 'container' },
        { label: 'Ancho completo de pantalla', value: 'full' },
        { label: 'Estrecho (ancho de lectura)', value: 'narrow' },
      ],
    },
    {
      name: 'ratio',
      type: 'select',
      defaultValue: '16/9',
      label: 'Proporción',
      options: [
        { label: '16:9 panorámica', value: '16/9' },
        { label: '4:3', value: '4/3' },
        { label: '1:1 cuadrada', value: '1/1' },
        { label: '3:4 vertical', value: '3/4' },
        { label: '21:9 cinemática', value: '21/9' },
      ],
      admin: {
        description:
          'Se reserva el espacio antes de cargar para que la página no salte (CLS).',
      },
    },
    { name: 'caption', type: 'text', label: 'Pie de foto', maxLength: 160 },
  ],
}

export const CtaBlock: Block = {
  slug: 'cta',
  labels: { singular: 'Llamada a la acción', plural: 'Llamadas a la acción' },
  fields: [
    {
      name: 'variant',
      type: 'select',
      defaultValue: 'panel',
      required: true,
      label: 'Estilo',
      options: [
        { label: 'Panel con borde degradado', value: 'panel' },
        { label: 'Banda a ancho completo', value: 'band' },
        { label: 'Discreto en línea', value: 'inline' },
      ],
    },
    { name: 'heading', type: 'text', required: true, label: 'Titular', maxLength: 80 },
    { name: 'body', type: 'textarea', label: 'Texto', maxLength: 220 },
    {
      name: 'media',
      type: 'upload',
      relationTo: 'media',
      label: 'Imagen de fondo',
      admin: {
        condition: (_, siblingData) => siblingData?.variant === 'band',
        description:
          'Solo para la banda a ancho completo. La imagen ocupa toda la sección con un velo oscuro encima; sin ella la banda usa el violeta plano.',
      },
    },
    {
      name: 'links',
      type: 'array',
      required: true,
      minRows: 1,
      maxRows: 2,
      label: 'Botones',
      fields: [linkField({ appearance: true })],
    },
  ],
}

/**
 * Banda de clientes.
 *
 * Sin campo de categoría por diseño: el logo ES la credibilidad, poner
 * "Camaleón Travel — turismo" debajo no aporta nada que el visitante no vea ya.
 *
 * Admite nombre O logo porque la alternativa era esperar: Drakotic tiene 14
 * clientes reales y solo 3 logos digitalizados. Una banda con 3 logos se ve
 * pobre, e inventar el logo de una empresa real no es aceptable.
 */
export const LogoWallBlock: Block = {
  slug: 'logoWall',
  labels: { singular: 'Muro de logos', plural: 'Muros de logos' },
  fields: [
    { name: 'heading', type: 'text', label: 'Titular', maxLength: 70 },
    {
      name: 'display',
      type: 'select',
      defaultValue: 'marquee',
      label: 'Presentación',
      options: [
        { label: 'Marquesina en movimiento', value: 'marquee' },
        { label: 'Rejilla estática', value: 'grid' },
      ],
      admin: { description: 'Máximo una marquesina por página.' },
    },
    {
      name: 'logos',
      type: 'array',
      required: true,
      minRows: 3,
      label: 'Clientes',
      labels: { singular: 'Cliente', plural: 'Clientes' },
      admin: {
        description:
          'El nombre es obligatorio, el logo es opcional. Sin logo se compone el nombre en tipografía de marca; en cuanto subas el archivo sustituye al texto. Así la sección funciona desde el primer día sin esperar a reunir los 14 logos.',
      },
      fields: [
        { name: 'name', type: 'text', required: true, label: 'Nombre del cliente', maxLength: 40 },
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          label: 'Logo',
          admin: { description: 'SVG o PNG con fondo transparente. Si falta, se usa el nombre.' },
        },
        { name: 'url', type: 'text', label: 'Sitio web (opcional)' },
      ],
    },
  ],
}
