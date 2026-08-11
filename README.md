# Drakotic — sitio corporativo

Rediseño completo de [drakotic.co](https://drakotic.co) sobre Next.js App Router
con CMS propio. Reemplaza un WordPress con page-builder por un sitio estático
con panel de administración en la misma aplicación.

## Stack

| Capa | Elección | Por qué |
|---|---|---|
| Framework | **Next.js 16** (App Router, Turbopack) | Server Components por defecto: el HTML llega completo y el JS del cliente es mínimo |
| Lenguaje | **TypeScript** estricto + `noUncheckedIndexedAccess` | |
| Estilos | **Tailwind v4** con tokens semánticos en CSS | Un solo lugar donde cambia el tema (ver `DESIGN.md`) |
| CMS | **Payload 3** | Corre *dentro* de la misma app Next; tipos generados desde el schema |
| Base de datos | **Supabase** (Postgres) | |
| Archivos | **Supabase Storage** (S3-compatible) | El filesystem de Vercel es de solo lectura |
| Formularios | React Hook Form + Zod + Server Actions | El mismo esquema valida en cliente y servidor |
| Animación | CSS en el camino crítico, **Framer Motion** donde aporta física real | Ver "Motion" más abajo |
| Deploy | Vercel | |

## Arranque local

```bash
npm install
cp .env.example .env.local     # y rellenar (ver más abajo)
npm run seed                   # carga el contenido inicial
npm run dev
```

- Sitio: http://localhost:3000
- Panel: http://localhost:3000/admin

El seed crea el usuario `info@drakotic.co` con contraseña `Drakotic2026!`.
**Cámbiala en el primer inicio de sesión.**

## Variables de entorno

Ver `.env.example` para la lista completa y comentada. Las críticas:

| Variable | Nota |
|---|---|
| `PAYLOAD_SECRET` | Sin ella la app no arranca (falla explícitamente). Genera una con `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `DATABASE_URI` | Pooler de Supabase, **puerto 6543**, con `?pgbouncer=true&connection_limit=1`. Obligatorio en serverless |
| `DATABASE_URI_DIRECT` | Conexión directa, **puerto 5432**. Solo para migraciones: pgbouncer en modo transaction no soporta el DDL de Drizzle |
| `S3_*` | Bucket público `media` + claves de acceso S3 de Supabase Storage |
| `RESEND_API_KEY` | Opcional. Sin ella las solicitudes se guardan en el CMS pero no se envía correo |
| `PREVIEW_SECRET` | Para el preview de borradores |

## Despliegue en Vercel + Supabase

1. **Supabase**
   - Crear proyecto.
   - `Storage` → nuevo bucket **público** llamado `media`.
   - `Project Settings → Storage → S3 access keys` → generar clave.
   - `Project Settings → Database` → copiar las dos connection strings.

2. **Vercel**
   - Importar el repositorio.
   - Cargar todas las variables de `.env.example` con los valores reales.
   - `NEXT_PUBLIC_SERVER_URL` = el dominio final (sin slash al final).

3. **Migraciones** — desde local, apuntando a Supabase:
   ```bash
   npm run migrate:create   # genera la migración a partir del schema
   npm run migrate          # la aplica
   npm run seed             # solo la primera vez
   ```

4. **Search Console** — pegar el código de verificación en
   *Ajustes del sitio → SEO por defecto*. No requiere deploy.

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run dev` | Desarrollo con Turbopack |
| `npm run build` | Build de producción |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run verify` | Verifica el formulario de contacto: esquema Zod + control de acceso de `submissions` |
| `npm run seed` | Carga contenido inicial (idempotente) |
| `npm run generate:types` | Regenera `payload-types.ts` tras cambiar el schema |
| `npm run generate:importmap` | Regenera el mapa de componentes del panel. **`npm run build` ya lo ejecuta**: si queda desactualizado, los campos de los plugins (SEO) y los editores de texto dejan de renderizarse sin dar ningún error |
| `npm run migrate:create` / `migrate` | Migraciones de base de datos |

## Arquitectura

```
src/
├── app/
│   ├── (site)/          Sitio público. Root layout propio.
│   └── (payload)/       Panel de administración. Root layout propio.
├── payload/
│   ├── collections/     14 colecciones
│   ├── globals/         menú · footer · ajustes
│   ├── blocks/          16 bloques de contenido
│   ├── fields/          campos reutilizables (slug, link, icono, richText)
│   ├── hooks/           invalidación de caché al publicar
│   ├── seed/            contenido inicial + assets
│   └── tests/           verificación sin navegador
├── features/            código por dominio (blocks, contact, shared)
├── components/          ui · layout · motion · seo
├── hooks/
├── lib/                 queries · seo · links · motion · fonts · utils
└── styles/globals.css   design tokens
```

Dos *route groups* con root layout independiente: el CSS del sitio no se filtra
al panel ni al contrario.

**Acceso a datos.** Ningún componente llama a `payload.find` directamente; todo
pasa por `src/lib/queries.ts`, con `depth` y `select` explícitos en cada consulta
y caché por tag. Los hooks `afterChange` de Payload invalidan esos tags al
publicar, así que el sitio es estático pero se actualiza al instante.

## Motion

Regla del proyecto, derivada de medir con Lighthouse en móvil:

- **Primer viewport → CSS.** El hero no espera a que hidrate JavaScript. Cuando
  el titular arrancaba en `opacity: 0` y lo revelaba Motion, el LCP en móvil se
  iba a 4.9 s y Performance a 75.
- **Debajo del pliegue → `Reveal` / `Stagger`.** IntersectionObserver + una
  transición CSS. ~1 KB en total, frente al runtime completo de Motion
  multiplicado por las ~25 instancias que hay por página.
- **Framer Motion** se reserva para lo que CSS no puede hacer: interpolación
  numérica (`Counter`), animación a altura automática con salida
  (`AnnouncementBar`) y las entradas/salidas del formulario. Ninguno está en el
  camino crítico.
- El acordeón usa `<details>` nativo: 0 KB, accesible de fábrica y funciona sin
  JavaScript.

Todo respeta `prefers-reduced-motion` en CSS **y** en JS, y el contenido es
visible con `@media (scripting: none)` y al imprimir.

## Lighthouse

Medido sobre `next start` en localhost (sin CDN y sin Brotli, que es el
escenario más pesimista).

| Página | Perf | A11y | Best Practices | SEO |
|---|---|---|---|---|
| Home | 99 | 100 | 100 | 100 |
| Servicio | 99 | 100 | 100 | 100 |
| Caso de estudio | 99 | 100 | 100 | 100 |
| Portafolio | 99 | 100 | 100 | 100 |
| Contacto | 99 | 100 | 100 | 100 |
| FAQ | 99 | 100 | 100 | 100 |

Core Web Vitals en desktop: **LCP 0.8–1.0 s · TBT 0 ms · CLS ≤ 0.018**.

En móvil (throttling simulado a 1.6 Mbps y CPU ×4): **Performance 82**,
accesibilidad, buenas prácticas y SEO en 100. El techo lo pone el baseline de
React + Next (~150 KB comprimidos) sobre un enlace simulado muy lento; en Vercel
mejora por Brotli y CDN de borde. Ver "Pendiente" abajo.

## Contenido migrado

Del sitio anterior, sin inventar nada: 5 servicios, 14 proyectos con caso de
estudio, 7 miembros del equipo, 5 planes con los precios publicados, 2
testimonios reales, 10 preguntas frecuentes redactadas para este sitio, y los
datos de contacto, menú y footer.

Las URLs de WordPress redirigen con 308 permanente a las nuevas
(`next.config.ts`), así que no se pierde posicionamiento.

## Pendiente

- **Fotos del equipo**: la página `/equipo` muestra iniciales sobre el color de
  marca hasta que se suban desde el panel.
- **Logo en SVG**: el asset actual es un PNG de 636×324. Un SVG horizontal se
  vería nítido a cualquier tamaño.
- **Blog vacío**: la estructura está lista; falta publicar el primer artículo.
- **Performance en móvil**: el mayor lastre restante son los 79 KB de
  React Hook Form + Zod en la ruta `/contacto`. Sustituirlos por
  `useActionState` con validación nativa los eliminaría, a costa de salir del
  stack pedido. Es una decisión de producto, no técnica.
