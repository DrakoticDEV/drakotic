import type { CollectionConfig } from 'payload'
import { authenticated, publishedOrAuthenticated } from '../access'
import { pageBlocks } from '../blocks'
import { slugField } from '../fields/slug'
import { revalidatePage, revalidateDelete } from '../hooks/revalidate'

export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: 'Página', plural: 'Páginas' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', '_status', 'updatedAt'],
    group: 'Contenido',
    description:
      'Páginas construidas con bloques. La página de inicio usa el slug reservado "home".',
    livePreview: {
      url: ({ data }) =>
        data?.slug === 'home' ? '/' : `/${typeof data?.slug === 'string' ? data.slug : ''}`,
    },
    preview: (doc) => (doc?.slug === 'home' ? '/' : `/${doc?.slug as string}`),
  },
  access: {
    read: publishedOrAuthenticated,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  // Borradores + autosave: el editor puede trabajar una página sin publicarla y
  // verla en preview antes de que exista para el público.
  versions: {
    drafts: { autosave: { interval: 375 } },
    maxPerDoc: 20,
  },
  hooks: {
    afterChange: [revalidatePage],
    afterDelete: [revalidateDelete],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      label: 'Título',
    },
    slugField('title'),
    /**
     * Subtítulo de la cabecera.
     *
     * Existe para las páginas de listado —servicios, portafolio, equipo,
     * contacto, blog, preguntas—, cuyo cuerpo lo genera la ruta pero cuya
     * cabecera hasta ahora estaba escrita en código. Con esto, el titular y su
     * bajada se editan desde el panel como cualquier otro contenido.
     */
    {
      name: 'intro',
      type: 'textarea',
      label: 'Subtítulo de la cabecera',
      maxLength: 220,
      admin: {
        description:
          'Aparece bajo el titular. En las páginas de listado (servicios, portafolio, equipo…) es el texto de entrada; el resto del contenido lo arma el sitio.',
      },
    },
    {
      name: 'layout',
      type: 'blocks',
      /*
        Opcional, y antes era obligatorio con mínimo un bloque. Las páginas de
        listado no tienen cuerpo editable —lo genera la ruta—, así que exigir un
        bloque obligaba a añadir uno de relleno que no se renderiza. `RenderBlocks`
        ya devuelve null cuando no hay bloques.
      */
      required: false,
      minRows: 0,
      label: 'Contenido',
      labels: { singular: 'Bloque', plural: 'Bloques' },
      blocks: pageBlocks,
      admin: {
        initCollapsed: true,
        description: 'Arrastra para reordenar. Cada bloque es una sección de la página.',
      },
    },
    {
      name: 'showBreadcrumbs',
      type: 'checkbox',
      defaultValue: true,
      label: 'Mostrar migas de pan',
      admin: {
        position: 'sidebar',
        description: 'Desactívalo en la página de inicio.',
      },
    },
  ],
}
