import type { CollectionConfig } from 'payload'
import { adminOnly, authenticated, noneCreate, noneFieldUpdate } from '../access'

/**
 * Registro de solicitudes del formulario de contacto.
 *
 * `create: noneCreate` bloquea la creación vía API pública: los envíos entran
 * solo por el Server Action, que usa la Local API con `overrideAccess: true`
 * después de validar con Zod. Así el endpoint REST de Payload no queda abierto
 * a spam directo.
 *
 * `update: noneUpdate` porque un mensaje recibido es un hecho, no contenido:
 * permitir editarlo destruiría el registro de lo que el cliente escribió. El
 * estado de seguimiento vive en `status`, que sí es editable por un admin.
 */
export const Submissions: CollectionConfig = {
  slug: 'submissions',
  labels: { singular: 'Solicitud', plural: 'Solicitudes de contacto' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'interest', 'status', 'createdAt'],
    group: 'Administración',
    description: 'Mensajes recibidos desde el formulario del sitio. Solo lectura.',
  },
  access: {
    read: authenticated,
    create: noneCreate,
    update: adminOnly,
    delete: adminOnly,
  },
  fields: [
    {
      name: 'status',
      type: 'select',
      defaultValue: 'new',
      label: 'Estado',
      options: [
        { label: 'Nueva', value: 'new' },
        { label: 'Contactada', value: 'contacted' },
        { label: 'En propuesta', value: 'proposal' },
        { label: 'Ganada', value: 'won' },
        { label: 'Descartada', value: 'lost' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'notes',
      type: 'textarea',
      label: 'Notas internas',
      admin: { position: 'sidebar', description: 'No se envían al cliente.' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'name',
          type: 'text',
          required: true,
          label: 'Nombre',
          access: { update: noneFieldUpdate },
          admin: { readOnly: true, width: '50%' },
        },
        {
          name: 'email',
          type: 'email',
          required: true,
          label: 'Correo',
          access: { update: noneFieldUpdate },
          admin: { readOnly: true, width: '50%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'phone',
          type: 'text',
          label: 'Teléfono',
          access: { update: noneFieldUpdate },
          admin: { readOnly: true, width: '50%' },
        },
        {
          name: 'company',
          type: 'text',
          label: 'Empresa',
          access: { update: noneFieldUpdate },
          admin: { readOnly: true, width: '50%' },
        },
      ],
    },
    {
      name: 'interest',
      type: 'text',
      label: 'Servicio de interés',
      access: { update: noneFieldUpdate },
      admin: { readOnly: true },
    },
    {
      name: 'budget',
      type: 'text',
      label: 'Presupuesto',
      access: { update: noneFieldUpdate },
      admin: { readOnly: true },
    },
    {
      name: 'message',
      type: 'textarea',
      required: true,
      label: 'Mensaje',
      access: { update: noneFieldUpdate },
      admin: { readOnly: true },
    },
    {
      name: 'source',
      type: 'text',
      label: 'Página de origen',
      access: { update: noneFieldUpdate },
      admin: { readOnly: true, description: 'Desde qué URL se envió el formulario.' },
    },
    {
      name: 'emailSent',
      type: 'checkbox',
      defaultValue: false,
      label: 'Notificación enviada',
      access: { update: noneFieldUpdate },
      admin: {
        readOnly: true,
        description: 'Si está en falso, revisa la configuración de RESEND_API_KEY.',
      },
    },
  ],
}
