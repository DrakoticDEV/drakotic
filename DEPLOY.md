# Despliegue — Vercel + Neon + Vercel Blob

> **Cambio de proveedores.** Se planificó sobre Supabase, que daba base de datos
> y almacenamiento a la vez, pero se agotó el límite de proyectos de su plan
> gratuito. Ahora son dos servicios: **Neon** para Postgres y **Vercel Blob**
> para los archivos.
>
> Blob se eligió por simplicidad: se crea desde el mismo panel de Vercel, inyecta
> su token solo, y no hay que configurar dominios públicos, CORS ni permisos —que
> era el punto donde R2 se complicaba. A cambio, su plan gratuito es más ajustado
> que los 10 GB de R2.
>
> El código admite los dos: si existe `BLOB_READ_WRITE_TOKEN` usa Blob, y si no,
> cae al adaptador S3. **Cloudflare R2 y Supabase siguen funcionando** sin tocar
> nada, por si algún día conviene salir de Vercel.

Guía operativa para llevar el sitio de la máquina local a producción. Escrita
contra el estado real del repositorio, no como plantilla genérica.

---

## Punto de partida

Antes de empezar, esto es lo que hay:

|                | Estado                                                             |
| -------------- | ------------------------------------------------------------------ |
| Base de datos  | **Postgres local** (`127.0.0.1:5432`). Todo el contenido vive aquí |
| Almacenamiento | **Sin configurar**. Las imágenes están en `public/media` del disco |
| Migraciones    | **No existen**. El directorio `src/payload/migrations` está vacío  |
| Esquema        | Se ha ido creando con el `push` automático de desarrollo           |

Los tres puntos hay que resolverlos antes del primer despliegue. Si subes tal
cual: Vercel no alcanza tu `127.0.0.1`, el build falla por tablas inexistentes y
las imágenes desaparecen en el primer redeploy.

---

## Reparto: qué se hace en local y qué en Vercel

Todo el trabajo de migración se hace **desde la máquina local**. En Vercel solo se
añaden variables de entorno: no se migra ni se siembra desde ahí.

### Herramientas — no hay que instalar nada

| Necesario           | Estado                                                                                                           |
| ------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `pg_dump` · `psql`  | Instalados en `C:\Program Files\PostgreSQL\18\bin`. **No están en el PATH**: hay que llamarlos por ruta completa |
| Subida al bucket    | `@aws-sdk/client-s3` ya es dependencia del proyecto; la subida se hace con un script de Node                     |
| Base de datos local | `drakotic_dev` en `127.0.0.1:5432`, credenciales en `.env.local`                                                 |

### Fase 1 — En local, con las credenciales de Supabase

Añadir a `.env.local` (**no compartir por chat ni commitear**):

```bash
# Conexión de Neon SIN el sufijo -pooler: las migraciones necesitan
# conexión directa, el pooler no soporta su DDL
DATABASE_URI_MIGRATE=postgresql://<user>:<pass>@ep-xxx.<region>.aws.neon.tech/<db>?sslmode=require

S3_BUCKET=<nombre del bucket en R2>
S3_REGION=auto
S3_ENDPOINT=https://<account-id>.r2.cloudflarestorage.com
S3_ACCESS_KEY_ID=<...>
S3_SECRET_ACCESS_KEY=<...>
MEDIA_PUBLIC_URL=https://cdn.tudominio.co/media
```

Requisitos previos: base creada en **Neon**, y bucket en **Cloudflare R2** con su
dominio público configurado (paso 1 del apartado siguiente).

Con eso, el orden de los pasos de abajo es:

| Orden | Paso                | Qué hace                                             |
| ----- | ------------------- | ---------------------------------------------------- |
| 1     | §2 `migrate:create` | Genera la primera migración. No existe ninguna       |
| 2     | §3 `migrate`        | Crea las tablas en Supabase, por la conexión directa |
| 3     | §4 volcado de datos | Copia el contenido. Después del esquema, no antes    |
| 4     | §4b subir imágenes  | Los 108 archivos al bucket, conservando rutas        |
| 5     | §"Comprobaciones"   | Contar documentos y abrir un proyecto del portafolio |

### Fase 2 — En Vercel, solo variables

Con la base ya poblada, en **Settings → Environment Variables**, marcadas para
_Production_, _Preview_ y _Development_. La lista completa está en la sección
siguiente. Dos diferencias respecto a local:

- `DATABASE_URI` usa el host **con `-pooler`** de Neon, no el directo. Serverless
  abre muchas conexiones cortas y con la directa se agota el límite de Postgres.
- `DATABASE_URI_MIGRATE` **no se añade**: solo existe para migrar desde local.
- `MEDIA_PUBLIC_URL` **sí se añade**, o `next/image` rechazará las imágenes
  del bucket con un 400.

El comando de build y el framework los detecta Vercel solo.

---

## Variables de entorno

Todas van en Vercel → _Settings → Environment Variables_. La plantilla está en
`.env.example`.

### Obligatorias

| Variable                 | Qué es                                 | Dónde se saca                                                                                          |
| ------------------------ | -------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `DATABASE_URI`           | Cadena de conexión de Postgres         | Neon → _Dashboard → Connection string_. Usa el host **con `-pooler`** y añade `?sslmode=require`       |
| `PAYLOAD_SECRET`         | Clave para firmar sesiones y tokens    | Genérala: `openssl rand -base64 32`. **No reutilices la de desarrollo**                                |
| `NEXT_PUBLIC_SERVER_URL` | URL pública del sitio, sin barra final | `https://drakotic.co`. Si se queda en `localhost`, los canónicos y las imágenes sociales apuntarán ahí |

### Almacenamiento de imágenes — obligatorias en producción

Sin estas, Payload guarda en disco y **Vercel borra el disco en cada
despliegue**. El adaptador S3 se activa solo cuando existen `S3_BUCKET`,
`S3_ACCESS_KEY_ID` y `S3_SECRET_ACCESS_KEY`.

| Variable               | Valor con Cloudflare R2                                   |
| ---------------------- | --------------------------------------------------------- |
| `S3_BUCKET`            | Nombre del bucket en R2                                   |
| `S3_ENDPOINT`          | `https://<account-id>.r2.cloudflarestorage.com`           |
| `S3_ACCESS_KEY_ID`     | R2 → _Manage API tokens_ → token con permiso de escritura |
| `S3_SECRET_ACCESS_KEY` | Igual que la anterior                                     |
| `S3_REGION`            | `auto` — R2 no usa regiones                               |
| `MEDIA_PUBLIC_URL`     | La URL pública del bucket. Ver abajo                      |

#### `MEDIA_PUBLIC_URL` — la variable nueva, y por qué existe

`next/image` solo optimiza hosts declarados en `remotePatterns`; uno no declarado
devuelve **400**. Antes ese host se derivaba de `S3_ENDPOINT`, lo cual funcionaba
con Supabase porque sirve los archivos por el mismo dominio del endpoint.

**Con R2 no coincide**: el endpoint es `<account-id>.r2.cloudflarestorage.com`
—que no es público— y los archivos se sirven por un dominio propio. Además la
ruta cambia: Supabase usa `/storage/v1/object/public/…` y R2 sirve directamente
el prefijo del bucket.

Por eso `next.config.ts` acepta ahora `MEDIA_PUBLIC_URL` como URL base pública
real, y de ella deriva host y ruta. Si no se declara, mantiene el comportamiento
anterior con Supabase.

Con dominio propio, lo recomendado:

```
MEDIA_PUBLIC_URL=https://cdn.tudominio.co/media
```

Deriva a host `cdn.tudominio.co` y ruta `/media/**`. Si el dominio se dedica
entero a los archivos, basta `https://cdn.tudominio.co` y permite todo el host.

### Opcionales

| Variable              | Para qué                                                                           | Si falta                                                                        |
| --------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `RESEND_API_KEY`      | Enviar el aviso de cada formulario                                                 | El formulario **guarda igual** la solicitud en el CMS, pero nadie recibe correo |
| `CONTACT_TO_EMAIL`    | Destinatario del aviso                                                             | Cae a `info@drakotic.co`                                                        |
| `CONTACT_FROM_EMAIL`  | Remitente verificado en Resend                                                     | —                                                                               |
| `PREVIEW_SECRET`      | Vista previa de borradores desde el panel                                          | La previsualización no funciona                                                 |
| `DATABASE_URI_DIRECT` | Declarada en la plantilla pero **hoy no la lee nadie**. Ver la nota de migraciones | —                                                                               |

### No las definas en Vercel

| Variable                                   | Por qué                                                                                                                                                                    |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NODE_ENV`                                 | La gestiona Vercel. Definirla a mano puede activar el `push` automático del esquema en producción, que escribiría en la base sin migración y sin registro de lo que cambió |
| `SEED_ADMIN_EMAIL` · `SEED_ADMIN_PASSWORD` | Solo las usa el seed, que se ejecuta desde tu máquina                                                                                                                      |
| `VERCEL_PROJECT_PRODUCTION_URL`            | Vercel la inyecta sola                                                                                                                                                     |

> **El correo del formulario sí está implementado.** El código lee
> `RESEND_API_KEY` y envía el aviso. No hay que programar nada: basta la clave y
> el dominio verificado en Resend.
>
> Aparte de eso, Payload avisa por consola de que no tiene _adaptador de email_
> propio. Son cosas distintas: eso afecta solo a los correos del panel —recuperar
> contraseña— y no al formulario de contacto.

---

## Paso a paso

### 1. Crear el almacenamiento en Vercel

_Proyecto en Vercel → Storage → Create Database → **Blob**_.

Al crearlo, Vercel añade **`BLOB_READ_WRITE_TOKEN`** al proyecto por su cuenta.
No hay que copiar credenciales, ni configurar un dominio público, ni tocar CORS,
ni abrir permisos de lectura: el store es público desde el primer momento y se
sirve por la CDN de Vercel.

Para trabajar en local contra ese mismo store, copia el token desde
_Settings → Environment Variables_ a tu `.env.local`:

```bash
BLOB_READ_WRITE_TOKEN=vercel_blob_rw_...
```

> **Cómo decide el código.** En `payload.config.ts`, si existe
> `BLOB_READ_WRITE_TOKEN` se activa Vercel Blob; si no, se usa el adaptador S3
> con `S3_BUCKET` + claves; y sin ninguno de los dos, disco local. Ese último
> caso es el correcto en desarrollo y el que **no debe ocurrir en producción**.

`next.config.ts` reconoce el host de Blob solo: abre
`**.public.blob.vercel-storage.com`, porque el identificador del store lo genera
Vercel y no se puede declarar a mano.

#### Alternativa: Cloudflare R2 o Supabase

Siguen soportados sin cambios de código. Requieren `S3_BUCKET`, `S3_ENDPOINT`,
`S3_REGION`, las dos claves y —con R2— `MEDIA_PUBLIC_URL` apuntando a un dominio
propio conectado al bucket, porque un bucket de R2 no es público por defecto y
sin eso las imágenes dan 403.

### 2 y 3. Crear el esquema en Neon, con un solo comando

```bash
npm run migrate:remote create    # genera la primera migración
npm run migrate:remote           # la aplica en Neon
```

No hay que editar `.env.local` ni recordar devolverlo a su sitio: el script
sustituye la conexión **solo dentro de su propio proceso** y lee
`DATABASE_URI_MIGRATE`. Tu base de desarrollo no se toca.

Trae dos guardarraíles, porque los dos fallos son fáciles y caros:

- **Sin `DATABASE_URI_MIGRATE`** se detiene y te dice qué añadir. Nunca migra
  contra la base local por accidente.
- **Si la cadena lleva `-pooler`** se niega a arrancar. El pooler en modo
  transaction no admite el DDL con sentencias preparadas de las migraciones:
  fallaría a mitad dejando el esquema incompleto.

Además enmascara la contraseña al imprimir el destino, que este comando se corre
a menudo compartiendo pantalla.

> El primer `create` genera la migración inicial con **todo** el esquema, incluido
> el campo `scene` del bloque de foco. En producción `push` no se ejecuta: sin
> migración, la base queda sin tablas y el build falla.

### 4. Poblar el contenido

```bash
npm run seed
```

Reconstruye categorías, los 5 servicios, los 14 proyectos, testimonios, planes,
preguntas frecuentes, el equipo, los globales, la portada con sus 12 secciones y
las 6 cabeceras de listado. Es idempotente: se puede repetir.

> **Dos cosas que el seed NO reconstruye**, porque se cargaron con scripts
> puntuales:
>
> - **El SEO de los 20 registros** — títulos y descripciones de la portada, los
>   5 servicios y los 14 proyectos. Sin esto cada página cae a su texto de
>   respaldo, que funciona pero es genérico.
> - **Las 7 fotos del equipo** y sus puntos focales.
>
> Habría que incorporarlos al seed antes de migrar, o volver a cargarlos a mano
> en el panel.

#### Alternativa recomendada: copiar la base, solo los datos

Dado lo que el seed no reconstruye, para el primer despliegue sale mejor **copiar
el contenido de la base local** que sembrar y recomponer a mano.

> **Solo datos, NO el esquema.** El Postgres local es la **18** y Supabase corre
> una versión anterior. Un volcado completo de la 18 arrastra parámetros de
> configuración que un servidor más viejo no reconoce, y la restauración aborta.
>
> Volcando solo los datos y dejando que la migración de Payload cree las tablas,
> el problema no existe: el esquema lo genera quien sabe cómo debe ser, y los
> datos son portables entre versiones. Por eso este paso va **después** del 3.

`pg_dump` y `psql` no están en el PATH, pero sí instalados. Se llaman por ruta:

```bash
PG="/c/Program Files/PostgreSQL/18/bin"

# 1. Volcado de DATOS de la base local (el esquema ya lo creó `migrate`)
"$PG/pg_dump" --data-only --no-owner --no-privileges   --disable-triggers   "postgresql://postgres:<pass>@127.0.0.1:5432/drakotic_dev" > drakotic-datos.sql

# 2. Carga en Neon por la conexión DIRECTA (sin -pooler), nunca el pooler
"$PG/psql" "$DATABASE_URI_MIGRATE" -f drakotic-datos.sql
```

`--disable-triggers` evita que las claves foráneas se validen en medio de la
carga: el volcado no garantiza que una tabla llegue después de aquella a la que
apunta.

Conserva los textos SEO, las fotos del equipo con sus puntos focales, las
versiones y borradores, y los ajustes hechos desde el panel.

Inventario actual, para comprobar que la carga quedó completa:

| Colección            | Documentos         |
| -------------------- | ------------------ |
| Proyectos            | 14                 |
| Páginas              | 7                  |
| Servicios            | 5                  |
| Equipo               | 7 (los 7 con foto) |
| Media                | 28                 |
| Preguntas frecuentes | 10                 |
| Planes               | 5                  |
| Categorías           | 7                  |
| Testimonios          | 2                  |
| Entradas de blog     | 0                  |

El `seed` queda entonces como respaldo para instalaciones desde cero, no como el
camino del primer despliegue.

### 4b. Subir los archivos que ya existen

Crear el bucket no mueve nada: los **108 archivos** de `public/media` siguen solo
en tu disco, y además ese directorio está en `.gitignore`, así que **no viajan con
el repositorio**.

Hay que subirlos una vez al bucket **conservando las rutas**, o los 28 registros
de la colección `media` quedarán apuntando a archivos que no existen y el sitio
mostrará huecos. La comprobación rápida después de subir: abrir cualquier proyecto
del portafolio y ver que carga su portada.

### 5. Desplegar

Conecta el repositorio en Vercel. No hace falta tocar el comando de build: el de
`package.json` ya genera el mapa de importaciones de Payload antes de compilar.

Requiere **Node 20.9 o superior** (declarado en `engines`).

---

## Cómo funcionan las migraciones aquí

`payload.config.ts` lleva:

```ts
push: process.env.NODE_ENV === 'development'
```

En desarrollo, Payload sincroniza el esquema solo al arrancar. En producción
**no**: espera que las tablas existan.

La consecuencia práctica: **cada vez que se añade o modifica un campo o un
bloque, hay que crear una migración** con `npm run migrate:create` y commitearla.
Si no, el build de producción falla al consultar una columna que no existe.

Ya pasó durante el desarrollo, al añadir el bloque de foco de servicio y el
campo de subtítulo de cabecera.

Un aviso sobre el `push` en desarrollo: solo corre **al inicializar Payload**. Si
el servidor de desarrollo ya estaba arrancado cuando cambiaste el esquema, no se
entera. Reinícialo.

---

## Comprobaciones tras el primer despliegue

- [ ] `/` carga con las 11 secciones y las métricas cuentan hasta 14 · 9 · 7
- [ ] `/portafolio` muestra los 14 proyectos **con sus imágenes** — si salen rotas, el problema es S3
- [ ] `/equipo` muestra las 7 fotos, no las iniciales
- [ ] `/admin` permite entrar y editar
- [ ] Enviar el formulario de `/contacto` y verificar que aparece en _Solicitudes_ del panel
- [ ] Ver el código fuente de `/servicios/diseno-desarrollo-web`: el canónico debe apuntar al dominio real, no a `localhost`
- [ ] `/og` devuelve una imagen PNG de 1200×630

---

## Errores probables

| Síntoma                                   | Causa                                                                          |
| ----------------------------------------- | ------------------------------------------------------------------------------ |
| Build falla con «no existe la columna…»   | Falta crear o ejecutar la migración                                            |
| Todas las imágenes rotas                  | S3 sin configurar, o bucket privado                                            |
| Imágenes con 400 del optimizador          | `S3_ENDPOINT` mal formado: `next.config.ts` deriva de ahí el dominio permitido |
| Las imágenes desaparecen tras un redeploy | Se están guardando en `public/media`: falta el adaptador S3                    |
| Canónicos apuntando a `localhost`         | `NEXT_PUBLIC_SERVER_URL` sin actualizar                                        |
| El formulario guarda pero no llega correo | `RESEND_API_KEY` ausente. No es un fallo del formulario                        |
| Error de DDL al migrar                    | Estás migrando contra el pooler. Usa la conexión directa (5432)                |

---

## Antes de nada: versiona el proyecto

En el momento de escribir esto **el repositorio no tiene ningún commit**. Todo el
trabajo existe solo en el disco local, sin red de seguridad, y Vercel necesita un
repositorio para desplegar.

Es el primer paso, antes que cualquier otro de esta guía.
