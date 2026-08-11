/**
 * Migración contra la base REMOTA, en un solo comando.
 *
 *     npm run migrate:remote
 *
 * ── Por qué existe este script ─────────────────────────────────────────────
 *
 * `payload migrate` lee `DATABASE_URI`, que en local apunta al Postgres de
 * desarrollo. Migrar a Neon obligaba a editar `.env.local` a mano, correr el
 * comando y acordarse de dejarlo como estaba — y olvidarse del último paso
 * significa que el siguiente `npm run dev` escribe en producción.
 *
 * Aquí se sustituye la variable SOLO en el proceso hijo. El archivo `.env.local`
 * no se toca en ningún momento.
 *
 * ── Por qué la conexión directa y no el pooler ─────────────────────────────
 *
 * Las migraciones ejecutan DDL con sentencias preparadas, y un pooler en modo
 * transaction no lo soporta: falla a mitad y deja el esquema incompleto. Por eso
 * `DATABASE_URI_MIGRATE` debe ser el host de Neon SIN el sufijo `-pooler`, y el
 * script se niega a arrancar si detecta que le han pasado el pooler.
 */

import { spawnSync } from 'child_process'
import path from 'path'
import { fileURLToPath } from 'url'
import dotenv from 'dotenv'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const raiz = path.resolve(dirname, '../../..')

dotenv.config({ path: path.join(raiz, '.env.local'), quiet: true })
dotenv.config({ path: path.join(raiz, '.env'), quiet: true })

const destino = process.env.DATABASE_URI_MIGRATE

if (!destino) {
  console.error(
    [
      '',
      '  Falta DATABASE_URI_MIGRATE.',
      '',
      '  Añádela a .env.local con la conexión de Neon SIN el sufijo -pooler:',
      '',
      '    DATABASE_URI_MIGRATE=postgresql://<user>:<pass>@ep-xxx.<region>.aws.neon.tech/<db>?sslmode=require',
      '',
    ].join('\n'),
  )
  process.exit(1)
}

if (destino.includes('-pooler')) {
  console.error(
    [
      '',
      '  DATABASE_URI_MIGRATE apunta al POOLER y las migraciones fallarán.',
      '',
      '  El pooler en modo transaction no admite el DDL con sentencias',
      '  preparadas que usan las migraciones. Quita "-pooler" del host.',
      '',
    ].join('\n'),
  )
  process.exit(1)
}

// Se enmascara la contraseña: este comando se corre a menudo compartiendo pantalla.
const visible = destino.replace(/:\/\/([^:]+):[^@]+@/, '://$1:****@')
const accion = process.argv[2] === 'create' ? 'migrate:create' : 'migrate'

console.log(`\n  ${accion} → ${visible}\n`)

const esWindows = process.platform === 'win32'

const resultado = spawnSync(
  esWindows ? 'npx.cmd' : 'npx',
  ['payload', accion, ...process.argv.slice(3)],
  {
    cwd: raiz,
    stdio: 'inherit',
    /*
      `shell: true` en Windows es obligatorio, no cosmético.

      Desde Node 18.20 / 20.12, lanzar un `.cmd` sin shell falla con EINVAL —es
      una corrección de seguridad—. Y `npx` en Windows ES un `.cmd`. Sin esto el
      comando no llega a ejecutarse nunca.
    */
    shell: esWindows,
    // La sustitución vive solo aquí: `.env.local` queda intacto.
    env: { ...process.env, DATABASE_URI: destino, NODE_OPTIONS: '--no-deprecation' },
  },
)

/*
  El error del propio spawn hay que mirarlo aparte: cuando falla, `status` es
  `null` y el proceso termina sin imprimir NADA. La primera versión de este
  script no lo comprobaba, y el fallo de EINVAL pasaba por "no hizo nada" —el
  peor modo de fallo posible en un comando de migración.
*/
if (resultado.error) {
  console.error(`\n  No se pudo ejecutar el CLI de Payload: ${resultado.error.message}\n`)
  process.exit(1)
}

if (resultado.status !== 0) {
  console.error(`\n  ${accion} terminó con código ${resultado.status}\n`)
}

process.exit(resultado.status ?? 1)
