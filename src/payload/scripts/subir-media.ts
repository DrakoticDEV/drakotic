/**
 * Sube a Vercel Blob los archivos que ya existen en `public/media`.
 *
 *     npm run media:subir          # sube lo que falte
 *     npm run media:subir -- --dry # solo lista, no sube nada
 *
 * ── Por qué hace falta ─────────────────────────────────────────────────────
 *
 * Los registros de la colección `media` viajaron a Neon con el volcado de datos,
 * pero los ARCHIVOS siguen solo en el disco local —`public/media` está en
 * `.gitignore`—. Hasta que suban, cada imagen del sitio en producción da 404.
 *
 * ── El detalle que rompe todo si se ignora ─────────────────────────────────
 *
 * `addRandomSuffix: false` es obligatorio. Vercel Blob, por defecto, añade un
 * sufijo aleatorio al nombre para evitar colisiones: `foto-a1b2c3.png`. Payload
 * construye la URL a partir del nombre guardado en la base, así que con sufijo
 * la ruta no coincidiría y TODAS las imágenes darían 404 igualmente.
 *
 * El prefijo `media/` replica el que lleva el adaptador en `payload.config.ts`.
 */

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import dotenv from 'dotenv'
import { head, put } from '@vercel/blob'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const raiz = path.resolve(dirname, '../../..')

dotenv.config({ path: path.join(raiz, '.env.local'), quiet: true })
dotenv.config({ path: path.join(raiz, '.env'), quiet: true })

const token = process.env.BLOB_READ_WRITE_TOKEN

if (!token) {
  console.error('\n  Falta BLOB_READ_WRITE_TOKEN en .env.local\n')
  process.exit(1)
}

const ORIGEN = path.join(raiz, 'public', 'media')
const PREFIJO = 'media'
const soloListar = process.argv.includes('--dry')

if (!fs.existsSync(ORIGEN)) {
  console.error(`\n  No existe ${ORIGEN}\n`)
  process.exit(1)
}

const archivos = fs.readdirSync(ORIGEN).filter((f) => fs.statSync(path.join(ORIGEN, f)).isFile())

console.log(`\n  ${archivos.length} archivos en public/media`)
if (soloListar) console.log('  (modo lista: no se sube nada)')
console.log('')

let subidos = 0
let existentes = 0
let fallidos = 0

for (const [i, nombre] of archivos.entries()) {
  const destino = `${PREFIJO}/${nombre}`
  const posicion = `[${String(i + 1).padStart(3)}/${archivos.length}]`

  try {
    // `head` evita resubir en una segunda pasada: el script es repetible.
    await head(destino, { token })
    existentes++
    continue
  } catch {
    // No existe todavía: se sube.
  }

  if (soloListar) {
    console.log(`  ${posicion} pendiente  ${nombre}`)
    subidos++
    continue
  }

  try {
    await put(destino, fs.readFileSync(path.join(ORIGEN, nombre)), {
      access: 'public',
      token,
      // Ver la nota de cabecera: sin esto las URLs no coinciden con la base.
      addRandomSuffix: false,
    })
    subidos++
    console.log(`  ${posicion} ok         ${nombre}`)
  } catch (error) {
    fallidos++
    console.error(`  ${posicion} FALLO      ${nombre} — ${(error as Error).message}`)
  }
}

console.log(
  `\n  ${soloListar ? 'pendientes' : 'subidos'}: ${subidos}   ya estaban: ${existentes}   fallidos: ${fallidos}\n`,
)

process.exit(fallidos > 0 ? 1 : 0)
