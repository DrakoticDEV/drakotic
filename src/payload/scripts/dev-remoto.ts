/**
 * Arranca el sitio en local pero contra la base REMOTA.
 *
 *     npm run dev:remoto
 *
 * Sirve para comprobar, antes de desplegar, que la aplicación habla con Neon y
 * que las imágenes se sirven desde Vercel Blob — es decir, exactamente lo que
 * hará en producción, pero con el navegador en tu máquina.
 *
 * Levanta en el puerto 3001 para no chocar con `npm run dev`, que sigue usando
 * la base local en el 3000. Se pueden tener los dos abiertos y comparar.
 *
 * ⚠ ESCRIBE EN PRODUCCIÓN. Lo que edites en el panel de este proceso va a la
 * base real. Es para MIRAR, no para trabajar.
 *
 * `.env.local` no se modifica: la sustitución vive solo en el proceso hijo.
 */

import { spawnSync } from 'child_process'
import path from 'path'
import { fileURLToPath } from 'url'
import dotenv from 'dotenv'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const raiz = path.resolve(dirname, '../../..')

dotenv.config({ path: path.join(raiz, '.env.local'), quiet: true })
dotenv.config({ path: path.join(raiz, '.env'), quiet: true })

/*
 * Se prefiere la cadena CON pooler, que es la que usará Vercel: así la prueba
 * cubre también que pgbouncer no rompa nada. Si no está declarada se cae a la
 * directa, que vale para comprobar datos pero NO ejercita el pooler.
 */
const conPooler = process.env.DATABASE_URI_POOLED
const destino = conPooler || process.env.DATABASE_URI_MIGRATE

if (!destino) {
  console.error('\n  Falta DATABASE_URI_POOLED (o DATABASE_URI_MIGRATE) en .env.local\n')
  process.exit(1)
}

if (!process.env.BLOB_READ_WRITE_TOKEN) {
  console.error('\n  Falta BLOB_READ_WRITE_TOKEN: las imágenes se buscarían en disco local.\n')
  process.exit(1)
}

const visible = destino.replace(/:\/\/([^:]+):[^@]+@/, '://$1:****@')

/*
 * Next 16 sólo admite UN servidor de desarrollo por directorio de proyecto, aun
 * cambiando el puerto: si hay otro vivo, imprime "You can access the existing
 * server" y no arranca. Se avisa antes para que el fallo no parezca de conexión.
 */
console.log('')
console.log('  Si ya tienes `npm run dev` abierto, ciérralo primero:')
console.log('  Next 16 no permite dos servidores sobre el mismo proyecto.')
console.log('')
console.log('  ⚠  Base REMOTA. Lo que edites aquí va a producción.')
console.log(`     ${visible}`)
if (!conPooler) {
  console.log('     (conexión directa: esta prueba NO ejercita el pooler)')
}
console.log('     http://localhost:3001')
console.log('')

const esWindows = process.platform === 'win32'

const resultado = spawnSync(esWindows ? 'npx.cmd' : 'npx', ['next', 'dev', '-p', '3001'], {
  cwd: raiz,
  stdio: 'inherit',
  // Obligatorio en Windows: `npx` es un .cmd y sin shell falla con EINVAL.
  shell: esWindows,
  env: { ...process.env, DATABASE_URI: destino, NODE_OPTIONS: '--no-deprecation' },
})

if (resultado.error) {
  console.error(`\n  No se pudo arrancar: ${resultado.error.message}\n`)
  process.exit(1)
}

process.exit(resultado.status ?? 1)
