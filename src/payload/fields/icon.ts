import type { Field } from 'payload'

/**
 * Set cerrado de iconos.
 *
 * Es un `select` y no un campo de texto libre a propósito: si el editor pudiera
 * escribir el nombre del icono, cualquier error tipográfico rompería el render
 * y la iconografía dejaría de ser consistente. Los valores corresponden 1:1 con
 * el mapa de `src/components/ui/icon.tsx`, que es el único sitio donde se
 * importan iconos de Phosphor.
 */
export const ICON_OPTIONS = [
  { label: 'Código', value: 'code' },
  { label: 'Móvil', value: 'mobile' },
  { label: 'Robot / IA', value: 'robot' },
  { label: 'Megáfono', value: 'megaphone' },
  { label: 'Cámara', value: 'camera' },
  { label: 'Globo', value: 'globe' },
  { label: 'Cohete', value: 'rocket' },
  { label: 'Escudo', value: 'shield' },
  { label: 'Rayo', value: 'lightning' },
  { label: 'Gráfica', value: 'chart' },
  { label: 'Personas', value: 'users' },
  { label: 'Engranaje', value: 'gear' },
  { label: 'Destello', value: 'sparkle' },
  { label: 'Pieza de rompecabezas', value: 'puzzle' },
  { label: 'Soporte', value: 'headset' },
  { label: 'Reloj', value: 'clock' },
  { label: 'Mapa', value: 'map' },
  { label: 'Avión', value: 'plane' },
  { label: 'Dinero', value: 'money' },
  { label: 'WhatsApp', value: 'whatsapp' },
  { label: 'Calendario', value: 'calendar' },
  { label: 'Base de datos', value: 'database' },
  { label: 'Nube', value: 'cloud' },
  { label: 'Paleta', value: 'palette' },
  { label: 'Lupa / SEO', value: 'search' },
  { label: 'Acuerdo', value: 'handshake' },
  { label: 'Carrito', value: 'cart' },
  { label: 'Candado', value: 'lock' },
] as const

export type IconName = (typeof ICON_OPTIONS)[number]['value']

export function iconField(overrides: Partial<Field> = {}): Field {
  return {
    name: 'icon',
    type: 'select',
    label: 'Icono',
    options: [...ICON_OPTIONS],
    ...overrides,
  } as Field
}
