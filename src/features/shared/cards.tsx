import { ArrowRight, ArrowUpRight } from '@phosphor-icons/react/dist/ssr'
import Link from 'next/link'
import { Badge, TechTag } from '@/components/ui/badge'
import { Card, CardBody, CardText, CardTitle } from '@/components/ui/card'
import { SERVICE_SCENE, HeaderScene } from '@/components/ui/header-scene'
import { Icon } from '@/components/ui/icon'
import { InitialsAvatar, MediaImage, resolveMedia } from '@/components/ui/media-image'
import type {
  Category,
  Post,
  Project,
  Service,
  TeamMember,
  Testimonial,
} from '@/payload/payload-types'
import { ROUTES } from '@/lib/site'
import { cn, formatDate } from '@/lib/utils'

/**
 * Nota transversal a todas las tarjetas: sus <Link> llevan `prefetch={false}`.
 * Next precarga por defecto cada ruta enlazada que entra en viewport; con 14
 * tarjetas en el portafolio eso suponía 84 KB de payloads RSC y los chunks de
 * esas rutas en cada carga. El prefetch al pasar el cursor sigue funcionando.
 */

/* ────────────────────────────────────────────────────────────────────────────
   SERVICIO
   ──────────────────────────────────────────────────────────────────────────── */

/**
 * Tarjeta de servicio.
 *
 * `size="lg"` es la celda grande del bento. La variación de tamaño es lo que
 * evita que la rejilla sea "seis tarjetas iguales", que es el patrón más
 * reconocible de página generada.
 */
export function ServiceCard({
  service,
  size = 'md',
  className,
  /**
   * Nivel semántico del título. En una página índice (h1 + tarjetas) las
   * tarjetas son h2; dentro de una sección que ya tiene su h2, son h3. Sin este
   * control, el índice saltaba de h1 a h3 y eso es un fallo de `heading-order`.
   */
  headingLevel = 'h3',
  /**
   * En la celda grande, pinta la escena animada del servicio en lugar de su
   * fotografía. La foto que había ahí era una imagen de archivo genérica; la
   * escena es un dibujo del propio servicio y además se mueve, que es lo que
   * esta sección necesitaba. La imagen sigue disponible sin este prop.
   */
  scene = false,
  /**
   * Compone la tarjeta destacada en horizontal: visual a un lado, texto al otro.
   *
   * En vertical, la celda grande medía 618px de alto y las tarjetas apiladas a su
   * derecha se estiraban para igualarla, quedando con ~120px de vacío interior
   * cada una. Repartir en horizontal usa el ancho —que sobraba— en lugar del
   * alto, y ninguna tarjeta tiene que estirarse.
   */
  wide = false,
}: {
  service: Service
  size?: 'md' | 'lg'
  className?: string
  headingLevel?: 'h2' | 'h3'
  scene?: boolean
  wide?: boolean
}) {
  const media = resolveMedia(service.heroMedia)
  const variant = scene ? (SERVICE_SCENE[service.slug] ?? 'services') : null

  return (
    <Card interactive as="article" className={className}>
      <Link
        href={ROUTES.service(service.slug)}
        prefetch={false}
        className={cn(
          'flex h-full flex-col',
          // `items-stretch` para que el visual llene el alto de la fila: con
          // `items-center` quedaba flotando con aire arriba y abajo.
          // `gap-10` y no `gap-2`: con 8px el texto quedaba pegado al panel de la
          // animación —11px reales entre el borde del panel y la primera letra—
          // y las dos mitades se leían como una sola masa.
          wide && 'lg:grid lg:grid-cols-2 lg:items-stretch lg:gap-10',
        )}
      >
        <span className="sr-only">Ver el servicio {service.title}</span>

        {size === 'lg' && (variant || media) ? (
          /*
            21:9 y no 16:9. La celda grande marca la altura de la fila, y las dos
            tarjetas apiladas a su derecha se reparten esa altura: con 16:9 la
            grande medía 775px y cada apilada quedaba con ~150px de vacío
            interior. Con el recorte panorámico las alturas casi coinciden y el
            enlace "Ver servicio" queda justo bajo el texto.
          */
          <div
            className={cn(
              'relative w-full overflow-hidden rounded-[20px]',
              // En horizontal el visual no lleva proporción fija desde `lg`: la
              // altura la marca el texto de al lado y el visual la iguala.
              wide ? 'aspect-[16/10] lg:aspect-auto lg:min-h-[19rem]' : 'aspect-[21/9]',
            )}
          >
            {variant ? (
              /*
                La escena se dibuja con materiales claros, así que necesita
                fondo oscuro propio: `surface-invert` redefine los tokens del
                recuadro sin oscurecer la tarjeta que lo contiene.
              */
              <div className="surface-invert absolute inset-0 bg-[var(--surface-base)]">
                <HeaderScene
                  variant={variant}
                  className="absolute inset-0 h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>
            ) : (
              <MediaImage
                media={media!}
                fill
                sizes="(max-width: 768px) 100vw, 60vw"
                className="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            )}
          </div>
        ) : null}

        <CardBody
          className={cn(
            'flex flex-1 flex-col gap-3',
            size === 'lg' && 'gap-4',
            // En horizontal el texto se centra contra el visual alto; si se
            // alineara arriba, la mitad derecha quedaría descompensada.
            wide && 'lg:justify-center',
          )}
        >
          <span
            className={cn(
              'rounded-input grid place-items-center bg-[var(--accent-soft)] text-[var(--accent-text)]',
              size === 'lg' ? 'size-12' : 'size-10',
            )}
            aria-hidden="true"
          >
            <Icon name={service.icon} size={size === 'lg' ? 24 : 20} weight="duotone" />
          </span>

          <CardTitle className={cn(size === 'lg' && 'text-display-sm')} as={headingLevel}>
            {service.title}
          </CardTitle>

          <CardText
            className={cn(
              // `flex-1` empuja el enlace al pie de la tarjeta en vertical, que
              // es lo que alinea los "Ver servicio" de una fila. En horizontal
              // sobra: con el centrado abría un hueco de 90px entre la
              // descripción y las etiquetas.
              //
              // Se OMITE en vez de sobrescribirse con `lg:flex-none`: esa clase
              // no ganaba —el `<p>` seguía midiendo `flex-grow: 1`— y omitirla
              // no depende de especificidad ni del orden de tailwind-merge.
              !wide && 'flex-1',
              size === 'lg' && 'text-base',
            )}
          >
            {service.summary}
          </CardText>

          {size === 'lg' && service.deliverables?.length ? (
            <ul className="mt-1 flex flex-wrap gap-2">
              {service.deliverables.slice(0, 4).map((item) => (
                <li key={item.id ?? item.label}>
                  <TechTag>{item.label}</TechTag>
                </li>
              ))}
            </ul>
          ) : null}

          <span
            className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent-text)]"
            aria-hidden="true"
          >
            Ver servicio
            <ArrowRight
              className="size-3.5 transition-transform duration-300 ease-out group-hover:translate-x-1"
              aria-hidden="true"
            />
          </span>
        </CardBody>
      </Link>
    </Card>
  )
}

/**
 * Fila de servicio para el layout de lista.
 *
 * Sin contenedor de tarjeta: se agrupa con `divide-y`. El design system
 * reserva las tarjetas para cuando la elevación comunica jerarquía real.
 */
export function ServiceRow({ service, index }: { service: Service; index: number }) {
  return (
    <article className="group">
      <Link
        href={ROUTES.service(service.slug)}
        prefetch={false}
        className="grid grid-cols-[auto_1fr_auto] items-center gap-5 py-7 transition-colors duration-200 md:gap-8"
      >
        <span className="font-mono text-xs text-[var(--text-tertiary)] tabular-nums">
          {String(index + 1).padStart(2, '0')}
        </span>

        <span className="min-w-0">
          <span className="flex items-center gap-3">
            <Icon
              name={service.icon}
              size={20}
              weight="duotone"
              className="shrink-0 text-[var(--accent-text)]"
            />
            <span className="font-display text-lg font-semibold tracking-tight text-[var(--text-primary)] transition-colors duration-200 group-hover:text-[var(--accent-text)] md:text-xl">
              {service.title}
            </span>
          </span>
          <span className="mt-1.5 block max-w-[60ch] text-sm leading-relaxed text-[var(--text-secondary)]">
            {service.summary}
          </span>
        </span>

        <ArrowUpRight
          className="size-5 text-[var(--text-tertiary)] transition-all duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent-text)]"
          aria-hidden="true"
        />
      </Link>
    </article>
  )
}

/* ────────────────────────────────────────────────────────────────────────────
   PROYECTO
   ──────────────────────────────────────────────────────────────────────────── */

export function ProjectCard({
  project,
  featured = false,
  priority = false,
  className,
  headingLevel = 'h3',
}: {
  project: Project
  featured?: boolean
  priority?: boolean
  className?: string
  headingLevel?: 'h2' | 'h3'
}) {
  // Con `depth: 1` las categorías llegan como documentos; con `depth: 0`
  // llegarían como números. El filtro descarta los números para que el render
  // no dependa de la profundidad de la consulta.
  const categories = (project.categories ?? []).filter(
    (category): category is Category => typeof category === 'object' && category !== null,
  )

  return (
    <Card interactive as="article" className={className}>
      <Link href={ROUTES.project(project.slug)} prefetch={false} className="flex h-full flex-col">
        <div
          className={cn(
            'relative w-full overflow-hidden rounded-[20px] bg-[var(--surface-inset)]',
            featured ? 'aspect-[16/10]' : 'aspect-[4/3]',
          )}
        >
          <MediaImage
            media={project.cover}
            fill
            priority={priority}
            sizes={
              featured
                ? '(max-width: 768px) 100vw, (max-width: 1280px) 66vw, 800px'
                : '(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 420px'
            }
            className="transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        </div>

        <CardBody className={cn('flex flex-1 flex-col gap-3', featured && 'gap-4')}>
          <div className="flex items-center gap-2 font-mono text-xs text-[var(--text-tertiary)]">
            <span>{project.client}</span>
            <span aria-hidden="true">·</span>
            <span>{project.year}</span>
          </div>

          <CardTitle className={cn(featured && 'text-display-sm')} as={headingLevel}>
            {project.title}
          </CardTitle>

          <CardText className={cn('flex-1', featured && 'text-base')}>{project.summary}</CardText>

          {/* Los resultados son el argumento de venta: van antes que las
              tecnologías, que le interesan a otro perfil de lector. */}
          {featured && project.results?.length ? (
            <dl className="mt-2 flex flex-wrap gap-x-8 gap-y-3">
              {project.results.slice(0, 3).map((result) => (
                <div key={result.id ?? result.label}>
                  <dt className="sr-only">{result.label}</dt>
                  <dd className="font-display text-2xl font-semibold text-[var(--text-primary)]">
                    {result.value}
                  </dd>
                  <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">{result.label}</p>
                </div>
              ))}
            </dl>
          ) : null}

          {categories.length > 0 ? (
            <ul className="mt-1 flex flex-wrap gap-1.5">
              {categories.slice(0, 3).map((category) => (
                <li key={category.id}>
                  <Badge variant="outline">{category.title}</Badge>
                </li>
              ))}
            </ul>
          ) : null}
        </CardBody>
      </Link>
    </Card>
  )
}

/* ────────────────────────────────────────────────────────────────────────────
   ARTÍCULO
   ──────────────────────────────────────────────────────────────────────────── */

export function PostCard({
  post,
  priority = false,
  className,
  headingLevel: Heading = 'h3',
}: {
  post: Post
  priority?: boolean
  className?: string
  headingLevel?: 'h2' | 'h3'
}) {
  const category = typeof post.category === 'object' && post.category ? post.category : null

  return (
    <article className={cn('group', className)}>
      <Link href={ROUTES.post(post.slug)} prefetch={false} className="flex h-full flex-col gap-4">
        <div className="rounded-card relative aspect-[16/9] w-full overflow-hidden bg-[var(--surface-inset)]">
          <MediaImage
            media={post.cover}
            fill
            priority={priority}
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 400px"
            className="transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        </div>

        <div className="flex flex-1 flex-col gap-2.5">
          <div className="flex items-center gap-2.5 font-mono text-xs text-[var(--text-tertiary)]">
            {category ? (
              <>
                <span className="text-[var(--accent-text)]">{category.title}</span>
                <span aria-hidden="true">·</span>
              </>
            ) : null}
            {post.publishedAt ? (
              <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
            ) : null}
          </div>

          <Heading className="font-display text-lg leading-snug font-semibold tracking-tight text-[var(--text-primary)] transition-colors duration-200 group-hover:text-[var(--accent-text)]">
            {post.title}
          </Heading>

          <p className="line-clamp-3 text-sm leading-relaxed text-[var(--text-secondary)]">
            {post.excerpt}
          </p>
        </div>
      </Link>
    </article>
  )
}

/* ────────────────────────────────────────────────────────────────────────────
   TESTIMONIO
   ──────────────────────────────────────────────────────────────────────────── */

export function TestimonialCard({
  testimonial,
  size = 'md',
  className,
}: {
  testimonial: Testimonial
  size?: 'md' | 'lg'
  className?: string
}) {
  const avatar = resolveMedia(testimonial.avatar)

  return (
    <figure
      className={cn(
        'edge-lit rounded-card flex h-full flex-col justify-between gap-6 bg-[var(--surface-raised)] p-6',
        size === 'lg' && 'gap-8 p-8 md:p-10',
        className,
      )}
    >
      {/* Comillas tipográficas reales, no ASCII. */}
      <blockquote
        className={cn(
          'font-display leading-snug text-[var(--text-primary)]',
          size === 'lg' ? 'text-display-sm' : 'text-lg',
        )}
      >
        <span aria-hidden="true">“</span>
        {testimonial.quote}
        <span aria-hidden="true">”</span>
      </blockquote>

      <figcaption className="flex items-center gap-3">
        {avatar ? (
          <MediaImage
            media={avatar}
            sizes="44px"
            width={44}
            height={44}
            className="size-11 shrink-0 rounded-full object-cover"
          />
        ) : (
          <InitialsAvatar
            name={testimonial.authorName}
            className="size-11 shrink-0 rounded-full text-sm"
          />
        )}
        <div className="min-w-0">
          <p className="text-sm font-medium text-[var(--text-primary)]">{testimonial.authorName}</p>
          <p className="truncate text-xs text-[var(--text-tertiary)]">
            {testimonial.authorRole}
            {testimonial.company ? ` · ${testimonial.company}` : ''}
          </p>
        </div>
      </figcaption>
    </figure>
  )
}

/* ────────────────────────────────────────────────────────────────────────────
   EQUIPO
   ──────────────────────────────────────────────────────────────────────────── */

export function TeamCard({
  member,
  headingLevel: Heading = 'h3',
}: {
  member: TeamMember
  headingLevel?: 'h2' | 'h3'
}) {
  const photo = resolveMedia(member.photo)

  return (
    <article className="group transition-transform duration-500 ease-out hover:-translate-y-2">
      {/*
        El canto de acento aparece al hover con `ring`, que no ocupa espacio y por
        tanto no desplaza a los vecinos de la rejilla. Un `border` sí lo haría.
      */}
      <div className="rounded-card relative aspect-[3/4] w-full overflow-hidden bg-[var(--surface-overlay)] ring-0 ring-[var(--accent)]/60 transition-all duration-500 ease-out group-hover:ring-2">
        {photo ? (
          <MediaImage
            media={photo}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 280px"
            /*
              Retratos EN COLOR.

              Estaban en blanco y negro para unificar fotos tomadas en contextos
              muy distintos —selfies de espejo, retratos al aire libre, fotos de
              viaje—. Cumplía, pero a costa de apagar la sección entera.

              Al quitarlo, el hover se queda solo con el acercamiento. Es
              suficiente: el canto de acento y el salto de la tarjeta ya marcan
              cuál está activa, y no hacía falta un cambio de color para eso.
            */
            className="scale-100 transition-transform duration-700 ease-out group-hover:scale-[1.06]"
          />
        ) : (
          <InitialsAvatar name={member.name} className="h-full w-full text-4xl" />
        )}

        {/* La bio aparece al hover en desktop. En móvil no hay hover, así que
            se muestra siempre debajo (ver más abajo). */}
        {member.bio ? (
          <div
            className="pointer-events-none absolute inset-0 hidden items-end bg-gradient-to-t from-[var(--surface-inset)] via-[var(--surface-inset)]/70 to-transparent p-5 opacity-0 transition-opacity duration-300 group-hover:opacity-100 md:flex"
            aria-hidden="true"
          >
            <p className="text-sm leading-relaxed text-[var(--text-primary)]">{member.bio}</p>
          </div>
        ) : null}
      </div>

      <div className="mt-4">
        <Heading className="font-display font-semibold tracking-tight text-[var(--text-primary)]">
          {member.name}
        </Heading>
        <p className="mt-0.5 text-sm text-[var(--text-secondary)]">{member.role}</p>
        {member.bio ? (
          <p className="mt-2 text-sm leading-relaxed text-[var(--text-tertiary)] md:hidden">
            {member.bio}
          </p>
        ) : null}
      </div>
    </article>
  )
}
