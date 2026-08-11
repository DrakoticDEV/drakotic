import type { Access, FieldAccess } from 'payload'

export type Role = 'admin' | 'editor'

type MaybeUser = { role?: Role | null } | null | undefined

function hasRole(user: MaybeUser, ...roles: Role[]): boolean {
  return Boolean(user?.role && roles.includes(user.role))
}

/** Cualquiera autenticado en el panel. */
export const authenticated: Access = ({ req: { user } }) => Boolean(user)

/** Solo administradores. Para usuarios y ajustes globales sensibles. */
export const adminOnly: Access = ({ req: { user } }) => hasRole(user as MaybeUser, 'admin')

export const adminFieldOnly: FieldAccess = ({ req: { user } }) => hasRole(user as MaybeUser, 'admin')

/**
 * Lectura pública restringida a documentos publicados.
 *
 * Un editor autenticado sí ve los borradores, que es lo que permite el preview
 * en vivo. Sin este `if`, cualquier visitante podría leer contenido no
 * publicado a través de la REST API.
 */
export const publishedOrAuthenticated: Access = ({ req: { user } }) => {
  if (user) return true
  return {
    _status: { equals: 'published' },
  }
}

/** Colecciones sin sistema de borradores pero de lectura pública. */
export const publicRead: Access = () => true

/**
 * Nadie puede crear desde el panel (solo el servidor vía Local API) y nadie
 * puede editar. Se usa en `submissions`: los mensajes del formulario son un
 * registro, no contenido editable.
 */
export const noneCreate: Access = () => false
export const noneUpdate: Access = () => false

/**
 * Variante a nivel de campo. Payload usa firmas distintas para el access de
 * colección y el de campo, así que necesitan tipos distintos aunque el
 * comportamiento sea el mismo.
 */
export const noneFieldUpdate: FieldAccess = () => false
