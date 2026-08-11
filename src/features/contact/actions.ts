'use server'

import { headers } from 'next/headers'
import { getPayloadClient } from '@/lib/payload'
import { SITE } from '@/lib/site'
import {
  budgetLabel,
  contactSchema,
  interestLabel,
  type ContactActionResult,
  type ContactInput,
} from './schema'

/**
 * Rate limit en memoria.
 *
 * Limitación real y consciente: en Vercel cada instancia serverless tiene su
 * propio Map, así que el límite es por instancia, no global. Para un formulario
 * de contacto de una web corporativa es suficiente y no añade dependencias.
 * Si el volumen de spam lo justificara, el reemplazo natural es Upstash Redis o
 * Vercel KV — el resto del action no cambiaría.
 */
const WINDOW_MS = 10 * 60 * 1000
const MAX_PER_WINDOW = 3
const attempts = new Map<string, number[]>()

function isRateLimited(key: string): boolean {
  const now = Date.now()
  const recent = (attempts.get(key) ?? []).filter((time) => now - time < WINDOW_MS)

  if (recent.length >= MAX_PER_WINDOW) {
    attempts.set(key, recent)
    return true
  }

  recent.push(now)
  attempts.set(key, recent)

  // Poda para que el Map no crezca sin límite durante la vida de la instancia.
  if (attempts.size > 500) {
    for (const [entryKey, times] of attempts) {
      if (times.every((time) => now - time >= WINDOW_MS)) attempts.delete(entryKey)
    }
  }

  return false
}

async function clientKey(): Promise<string> {
  const headerList = await headers()
  return (
    headerList.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    headerList.get('x-real-ip') ||
    'unknown'
  )
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/**
 * Envía el correo de notificación con Resend vía su API HTTP.
 *
 * Se usa `fetch` directo en lugar del SDK: es una sola petición POST y evita
 * añadir una dependencia más al servidor.
 *
 * Si falla, NO se propaga el error: la solicitud ya queda guardada en el CMS,
 * que es la fuente de verdad. Perder el correo es molesto; perder el contacto
 * del cliente porque el envío falló sería inaceptable.
 */
async function sendNotification(data: ContactInput): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY
  const to = process.env.CONTACT_TO_EMAIL || SITE.contact.email
  const from = process.env.CONTACT_FROM_EMAIL || 'web@drakotic.co'

  if (!apiKey) return false

  const rows: [string, string][] = [
    ['Nombre', data.name],
    ['Correo', data.email],
    ['Teléfono', data.phone || '—'],
    ['Empresa', data.company || '—'],
    ['Interés', interestLabel(data.interest)],
    ['Presupuesto', data.budget ? budgetLabel(data.budget) : '—'],
    ['Origen', data.source || '—'],
  ]

  const html = `
    <div style="font-family:system-ui,-apple-system,sans-serif;max-width:640px">
      <h2 style="margin:0 0 16px">Nueva solicitud desde drakotic.co</h2>
      <table style="border-collapse:collapse;width:100%;font-size:14px">
        ${rows
          .map(
            ([label, value]) =>
              `<tr><td style="padding:6px 12px 6px 0;color:#6e6b82;white-space:nowrap">${label}</td><td style="padding:6px 0">${escapeHtml(value)}</td></tr>`,
          )
          .join('')}
      </table>
      <h3 style="margin:24px 0 8px;font-size:14px;color:#6e6b82">Mensaje</h3>
      <p style="white-space:pre-wrap;margin:0;font-size:15px;line-height:1.6">${escapeHtml(data.message)}</p>
    </div>
  `

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: `Drakotic Web <${from}>`,
        to: [to],
        // `reply_to` con el correo del cliente: responder desde la bandeja
        // contesta directamente a quien escribió.
        reply_to: data.email,
        subject: `Nueva solicitud: ${interestLabel(data.interest)} — ${data.name}`,
        html,
      }),
    })

    return response.ok
  } catch {
    return false
  }
}

export async function submitContactForm(input: unknown): Promise<ContactActionResult> {
  // Se valida en el servidor aunque el cliente ya haya validado: cualquiera
  // puede llamar a este action directamente sin pasar por el formulario.
  const parsed = contactSchema.safeParse(input)

  if (!parsed.success) {
    const fieldErrors: Partial<Record<keyof ContactInput, string>> = {}
    for (const issue of parsed.error.issues) {
      const field = issue.path[0] as keyof ContactInput | undefined
      if (field && !fieldErrors[field]) fieldErrors[field] = issue.message
    }
    return { status: 'error', message: 'Revisa los campos marcados.', fieldErrors }
  }

  const data = parsed.data

  // Honeypot: se responde éxito a propósito. Si el bot recibiera un error,
  // ajustaría su comportamiento y volvería a intentarlo.
  if (data.botField) {
    return { status: 'success', message: 'Gracias. Te contactamos pronto.' }
  }

  if (isRateLimited(await clientKey())) {
    return {
      status: 'error',
      message:
        'Ya recibimos varias solicitudes desde tu conexión. Escríbenos por WhatsApp si es urgente.',
    }
  }

  try {
    const payload = await getPayloadClient()
    const emailSent = await sendNotification(data)

    await payload.create({
      collection: 'submissions',
      // La colección tiene `create: () => false` para bloquear la API pública.
      // Este override es intencional y solo ocurre aquí, después de validar.
      overrideAccess: true,
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone || undefined,
        company: data.company || undefined,
        interest: interestLabel(data.interest),
        budget: data.budget ? budgetLabel(data.budget) : undefined,
        message: data.message,
        source: data.source || undefined,
        status: 'new',
        emailSent,
      },
    })

    return {
      status: 'success',
      message: 'Recibimos tu mensaje. Te respondemos en menos de 24 horas hábiles.',
    }
  } catch (error) {
    console.error('[contacto] Fallo al guardar la solicitud:', error)
    return {
      status: 'error',
      message:
        'No pudimos enviar el formulario. Escríbenos a info@drakotic.co o por WhatsApp y lo resolvemos.',
    }
  }
}
