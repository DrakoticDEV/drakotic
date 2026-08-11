import path from 'path'
import { fileURLToPath } from 'url'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { seoPlugin } from '@payloadcms/plugin-seo'
import type { GenerateDescription, GenerateTitle, GenerateURL } from '@payloadcms/plugin-seo/types'
import { s3Storage } from '@payloadcms/storage-s3'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import { es } from '@payloadcms/translations/languages/es'
import { buildConfig, type Field, type Plugin } from 'payload'
import sharp from 'sharp'

import { Banners } from './collections/Banners'
import { Categories } from './collections/Categories'
import { Faqs } from './collections/Faqs'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Plans } from './collections/Plans'
import { Posts } from './collections/Posts'
import { Projects } from './collections/Projects'
import { Services } from './collections/Services'
import { Submissions } from './collections/Submissions'
import { TeamMembers } from './collections/TeamMembers'
import { Testimonials } from './collections/Testimonials'
import { Users } from './collections/Users'
import { Videos } from './collections/Videos'
import { Footer } from './globals/Footer'
import { Navigation } from './globals/Navigation'
import { Settings } from './globals/Settings'
import { richEditor } from './fields/richText'

const dirname = path.dirname(fileURLToPath(import.meta.url))

/**
 * Traducciones del plugin de SEO.
 *
 * El plugin incluye español en `dist/translations/es.js`, pero su `exports` no
 * expone esa ruta, así que no se puede importar. Las cadenas están copiadas de
 * ahí literalmente para no dejar la pestaña de SEO mezclando idiomas
 * ("0/3 checks are passing", "Missing", "No image").
 */
const SEO_ES = {
  'plugin-seo': {
    almostThere: 'Ya casi está',
    autoGenerate: 'Generar automáticamente',
    bestPractices: 'buenas prácticas',
    characterCount: '{{current}}/{{minLength}}-{{maxLength}} caracteres, ',
    charactersLeftOver: '{{characters}} restantes',
    charactersToGo: 'faltan {{characters}}',
    charactersTooMany: '{{characters}} de más',
    checksPassing: '{{current}}/{{max}} comprobaciones correctas',
    good: 'Bien',
    imageAutoGenerationTip: 'La generación automática usará la imagen principal del documento',
    lengthTipDescription:
      'Debe tener entre {{minLength}} y {{maxLength}} caracteres. Para escribir buenas meta descripciones, consulta ',
    lengthTipTitle:
      'Debe tener entre {{minLength}} y {{maxLength}} caracteres. Para escribir buenos meta títulos, consulta ',
    missing: 'Sin completar',
    noImage: 'Sin imagen',
    preview: 'Vista previa',
    previewDescription:
      'El resultado real puede variar según el contenido y la búsqueda del usuario.',
    tooLong: 'Demasiado largo',
    tooShort: 'Demasiado corto',
  },
}

const serverURL = (process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000').replace(/\/$/, '')

/** Prefijo de ruta por colección para canonicals y preview. */
const PATH_PREFIX: Record<string, string> = {
  pages: '',
  services: '/servicios',
  projects: '/portafolio',
  posts: '/blog',
}

/**
 * Título sugerido por el botón «generar» del panel.
 *
 * **Sin la marca.** El layout raíz aplica `template: '%s | Drakotic'`
 * (`app/(site)/layout.tsx`), así que añadirla aquí la duplica: el editor pulsaba
 * generar y la página acababa titulada «Servicio | Drakotic | Drakotic».
 */
const generateTitle: GenerateTitle = ({ doc }) => {
  const title = typeof doc?.title === 'string' ? doc.title : ''
  return title || 'Drakotic'
}

const generateDescription: GenerateDescription = ({ doc }) => {
  const candidate = doc?.summary ?? doc?.excerpt ?? doc?.heroSubheading
  return typeof candidate === 'string' ? candidate.slice(0, 160) : ''
}

const generateURL: GenerateURL = ({ doc, collectionSlug }) => {
  const slug = typeof doc?.slug === 'string' ? doc.slug : ''
  if (collectionSlug === 'pages') {
    return slug === 'home' ? serverURL : `${serverURL}/${slug}`
  }
  const prefix = PATH_PREFIX[collectionSlug ?? ''] ?? ''
  return `${serverURL}${prefix}/${slug}`
}

/**
 * El adaptador S3 solo se activa si las credenciales existen.
 *
 * En local, sin variables de Supabase Storage, los uploads van al disco y todo
 * sigue funcionando. En Vercel son obligatorias porque el filesystem es de solo
 * lectura: sin esto, subir una imagen desde el panel falla en producción.
 */
const storagePlugins: Plugin[] = []

/**
 * Almacenamiento de los archivos subidos por el panel.
 *
 * El sistema de archivos de Vercel es efímero: sin un adaptador remoto, cada
 * despliegue borra lo subido. Se admiten dos, por orden de preferencia:
 *
 *  1. **Vercel Blob** — el elegido. Basta `BLOB_READ_WRITE_TOKEN`, que Vercel
 *     inyecta solo al crear el store desde el panel. Cero configuración de
 *     dominios, credenciales o permisos públicos.
 *  2. **S3 / R2 / Supabase** — se mantiene funcionando por si algún día
 *     conviene salir de Vercel. No hay que borrarlo para usar Blob.
 *
 * Sin ninguno de los dos, Payload guarda en disco local. Es lo correcto en
 * desarrollo y lo que NO debe ocurrir en producción.
 */
if (process.env.BLOB_READ_WRITE_TOKEN) {
  storagePlugins.push(
    vercelBlobStorage({
      collections: {
        media: {
          // Blob sirve por su propia CDN pública; proxiar por Next solo añadiría
          // una salto y coste de función.
          disablePayloadAccessControl: true,
          prefix: 'media',
        },
      },
      token: process.env.BLOB_READ_WRITE_TOKEN,
    }),
  )
} else if (
  process.env.S3_BUCKET &&
  process.env.S3_ACCESS_KEY_ID &&
  process.env.S3_SECRET_ACCESS_KEY
) {
  storagePlugins.push(
    s3Storage({
      collections: {
        media: {
          // Supabase sirve los archivos públicos por su propia CDN; no hace
          // falta proxiarlos por Next.
          disablePayloadAccessControl: true,
          prefix: 'media',
        },
      },
      bucket: process.env.S3_BUCKET,
      config: {
        endpoint: process.env.S3_ENDPOINT,
        region: process.env.S3_REGION || 'us-east-1',
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID,
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
        },
        // Supabase Storage requiere path-style: sin esto el SDK intenta
        // bucket.host y falla con NoSuchBucket.
        forcePathStyle: true,
      },
    }),
  )
}

/*
 * Sin adaptador remoto en producción, Payload guarda en el disco de Vercel —que
 * es efímero— y sirve los archivos por `/api/media/file/...`, una ruta que en
 * producción no encuentra nada. El sitio arranca, el panel no protesta, y TODAS
 * las imágenes fallan.
 *
 * Ese modo de fallo ya nos costó un despliegue: se detecta tarde y la URL rota
 * no dice por qué. Mejor no arrancar, con el motivo escrito.
 */
if (process.env.NODE_ENV === 'production' && storagePlugins.length === 0) {
  throw new Error(
    [
      'Sin almacenamiento remoto configurado en producción.',
      '',
      'Los archivos irían al disco de Vercel, que se borra en cada despliegue,',
      'y todas las imágenes darían error.',
      '',
      'Define BLOB_READ_WRITE_TOKEN (Vercel > Storage > conecta el store de Blob',
      'a ESTE proyecto), o las variables S3_BUCKET + S3_ACCESS_KEY_ID +',
      'S3_SECRET_ACCESS_KEY si usas R2 o Supabase.',
      '',
      'Recuerda REDESPLEGAR después de añadir la variable: los despliegues ya',
      'hechos no la recogen solos.',
    ].join('\n'),
  )
}

/**
 * Sin PAYLOAD_SECRET no se pueden firmar las cookies de sesión del panel. Se
 * falla en el arranque con un mensaje claro en lugar de dejar que Payload
 * levante con un secreto vacío, que dejaría el admin abierto.
 */
const secret = process.env.PAYLOAD_SECRET

if (!secret) {
  throw new Error(
    'Falta PAYLOAD_SECRET. Genera uno con:\n' +
      "  node -e \"console.log(require('crypto').randomBytes(32).toString('hex'))\"\n" +
      'y añádelo a .env.local (y a las variables de entorno de Vercel).',
  )
}

export default buildConfig({
  serverURL,
  secret,

  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname, '../app/(payload)') },
    meta: {
      titleSuffix: ' · Drakotic CMS',
      description: 'Panel de administración del sitio de Drakotic S.A.S',
    },
    livePreview: {
      breakpoints: [
        { label: 'Móvil', name: 'mobile', width: 390, height: 844 },
        { label: 'Tablet', name: 'tablet', width: 834, height: 1112 },
        { label: 'Escritorio', name: 'desktop', width: 1440, height: 900 },
      ],
    },
    components: {},
  },

  /**
   * Panel en español.
   *
   * Sin esto, el equipo editorial ve el panel mezclado: los labels propios en
   * español y todo lo que viene de Payload y sus plugins en inglés ("Create
   * New", "Add Entregable", "0/3 checks are passing"). `es` es el único idioma
   * soportado a propósito: no hay razón para ofrecer un selector.
   */
  i18n: {
    supportedLanguages: { es },
    fallbackLanguage: 'es',
    /**
     * El plugin de SEO trae sus propias traducciones, pero no se cargan solas al
     * declarar `supportedLanguages`. Sin este merge, la pestaña mezclaba idiomas:
     * "0/3 checks are passing", "Missing", "No image".
     */
    translations: { es: SEO_ES },
  },

  editor: richEditor,

  collections: [
    Pages,
    Services,
    Projects,
    Posts,
    Plans,
    Testimonials,
    Faqs,
    TeamMembers,
    Banners,
    Videos,
    Categories,
    Media,
    Submissions,
    Users,
  ],

  globals: [Navigation, Footer, Settings],

  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URI,
      // Supabase con pgbouncer en modo transaction: una conexión por invocación
      // serverless. Más de una y el pooler empieza a rechazar.
      max: process.env.DATABASE_URI?.includes('pgbouncer=true') ? 1 : 10,
    },
    // Las migraciones necesitan la conexión directa (puerto 5432): pgbouncer en
    // modo transaction no soporta el DDL con prepared statements que genera
    // Drizzle.
    migrationDir: path.resolve(dirname, 'migrations'),
    push: process.env.NODE_ENV === 'development',
  }),

  sharp,

  plugins: [
    seoPlugin({
      collections: ['pages', 'services', 'projects', 'posts'],
      uploadsCollection: 'media',
      tabbedUI: true,
      generateTitle,
      generateDescription,
      generateURL,
      /**
       * Las etiquetas de los campos las define el plugin en inglés y no pasan por
       * i18n, así que se traducen aquí. Se añade además una descripción por campo:
       * el editor necesita saber que estos textos son los que salen en Google,
       * no en la página.
       */
      fields: ({ defaultFields }): Field[] =>
        defaultFields.map((field): Field => {
          if (!('name' in field)) return field

          if (field.name === 'title') {
            return {
              ...field,
              label: 'Título para buscadores',
              admin: {
                ...field.admin,
                description:
                  'Lo que se ve como titular en Google. Si se deja vacío se usa el título del documento.',
              },
            } as Field
          }

          if (field.name === 'description') {
            return {
              ...field,
              label: 'Descripción para buscadores',
              admin: {
                ...field.admin,
                description:
                  'El párrafo que Google muestra bajo el titular. Si se deja vacío se usa el resumen.',
              },
            } as Field
          }

          if (field.name === 'image') {
            return {
              ...field,
              label: 'Imagen al compartir',
              admin: {
                ...field.admin,
                description:
                  'La que aparece en WhatsApp, LinkedIn y Facebook. 1200 × 630 px. Si se deja vacía se usa la imagen principal del documento.',
              },
            } as Field
          }

          return field
        }),
    }),
    ...storagePlugins,
  ],

  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },

  graphQL: {
    // El sitio consume la Local API con tipos generados; GraphQL solo añadiría
    // superficie de ataque y peso al bundle del servidor.
    disable: true,
  },

  cors: [serverURL],
  csrf: [serverURL],

  upload: {
    limits: { fileSize: 15 * 1024 * 1024 },
  },
})
