/**
 * Verificación del formulario de contacto de punta a punta, sin navegador.
 *
 * Ejecutar con:  npm run verify
 *
 * Cubre las dos cosas que pueden romperse en silencio y dejar entrar spam o
 * perder solicitudes reales:
 *
 * 1. Que el esquema de Zod (el MISMO que usa el cliente) rechace lo que debe.
 * 2. Que la colección `submissions` siga bloqueada para el público, y que el
 *    Server Action pueda escribir con `overrideAccess` después de validar.
 *
 * Limpia lo que crea, así que se puede correr contra cualquier entorno.
 */

import path from 'path'
import { fileURLToPath } from 'url'
import dotenv from 'dotenv'
import { getPayload } from 'payload'
import { contactSchema } from '../../features/contact/schema'

const dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.resolve(dirname, '../../../.env.local'), quiet: true })
const { default: config } = await import('../payload.config')

let pass = 0
let fail = 0
const check = (name: string, ok: boolean, extra = '') => {
  console.log(ok ? `  ✓ ${name}` : `  ✗ ${name} ${extra}`)
  if (ok) pass += 1
  else fail += 1
}

console.log('\n▸ Validación del esquema (Zod, compartido cliente/servidor)')

const valid = {
  name: 'Cristian Saavedra',
  email: 'cristian@ejemplo.co',
  phone: '314 270 4468',
  company: 'Drakotic',
  interest: 'ia',
  budget: '5-15',
  message: 'Necesitamos automatizar la atención por WhatsApp de nuestra agencia.',
  botField: '',
  consent: true,
  source: '/contacto',
}
check('acepta un envío correcto', contactSchema.safeParse(valid).success)
check('rechaza correo inválido', !contactSchema.safeParse({ ...valid, email: 'no-es-correo' }).success)
check('rechaza mensaje corto', !contactSchema.safeParse({ ...valid, message: 'hola' }).success)
check('rechaza sin consentimiento', !contactSchema.safeParse({ ...valid, consent: false }).success)
check('rechaza interés desconocido', !contactSchema.safeParse({ ...valid, interest: 'xxx' }).success)
check('rechaza teléfono con letras', !contactSchema.safeParse({ ...valid, phone: 'abc' }).success)
check('acepta teléfono vacío (opcional)', contactSchema.safeParse({ ...valid, phone: '' }).success)
check('detecta el honeypot lleno', !contactSchema.safeParse({ ...valid, botField: 'spam' }).success)

const payload = await getPayload({ config })

console.log('\n▸ Colección submissions (create bloqueado al público)')

// Sin overrideAccess debe fallar: es lo que protege el endpoint REST del spam.
let blocked = false
try {
  await payload.create({
    collection: 'submissions',
    data: { name: 'Bot', email: 'bot@spam.io', message: 'x'.repeat(25), status: 'new' },
    overrideAccess: false,
  })
} catch {
  blocked = true
}
check('rechaza create sin overrideAccess', blocked)

// Con overrideAccess (lo que hace el Server Action tras validar) debe funcionar.
const created = await payload.create({
  collection: 'submissions',
  overrideAccess: true,
  context: { disableRevalidate: true },
  data: {
    name: valid.name,
    email: valid.email,
    phone: valid.phone,
    company: valid.company,
    interest: 'Automatización con IA',
    budget: '$5.000.000 – $15.000.000',
    message: valid.message,
    source: valid.source,
    status: 'new',
    emailSent: false,
  },
})
check('acepta create con overrideAccess', Boolean(created?.id))

const found = await payload.findByID({ collection: 'submissions', id: created.id, overrideAccess: true })
check('el mensaje se guardó íntegro', found.message === valid.message)
check('queda registrado como nueva', found.status === 'new')

// Limpieza
await payload.delete({ collection: 'submissions', id: created.id, overrideAccess: true, context: { disableRevalidate: true } })
check('se puede borrar (limpieza)', true)

console.log(`\n▸ ${pass} correctas, ${fail} fallidas\n`)
process.exit(fail === 0 ? 0 : 1)
