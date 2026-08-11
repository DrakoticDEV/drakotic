import type { Block } from 'payload'
import { basicEditor } from '../fields/richText'
import { iconField } from '../fields/icon'
import { linkField } from '../fields/link'

/**
 * HERO
 *
 * Los límites de longitud NO son decorativos: están alineados con las reglas
 * duras del design system (DESIGN.md §"Reglas de composición"). El hero admite
 * como máximo 4 elementos de texto y el subtítulo ~20 palabras, porque un hero
 * que desborda el viewport esconde el CTA. `maxLength` lo impone en el CMS en
 * lugar de confiar en que el editor lo recuerde.
 */
export const HeroBlock: Block = {
  slug: 'hero',
  labels: { singular: 'Hero', plural: 'Heros' },
  imageAltText: 'Sección principal de la página',
  fields: [
    {
      name: 'variant',
      type: 'select',
      defaultValue: 'split',
      label: 'Composición',
      required: true,
      options: [
        { label: 'Dividido (texto izquierda / visual derecha)', value: 'split' },
        { label: 'Centrado (manifiesto)', value: 'centered' },
        { label: 'Compacto (cabecera de página interna)', value: 'compact' },
      ],
      admin: {
        description:
          'Centrado solo para páginas tipo manifiesto. Para landing y servicios usa dividido.',
      },
    },
    {
      name: 'heading',
      type: 'textarea',
      required: true,
      label: 'Titular',
      maxLength: 60,
      admin: {
        description:
          'Máximo 2 líneas en desktop. 60 caracteres es el techo real a la escala del hero: con 90 rompía en cinco líneas.',
      },
    },
    {
      name: 'highlight',
      type: 'text',
      label: 'Palabra en segunda voz',
      maxLength: 40,
      admin: {
        description:
          'Debe existir dentro del titular. Se compone en itálica ligera, como una segunda voz de la misma tipografía. Funciona mejor con la última palabra o frase.',
      },
    },
    {
      name: 'subheading',
      type: 'textarea',
      label: 'Subtítulo',
      maxLength: 160,
      admin: {
        description:
          'Máximo ~20 palabras. Si no cabe el valor en 20 palabras, el mensaje no está claro.',
      },
    },
    {
      name: 'links',
      type: 'array',
      label: 'Botones',
      maxRows: 2,
      admin: { description: '1 primario y como máximo 1 secundario.' },
      fields: [linkField({ appearance: true })],
    },
    /**
     * Qué ocupa el escenario bajo el titular.
     *
     * Por defecto la escena dibujada, y es deliberado: la ilustración isométrica
     * encargada (ver `refs/brief-ilustracion-hero.md`) todavía no existe, y una
     * fotografía cualquiera no funciona en un escenario centrado a todo el
     * ancho — ese hueco pide una pieza con fondo transparente, no un rectángulo
     * fotográfico.
     *
     * Cuando llegue la ilustración: subirla, cambiar esto a "Imagen" y
     * seleccionarla. Sin tocar código, que es el contrato del brief.
     */
    {
      name: 'stage',
      type: 'select',
      defaultValue: 'scene',
      label: 'Escenario',
      options: [
        { label: 'Escena dibujada (por defecto)', value: 'scene' },
        { label: 'Imagen subida', value: 'media' },
      ],
      admin: {
        condition: (_, siblingData) => siblingData?.variant !== 'compact',
        description:
          'La escena se dibuja en el sitio y pesa unos pocos KB. Cambia a "Imagen" solo cuando exista la ilustración con fondo transparente.',
      },
    },
    {
      name: 'media',
      type: 'upload',
      relationTo: 'media',
      label: 'Imagen o video',
      admin: {
        condition: (_, siblingData) =>
          siblingData?.variant !== 'compact' && siblingData?.stage === 'media',
        description:
          'Debe tener FONDO TRANSPARENTE y proporción apaisada. Una fotografía en caja rectangular rompe la composición.',
      },
    },
  ],
}

/**
 * Ventajas.
 *
 * Se renderizan como filas en dos columnas separadas por hairlines, no como
 * tarjetas: el selector de columnas desapareció porque la composición ya no es
 * negociable — tres o cuatro columnas de tarjetas iguales era justo el patrón
 * que se eliminó.
 */
export const FeatureGridBlock: Block = {
  slug: 'featureGrid',
  labels: { singular: 'Rejilla de ventajas', plural: 'Rejillas de ventajas' },
  fields: [
    { name: 'heading', type: 'text', required: true, label: 'Titular', maxLength: 80 },
    { name: 'intro', type: 'textarea', label: 'Introducción', maxLength: 200 },
    {
      name: 'items',
      type: 'array',
      required: true,
      minRows: 2,
      maxRows: 12,
      label: 'Ventajas',
      labels: { singular: 'Ventaja', plural: 'Ventajas' },
      fields: [
        iconField({ required: true }),
        { name: 'title', type: 'text', required: true, label: 'Título', maxLength: 60 },
        {
          name: 'description',
          type: 'textarea',
          required: true,
          label: 'Descripción',
          maxLength: 180,
        },
      ],
    },
  ],
}

/**
 * MÉTRICAS
 *
 * `value` es numérico y `label` obligatorio para que el contador animado tenga
 * un destino real. `isEstimate` existe porque inventar precisión que la empresa
 * no puede sostener destruye credibilidad: si el dato es aproximado, la UI lo
 * marca con un "+".
 */
export const StatsBlock: Block = {
  slug: 'stats',
  labels: { singular: 'Métricas', plural: 'Métricas' },
  fields: [
    { name: 'heading', type: 'text', label: 'Titular', maxLength: 80 },
    {
      name: 'items',
      type: 'array',
      required: true,
      minRows: 2,
      maxRows: 4,
      label: 'Métricas',
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'value',
              type: 'number',
              required: true,
              label: 'Valor',
              admin: { width: '40%' },
            },
            {
              name: 'suffix',
              type: 'text',
              label: 'Sufijo',
              maxLength: 6,
              admin: { width: '30%' },
            },
            {
              name: 'isEstimate',
              type: 'checkbox',
              label: 'Aproximado (+)',
              defaultValue: false,
              admin: { width: '30%' },
            },
          ],
        },
        { name: 'label', type: 'text', required: true, label: 'Etiqueta', maxLength: 50 },
      ],
    },
  ],
}

/** Pasos de un proceso. Numerados automáticamente en el front. */
export const ProcessBlock: Block = {
  slug: 'process',
  labels: { singular: 'Proceso', plural: 'Procesos' },
  fields: [
    { name: 'heading', type: 'text', required: true, label: 'Titular', maxLength: 80 },
    { name: 'intro', type: 'textarea', label: 'Introducción', maxLength: 220 },
    {
      name: 'steps',
      type: 'array',
      required: true,
      minRows: 2,
      maxRows: 6,
      label: 'Pasos',
      labels: { singular: 'Paso', plural: 'Pasos' },
      fields: [
        { name: 'title', type: 'text', required: true, label: 'Título', maxLength: 60 },
        {
          name: 'description',
          type: 'textarea',
          required: true,
          label: 'Descripción',
          maxLength: 220,
        },
        { name: 'duration', type: 'text', label: 'Duración estimada', maxLength: 30 },
      ],
    },
  ],
}

/**
 * FOCO DE SERVICIO
 *
 * La sección de producto de la referencia: titular, tres puntos con hairlines,
 * botones, y el visual enmarcado al lado. Se alterna clara y oscura invertida, y
 * cada aparición cambia de lado. Esa alternancia ES el ritmo de la portada.
 *
 * **No tiene campo de eyebrow.** La referencia pone una etiqueta pequeña encima
 * de cada titular (`annotation`); aquí está prohibida por el piso de calidad y
 * ningún brief la recupera. Se replicó la estructura, no ese hábito.
 *
 * `reverse` y `tone` son del editor a propósito: el ritmo de la página depende
 * de que se alternen, y quien ordena los bloques es quien puede verlo.
 */
export const SpotlightBlock: Block = {
  slug: 'spotlight',
  labels: { singular: 'Foco de servicio', plural: 'Focos de servicio' },
  imageAltText: 'Sección de producto a dos columnas',
  fields: [
    { name: 'heading', type: 'text', required: true, label: 'Titular', maxLength: 70 },
    {
      name: 'intro',
      type: 'textarea',
      label: 'Entradilla',
      maxLength: 220,
      admin: { description: 'Una o dos frases. Lo que hace el servicio, no adjetivos.' },
    },
    {
      name: 'points',
      type: 'array',
      label: 'Puntos',
      minRows: 2,
      maxRows: 4,
      labels: { singular: 'Punto', plural: 'Puntos' },
      admin: {
        description:
          'Tres es el número que funciona. Con cinco, la columna crece más que el visual de al lado y la sección se descuadra.',
      },
      fields: [
        { name: 'title', type: 'text', required: true, label: 'Título', maxLength: 60 },
        { name: 'description', type: 'textarea', label: 'Descripción', maxLength: 180 },
      ],
    },
    {
      name: 'links',
      type: 'array',
      label: 'Botones',
      maxRows: 2,
      fields: [linkField({ appearance: true })],
    },
    {
      name: 'media',
      type: 'upload',
      relationTo: 'media',
      label: 'Visual',
      admin: {
        description:
          'Captura o fotografía real del trabajo. Sin imagen la sección se compone a una columna. Se ignora si abajo se elige una escena animada.',
      },
    },
    {
      name: 'scene',
      type: 'select',
      defaultValue: 'none',
      label: 'Escena animada',
      options: [
        { label: 'Ninguna (usar el visual de arriba)', value: 'none' },
        { label: 'Sitio web · navegador y despliegue', value: 'web' },
        { label: 'App móvil · pantallas', value: 'mobile' },
        { label: 'Panel de métricas', value: 'metrics' },
        { label: 'Tour 360°', value: 'tour' },
        { label: 'Conversación automatizada', value: 'contact' },
      ],
      admin: {
        description:
          'Dibujo animado en lugar de la imagen. Se pinta sobre panel oscuro propio, así que funciona igual en tono claro y oscuro.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'tone',
          type: 'select',
          defaultValue: 'light',
          required: true,
          label: 'Tono',
          options: [
            { label: 'Claro', value: 'light' },
            { label: 'Oscuro (franja invertida)', value: 'dark' },
          ],
          admin: { width: '50%', description: 'Alterna claro y oscuro entre focos consecutivos.' },
        },
        {
          name: 'reverse',
          type: 'checkbox',
          defaultValue: false,
          label: 'Visual a la izquierda',
          admin: {
            width: '50%',
            description: 'Alterna el lado en cada foco para que no se lea como plantilla.',
          },
        },
      ],
    },
  ],
}

/**
 * FLUJO ANIMADO
 *
 * Sección con una escena animada grande que sangra por el borde derecho, en la
 * estructura de la referencia: texto a la izquierda, ilustración a lo grande a la
 * derecha. Dramatiza el mecanismo de IA Teté —entra un mensaje, el asistente
 * responde, cotiza y agenda— en lugar de describirlo con adjetivos.
 *
 * La escena está en código (`flow-scene.tsx`), no es un campo: es una pieza de
 * diseño con su propia coreografía, no contenido editorial. Lo editable es el
 * mensaje que la acompaña.
 */
export const FlowBlock: Block = {
  slug: 'flow',
  labels: { singular: 'Flujo animado', plural: 'Flujos animados' },
  imageAltText: 'Sección con escena animada del flujo de automatización',
  fields: [
    { name: 'heading', type: 'text', required: true, label: 'Titular', maxLength: 70 },
    { name: 'intro', type: 'textarea', label: 'Entradilla', maxLength: 240 },
    {
      name: 'steps',
      type: 'array',
      label: 'Pasos del flujo',
      maxRows: 4,
      labels: { singular: 'Paso', plural: 'Pasos' },
      admin: {
        description:
          'Acompañan a la escena. Cuatro como máximo: son los cuatro momentos que la animación representa.',
      },
      fields: [
        { name: 'title', type: 'text', required: true, label: 'Título', maxLength: 48 },
        { name: 'description', type: 'textarea', label: 'Descripción', maxLength: 140 },
      ],
    },
    {
      name: 'links',
      type: 'array',
      label: 'Botones',
      maxRows: 2,
      fields: [linkField({ appearance: true })],
    },
  ],
}

/** Preguntas frecuentes. Alimenta también el JSON-LD FAQPage. */
export const FaqBlock: Block = {
  slug: 'faq',
  labels: { singular: 'Preguntas frecuentes', plural: 'Preguntas frecuentes' },
  fields: [
    { name: 'heading', type: 'text', required: true, label: 'Titular', maxLength: 80 },
    { name: 'intro', type: 'textarea', label: 'Introducción', maxLength: 200 },
    {
      name: 'mode',
      type: 'select',
      defaultValue: 'all',
      required: true,
      label: 'Qué preguntas mostrar',
      options: [
        { label: 'Todas las publicadas', value: 'all' },
        { label: 'Solo las seleccionadas', value: 'selected' },
      ],
    },
    {
      name: 'faqs',
      type: 'relationship',
      relationTo: 'faqs',
      hasMany: true,
      label: 'Preguntas',
      admin: { condition: (_, siblingData) => siblingData?.mode === 'selected' },
    },
    {
      name: 'limit',
      type: 'number',
      defaultValue: 8,
      min: 1,
      max: 20,
      label: 'Máximo a mostrar',
      admin: { condition: (_, siblingData) => siblingData?.mode === 'all' },
    },
  ],
}

/** Planes y precios. */
export const PricingBlock: Block = {
  slug: 'pricing',
  labels: { singular: 'Planes y precios', plural: 'Planes y precios' },
  fields: [
    { name: 'heading', type: 'text', required: true, label: 'Titular', maxLength: 80 },
    { name: 'intro', type: 'textarea', label: 'Introducción', maxLength: 220 },
    {
      name: 'mode',
      type: 'select',
      defaultValue: 'selected',
      required: true,
      label: 'Qué planes mostrar',
      options: [
        { label: 'Los seleccionados', value: 'selected' },
        { label: 'Todos los de un servicio', value: 'service' },
      ],
    },
    {
      name: 'plans',
      type: 'relationship',
      relationTo: 'plans',
      hasMany: true,
      label: 'Planes',
      admin: { condition: (_, siblingData) => siblingData?.mode === 'selected' },
    },
    {
      name: 'service',
      type: 'relationship',
      relationTo: 'services',
      label: 'Servicio',
      admin: { condition: (_, siblingData) => siblingData?.mode === 'service' },
    },
    {
      name: 'footnote',
      type: 'richText',
      editor: basicEditor,
      label: 'Nota al pie',
      admin: { description: 'Ideal para condiciones: IVA, vigencia, formas de pago.' },
    },
  ],
}
