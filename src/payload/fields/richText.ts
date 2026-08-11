import {
  AlignFeature,
  BlockquoteFeature,
  BoldFeature,
  FixedToolbarFeature,
  HeadingFeature,
  HorizontalRuleFeature,
  InlineCodeFeature,
  InlineToolbarFeature,
  ItalicFeature,
  LinkFeature,
  OrderedListFeature,
  ParagraphFeature,
  StrikethroughFeature,
  UnderlineFeature,
  UnorderedListFeature,
  UploadFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

/**
 * Editor completo para artículos del blog y contenido largo.
 *
 * H1 está deliberadamente FUERA de las opciones: el H1 de cada página lo pone
 * el layout a partir del título del documento. Si el editor pudiera insertar
 * H1 en el cuerpo tendríamos dos H1 por página, que es un fallo de
 * accesibilidad y de SEO.
 */
export const richEditor = lexicalEditor({
  features: [
    ParagraphFeature(),
    HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
    BoldFeature(),
    ItalicFeature(),
    UnderlineFeature(),
    StrikethroughFeature(),
    InlineCodeFeature(),
    AlignFeature(),
    UnorderedListFeature(),
    OrderedListFeature(),
    BlockquoteFeature(),
    HorizontalRuleFeature(),
    LinkFeature({
      enabledCollections: ['pages', 'posts', 'services', 'projects'],
    }),
    UploadFeature({
      collections: {
        media: {
          fields: [
            {
              name: 'caption',
              type: 'text',
              label: 'Pie de foto',
            },
          ],
        },
      },
    }),
    FixedToolbarFeature(),
    InlineToolbarFeature(),
  ],
})

/**
 * Editor mínimo para copy corto: descripciones de servicio, respuestas de FAQ,
 * texto de bloques. Sin headings ni uploads: en un párrafo de 30 palabras esas
 * herramientas solo sirven para romper la jerarquía de la página.
 */
export const basicEditor = lexicalEditor({
  features: [
    ParagraphFeature(),
    BoldFeature(),
    ItalicFeature(),
    UnorderedListFeature(),
    OrderedListFeature(),
    LinkFeature({ enabledCollections: ['pages', 'services', 'projects'] }),
    InlineToolbarFeature(),
  ],
})
