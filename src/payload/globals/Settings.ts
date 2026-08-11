import type { GlobalConfig } from 'payload'
import { adminFieldOnly, authenticated, publicRead } from '../access'
import { revalidateGlobal } from '../hooks/revalidate'

/**
 * Ajustes del sitio en pestañas: contacto, redes, marca y SEO por defecto.
 *
 * Todo lo que el sitio anterior tenía escrito a mano en el tema de WordPress
 * (teléfono, dirección, redes, imagen de Open Graph) vive aquí y se edita sin
 * tocar código.
 */
export const Settings: GlobalConfig = {
  slug: 'settings',
  label: 'Ajustes del sitio',
  admin: { group: 'Estructura del sitio' },
  access: { read: publicRead, update: authenticated },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Contacto',
          description: 'Estos datos alimentan el footer, la página de contacto y el schema.org.',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'email', type: 'email', required: true, label: 'Correo', admin: { width: '50%' } },
                {
                  name: 'phone',
                  type: 'text',
                  required: true,
                  label: 'Teléfono',
                  admin: { width: '50%', description: 'Formato internacional: +57 314 2704468' },
                },
              ],
            },
            {
              name: 'whatsappUrl',
              type: 'text',
              label: 'Enlace de WhatsApp',
              admin: { description: 'Ej: https://wa.link/xy64t9 o https://wa.me/573142704468' },
            },
            {
              name: 'address',
              type: 'group',
              label: 'Dirección',
              fields: [
                { name: 'street', type: 'text', required: true, label: 'Calle' },
                {
                  type: 'row',
                  fields: [
                    { name: 'locality', type: 'text', required: true, label: 'Ciudad', admin: { width: '34%' } },
                    { name: 'region', type: 'text', required: true, label: 'Departamento', admin: { width: '33%' } },
                    { name: 'postalCode', type: 'text', label: 'Código postal', admin: { width: '33%' } },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'latitude',
                      type: 'number',
                      label: 'Latitud',
                      admin: { width: '50%', description: 'Para el mapa y el LocalBusiness.' },
                    },
                    { name: 'longitude', type: 'number', label: 'Longitud', admin: { width: '50%' } },
                  ],
                },
              ],
            },
            {
              name: 'openingHours',
              type: 'array',
              label: 'Horario de atención',
              maxRows: 7,
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'days',
                      type: 'select',
                      hasMany: true,
                      required: true,
                      label: 'Días',
                      options: [
                        { label: 'Lunes', value: 'Monday' },
                        { label: 'Martes', value: 'Tuesday' },
                        { label: 'Miércoles', value: 'Wednesday' },
                        { label: 'Jueves', value: 'Thursday' },
                        { label: 'Viernes', value: 'Friday' },
                        { label: 'Sábado', value: 'Saturday' },
                        { label: 'Domingo', value: 'Sunday' },
                      ],
                      admin: { width: '50%' },
                    },
                    { name: 'opens', type: 'text', required: true, label: 'Abre', admin: { width: '25%' } },
                    { name: 'closes', type: 'text', required: true, label: 'Cierra', admin: { width: '25%' } },
                  ],
                },
              ],
            },
            {
              name: 'calendlyUrl',
              type: 'text',
              label: 'Enlace para agendar',
              admin: { description: 'Calendly o similar. Se usa en el CTA de demostración.' },
            },
          ],
        },
        {
          label: 'Redes sociales',
          fields: [
            {
              name: 'social',
              type: 'array',
              label: 'Perfiles',
              maxRows: 8,
              admin: { description: 'El orden aquí es el orden en el footer.' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'platform',
                      type: 'select',
                      required: true,
                      label: 'Red',
                      options: [
                        { label: 'Instagram', value: 'instagram' },
                        { label: 'Facebook', value: 'facebook' },
                        { label: 'LinkedIn', value: 'linkedin' },
                        { label: 'WhatsApp', value: 'whatsapp' },
                        { label: 'YouTube', value: 'youtube' },
                        { label: 'X / Twitter', value: 'x' },
                        { label: 'TikTok', value: 'tiktok' },
                        { label: 'GitHub', value: 'github' },
                      ],
                      admin: { width: '35%' },
                    },
                    { name: 'url', type: 'text', required: true, label: 'URL', admin: { width: '65%' } },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Marca',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'logoDark',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'Logo para fondo oscuro',
                  admin: { width: '50%', description: 'SVG preferible.' },
                },
                {
                  name: 'logoLight',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'Logo para fondo claro',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              name: 'companyName',
              type: 'text',
              required: true,
              label: 'Razón social',
            },
            {
              name: 'foundingYear',
              type: 'text',
              label: 'Año de fundación',
              maxLength: 4,
            },
            {
              name: 'shortDescription',
              type: 'textarea',
              required: true,
              label: 'Descripción de la empresa',
              maxLength: 260,
              admin: { description: 'Se usa en el footer y en el schema.org Organization.' },
            },
          ],
        },
        {
          label: 'SEO por defecto',
          description: 'Valores que se usan cuando un documento no define los suyos.',
          fields: [
            {
              name: 'defaultTitle',
              type: 'text',
              required: true,
              label: 'Título por defecto',
              maxLength: 60,
              admin: { description: 'Google corta alrededor de los 60 caracteres.' },
            },
            {
              name: 'titleTemplate',
              type: 'text',
              required: true,
              defaultValue: '%s | Drakotic',
              label: 'Plantilla de título',
              admin: { description: '%s se reemplaza por el título de cada página.' },
            },
            {
              name: 'defaultDescription',
              type: 'textarea',
              required: true,
              label: 'Descripción por defecto',
              maxLength: 160,
            },
            {
              name: 'defaultOgImage',
              type: 'upload',
              relationTo: 'media',
              label: 'Imagen para redes sociales',
              admin: { description: '1200 × 630 px. Es la que se ve al compartir en WhatsApp o LinkedIn.' },
            },
            {
              name: 'noindex',
              type: 'checkbox',
              defaultValue: false,
              label: 'Bloquear la indexación de todo el sitio',
              access: { update: adminFieldOnly },
              admin: {
                description:
                  'Solo para entornos de prueba. Si se activa en producción, el sitio desaparece de Google.',
              },
            },
            {
              name: 'googleSiteVerification',
              type: 'text',
              label: 'Código de verificación de Google Search Console',
              // Sin access a nivel de campo: el global entero ya exige estar
              // autenticado para actualizarse, así que era redundante.
            },
          ],
        },
      ],
    },
  ],
}
