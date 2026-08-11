import { z } from 'zod'

/**
 * Esquema único, compartido entre cliente y servidor.
 *
 * Es el punto central del formulario: react-hook-form lo usa para validar
 * mientras el visitante escribe, y el Server Action lo vuelve a aplicar antes de
 * escribir en la base de datos. Un solo archivo, así las reglas no pueden
 * divergir — el error clásico es endurecer la validación del cliente y dejar el
 * servidor abierto.
 *
 * La validación del servidor NO es redundante: cualquiera puede llamar al action
 * directamente sin pasar por el formulario.
 */

export const INTEREST_OPTIONS = [
  { value: 'web', label: 'Sitio o aplicación web' },
  { value: 'apps', label: 'Aplicación móvil' },
  { value: 'ia', label: 'Automatización con IA' },
  { value: 'marketing', label: 'Marketing digital' },
  { value: 'otro', label: 'Otra cosa' },
] as const

export const BUDGET_OPTIONS = [
  { value: 'menos-5', label: 'Menos de $5.000.000' },
  { value: '5-15', label: '$5.000.000 – $15.000.000' },
  { value: '15-40', label: '$15.000.000 – $40.000.000' },
  { value: 'mas-40', label: 'Más de $40.000.000' },
  { value: 'sin-definir', label: 'Todavía no lo tengo definido' },
] as const

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Escribe tu nombre completo.')
    .max(80, 'El nombre es demasiado largo.'),

  email: z.email('Revisa el correo: parece que falta algo.').max(160),

  phone: z
    .string()
    .trim()
    .max(30, 'El teléfono es demasiado largo.')
    // Acepta formatos colombianos con o sin indicativo, espacios y guiones.
    .regex(/^[+\d\s()-]*$/, 'El teléfono solo puede tener números, espacios y + ( ) -')
    .optional()
    .or(z.literal('')),

  company: z.string().trim().max(120).optional().or(z.literal('')),

  interest: z.enum(INTEREST_OPTIONS.map((option) => option.value) as [string, ...string[]], {
    message: 'Elige en qué te podemos ayudar.',
  }),

  budget: z
    .enum(BUDGET_OPTIONS.map((option) => option.value) as [string, ...string[]])
    .optional()
    .or(z.literal('')),

  message: z
    .string()
    .trim()
    .min(20, 'Cuéntanos un poco más: al menos 20 caracteres.')
    .max(2000, 'El mensaje es muy largo. Resume lo esencial y lo hablamos por llamada.'),

  /**
   * Campo trampa, invisible para personas y oculto de los lectores de pantalla.
   * Los bots rellenan todos los inputs del formulario; si este llega con
   * contenido, la solicitud se descarta. Cuesta cero y filtra la mayoría del
   * spam automatizado sin poner un captcha delante del usuario legítimo.
   */
  botField: z.literal('').optional(),

  /** Consentimiento explícito. Requisito de la Ley 1581 de 2012 en Colombia. */
  consent: z.literal(true, {
    message: 'Necesitamos tu autorización para contactarte.',
  }),

  /** URL desde donde se envió. Se rellena en el cliente. */
  source: z.string().max(300).optional().or(z.literal('')),
})

export type ContactInput = z.infer<typeof contactSchema>

export type ContactActionResult =
  | { status: 'success'; message: string }
  | { status: 'error'; message: string; fieldErrors?: Partial<Record<keyof ContactInput, string>> }

export function interestLabel(value: string): string {
  return INTEREST_OPTIONS.find((option) => option.value === value)?.label ?? value
}

export function budgetLabel(value: string): string {
  return BUDGET_OPTIONS.find((option) => option.value === value)?.label ?? value
}
