import type { CollectionConfig } from 'payload'
import { adminFieldOnly, adminOnly, authenticated } from '../access'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Usuario', plural: 'Usuarios' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'role'],
    group: 'Administración',
  },
  auth: {
    tokenExpiration: 60 * 60 * 8,
    maxLoginAttempts: 5,
    lockTime: 1000 * 60 * 10,
  },
  access: {
    // Un editor puede ver la lista para asignar autores en el blog, pero solo
    // un admin crea, edita o borra cuentas.
    read: authenticated,
    create: adminOnly,
    update: adminOnly,
    delete: adminOnly,
    // `admin` controla el acceso al panel y solo acepta booleano, a diferencia
    // del resto, que puede devolver una consulta Where.
    admin: ({ req: { user } }) => Boolean(user),
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      label: 'Nombre',
    },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'editor',
      label: 'Rol',
      options: [
        { label: 'Administrador', value: 'admin' },
        { label: 'Editor', value: 'editor' },
      ],
      access: {
        // Sin esto, un editor podría auto-promoverse a admin editando su perfil.
        create: adminFieldOnly,
        update: adminFieldOnly,
      },
      admin: {
        description: 'El editor gestiona contenido. El administrador también gestiona usuarios y ajustes.',
      },
    },
    {
      name: 'jobTitle',
      type: 'text',
      label: 'Cargo',
      admin: { description: 'Se muestra en la firma de los artículos del blog.' },
    },
    {
      name: 'avatar',
      type: 'upload',
      relationTo: 'media',
      label: 'Foto',
    },
  ],
}
