import config from '@payload-config'
import '@payloadcms/next/css'
import {
  REST_DELETE,
  REST_GET,
  REST_OPTIONS,
  REST_PATCH,
  REST_POST,
  REST_PUT,
} from '@payloadcms/next/routes'

/**
 * REST API de Payload. La necesita el propio panel de administración para
 * operar (login, listados, guardado).
 *
 * El sitio público NO consume estas rutas: usa la Local API desde Server
 * Components, que va directo a la base de datos sin pasar por HTTP.
 */
export const GET = REST_GET(config)
export const POST = REST_POST(config)
export const DELETE = REST_DELETE(config)
export const PATCH = REST_PATCH(config)
export const PUT = REST_PUT(config)
export const OPTIONS = REST_OPTIONS(config)
