import { ArrowRight } from '@phosphor-icons/react/dist/ssr'
import Link from 'next/link'
import { Marquee } from '@/components/motion/marquee'
import { Reveal, Stagger, StaggerItem } from '@/components/motion/reveal'
import { HeaderScene } from '@/components/ui/header-scene'
import { MediaImage, resolveMedia } from '@/components/ui/media-image'
import { Section, SectionHeader } from '@/components/ui/section'
import {
  PostCard,
  ProjectCard,
  ServiceCard,
  ServiceRow,
  TeamCard,
  TestimonialCard,
} from '@/features/shared/cards'
import type { Page, Post, Project, Service, TeamMember, Testimonial } from '@/payload/payload-types'
import { ROUTES } from '@/lib/site'
import { cn } from '@/lib/utils'

type Blocks = NonNullable<Page['layout']>[number]
type ServicesData = Extract<Blocks, { blockType: 'servicesShowcase' }>
type ProjectsData = Extract<Blocks, { blockType: 'projectsShowcase' }>
type TestimonialsData = Extract<Blocks, { blockType: 'testimonialsBlock' }>
type TeamData = Extract<Blocks, { blockType: 'teamBlock' }>
type PostsData = Extract<Blocks, { blockType: 'postsShowcase' }>
type LogoWallData = Extract<Blocks, { blockType: 'logoWall' }>

/* ────────────────────────────────────────────────────────────────────────────
   SERVICIOS
   ──────────────────────────────────────────────────────────────────────────── */

export function ServicesShowcaseBlock({
  block,
  services,
}: {
  block: ServicesData
  services: Service[]
}) {
  if (services.length === 0) return null

  return (
    <Section id="servicios">
      <SectionHeader heading={block.heading} intro={block.intro} />

      {block.layout === 'list' ? (
        <div className="mt-10 divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)] md:mt-14">
          {services.map((service, index) => (
            <Reveal key={service.id} delay={Math.min(index * 0.05, 0.2)}>
              <ServiceRow service={service} index={index} />
            </Reveal>
          ))}
        </div>
      ) : block.layout === 'grid' ? (
        <Stagger className="mt-12 grid gap-6 sm:grid-cols-2 md:mt-16 lg:grid-cols-3">
          {services.map((service, index) => (
            <StaggerItem key={service.id} index={index} className="h-full">
              <ServiceCard service={service} className="h-full" />
            </StaggerItem>
          ))}
        </Stagger>
      ) : (
        <BentoServices services={services} />
      )}
    </Section>
  )
}

/**
 * Bento de servicios: una celda grande y el resto en tarjetas normales.
 *
 * La variación de tamaño es lo que evita que la sección se lea como "cinco
 * tarjetas iguales", el patrón más reconocible de página generada.
 *
 * ── La celda grande lleva la animación, no una foto ───────────────────────
 *
 * Antes llevaba la fotografía del servicio: una imagen de archivo genérica que
 * no decía nada del trabajo. Ahora pinta la escena animada de ese servicio
 * (`SERVICE_SCENE` en header-scene mapea cada slug a su variante), así que la
 * pieza con más peso visual de la sección es también la única que se mueve.
 * La fotografía sigue en el CMS y se puede recuperar quitando `scene`.
 *
 * ── Rejilla de 6, no de 3 ─────────────────────────────────────────────────
 *
 * Sobre 6 columnas el reparto sale exacto con cinco servicios y sin huecos, que
 * DESIGN.md prohíbe: la celda grande ocupa 4 columnas y 2 filas, las dos
 * siguientes se apilan a su derecha en 2 columnas, y las dos últimas cierran la
 * fila inferior con 3 cada una.
 *
 * Con tres columnas ese mismo reparto dejaba la fila inferior a medias: dos
 * tarjetas en tres columnas no divide. De ahí las 6.
 *
 * El reparto solo se aplica con exactamente 5 servicios, que es el caso real.
 * Con otro número cae a una rejilla uniforme de tres, que nunca deja huecos.
 */
function BentoServices({ services }: { services: Service[] }) {
  const [destacado, ...resto] = services

  // Con menos de tres servicios no hay jerarquía que construir: una fila de
  // iguales se lee mejor que un destacado y un solitario debajo.
  if (services.length < 3 || !destacado) {
    return (
      <Stagger className="mt-12 grid gap-6 sm:grid-cols-2 md:mt-16 lg:grid-cols-3">
        {services.map((service, index) => (
          <StaggerItem key={service.id} index={index} className="h-full">
            <ServiceCard service={service} className="h-full" />
          </StaggerItem>
        ))}
      </Stagger>
    )
  }

  return (
    <Stagger className="mt-12 flex flex-col gap-6 md:mt-16">
      {/* Fila ancha: la animación a un lado y el texto al otro. */}
      <StaggerItem index={0} className="relative">
        <div
          className="scene-halo pointer-events-none absolute -inset-6 -z-10 rounded-[3rem] bg-[var(--accent)] blur-[80px]"
          aria-hidden="true"
          style={
            {
              '--dur': '15s',
              '--pulse-min': 0.07,
              '--pulse-max': 0.2,
              '--pulse-scale': 1.05,
            } as React.CSSProperties
          }
        />
        <ServiceCard service={destacado} size="lg" scene wide />
      </StaggerItem>

      {/*
        Los demás, en una sola fila de iguales.

        `lg:grid-cols-N` con N = cantidad restante, así que la fila se llena
        exacta con cualquier número de servicios y nunca queda el hueco que
        prohíbe DESIGN.md §6. Con los cinco servicios reales son cuatro columnas.

        Flotan con periodos primos por índice (11s, 17s, 13s) y recorridos de 5 a
        8px: es el mismo recurso del collage de testimonios y de la franja de
        portafolio, y lo que evita que la fila se lea como cuatro cajas quietas.
        La destacada no flota —ya tiene la animación dentro— para que el
        movimiento no compita consigo mismo.
      */}
      <div
        className={cn(
          'grid gap-6 sm:grid-cols-2',
          resto.length === 3 && 'lg:grid-cols-3',
          resto.length === 4 && 'lg:grid-cols-4',
          resto.length >= 5 && 'lg:grid-cols-3',
        )}
      >
        {resto.map((service, index) => (
          <StaggerItem key={service.id} index={index + 1} className="h-full">
            <div
              className="scene-layer h-full"
              style={
                {
                  '--dur': ['11s', '17s', '13s'][index % 3],
                  '--lift': ['7px', '5px', '8px'][index % 3],
                } as React.CSSProperties
              }
            >
              <ServiceCard service={service} className="h-full" />
            </div>
          </StaggerItem>
        ))}
      </div>
    </Stagger>
  )
}

/* ────────────────────────────────────────────────────────────────────────────
   PROYECTOS
   ──────────────────────────────────────────────────────────────────────────── */

/**
 * Flotación lenta para una tarjeta de proyecto.
 *
 * Las portadas de portafolio NO se sustituyen por escenas dibujadas: son
 * capturas de clientes en producción y es la prueba más fuerte de la página
 * (DESIGN.md §8 lo prohíbe expresamente ahí). Lo que sí se puede es darle a la
 * sección el mismo movimiento que al resto: la rejilla ya desfasa las tarjetas
 * verticalmente, y la flotación es lo que convierte ese desfase en profundidad
 * en vez de en desalineación.
 *
 * Periodos primos entre sí por índice (13s, 17s, 11s) para que las tarjetas no
 * suban y bajen al unísono, que es lo que delata una animación. Recorridos
 * cortos: la sección tiene hasta seis piezas y con recorridos largos el conjunto
 * se leería inquieto.
 *
 * Hereda de `scene-layer` el apagado por debajo de 768px y con
 * `prefers-reduced-motion`.
 */
function Flota({ index, children }: { index: number; children: React.ReactNode }) {
  return (
    <div
      className="scene-layer h-full"
      style={
        {
          '--dur': ['13s', '17s', '11s'][index % 3],
          '--lift': ['7px', '5px', '9px'][index % 3],
        } as React.CSSProperties
      }
    >
      {children}
    </div>
  )
}

export function ProjectsShowcaseBlock({
  block,
  projects,
}: {
  block: ProjectsData
  projects: Project[]
}) {
  if (projects.length === 0) return null

  const [first, ...rest] = projects

  return (
    /*
      Franja oscura inclinada. Es la sección con más fotografía del sitio, y las
      imágenes ganan contraste sobre superficie oscura; además crea la
      alternancia claro/oscuro del ritmo de la referencia.

      El padding extra compensa los dos cortes diagonales: entre las esquenas se
      comen 11rem de alto.
    */
    <Section id="portafolio" className="surface-invert cut-band relative !py-32 md:!py-40">
      {/*
        Textura de fondo. La opacidad va en este envoltorio y no en la escena:
        su `<svg>` lleva `scene-mount`, que anima `opacity`, y una animación gana
        sobre la propiedad declarada (DESIGN.md §7b).

        `portfolio` es la única escena que quedaba libre en la portada y además es
        la temática. Va arriba a la izquierda: el titular ocupa `max-w-xl` y el
        enlace "Ver todo" se va a la derecha, así que ese es el hueco real.

        No necesita `overflow-hidden` propio: el `cut-band` de la sección recorta
        con clip-path y arrastra a los hijos absolutos.
      */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -top-[6%] -left-[7%] hidden h-[26rem] w-[36rem] opacity-[0.07] lg:block">
          <HeaderScene variant="portfolio" className="h-full w-full" />
        </div>
        <div
          className="scene-halo absolute top-[18%] right-[2%] hidden h-[20rem] w-[20rem] rounded-full bg-[var(--accent)] blur-[100px] lg:block"
          style={
            {
              '--dur': '19s',
              '--pulse-min': 0.08,
              '--pulse-max': 0.2,
              '--pulse-scale': 1.07,
            } as React.CSSProperties
          }
        />
      </div>

      <div className="relative z-10 flex flex-wrap items-end justify-between gap-6">
        <SectionHeader heading={block.heading} intro={block.intro} className="max-w-xl" />

        {block.showAllLink ? (
          <Reveal delay={0.1}>
            <Link
              href={ROUTES.portfolio}
              prefetch={false}
              className="group inline-flex items-center gap-2 text-sm font-medium text-[var(--accent-text)]"
            >
              Ver todo el portafolio
              <ArrowRight
                className="size-4 transition-transform duration-300 ease-out group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </Reveal>
        ) : null}
      </div>

      {block.layout === 'featured' && first ? (
        <Stagger className="relative z-10 mt-12 grid gap-6 md:mt-16 lg:grid-cols-3">
          <StaggerItem index={0} className="lg:col-span-2">
            <Flota index={0}>
              <ProjectCard project={first} featured className="h-full" />
            </Flota>
          </StaggerItem>
          <div className="grid gap-6 lg:col-span-1">
            {rest.slice(0, 2).map((project, index) => (
              <StaggerItem key={project.id} index={index + 1}>
                <Flota index={index + 1}>
                  <ProjectCard project={project} className="h-full" />
                </Flota>
              </StaggerItem>
            ))}
          </div>
          {rest.slice(2).map((project, index) => (
            <StaggerItem key={project.id} index={index + 3}>
              <Flota index={index + 3}>
                <ProjectCard project={project} className="h-full" />
              </Flota>
            </StaggerItem>
          ))}
        </Stagger>
      ) : block.layout === 'carousel' ? (
        <div className="mt-12 md:mt-16">
          {/*
            Scroll-snap nativo en lugar de una librería de carrusel: funciona sin
            JS, respeta el gesto del sistema y no añade nada al bundle. El
            desbordamiento negativo permite que las tarjetas sangren hasta el
            borde de la pantalla en móvil.
          */}
          <ul className="-mx-5 flex snap-x snap-mandatory [scrollbar-width:none] gap-6 overflow-x-auto px-5 pb-4 md:-mx-8 md:px-8 [&::-webkit-scrollbar]:hidden">
            {projects.map((project) => (
              <li key={project.id} className="w-[85vw] shrink-0 snap-start sm:w-[420px]">
                <ProjectCard project={project} className="h-full" />
              </li>
            ))}
          </ul>
        </div>
      ) : (
        /*
          Desfase vertical: las tarjetas no comparten línea base. El patrón se
          repite cada tres, así que con cualquier número de proyectos la
          composición sigue equilibrada. Solo desde `lg`: en móvil una columna
          desfasada es simplemente espacio perdido.
        */
        <Stagger className="relative z-10 mt-12 grid items-start gap-x-6 gap-y-10 sm:grid-cols-2 md:mt-16 lg:grid-cols-3">
          {projects.map((project, index) => (
            <StaggerItem
              key={project.id}
              index={index}
              className={cn(index % 3 === 1 && 'lg:mt-14', index % 3 === 2 && 'lg:mt-6')}
            >
              <Flota index={index}>
                {/*
                  Salto al pasar el cursor. Va en la tarjeta y no en `Flota`,
                  que ya usa `transform` para la flotación: dos animaciones de
                  transform en el mismo elemento se sobrescriben. En elementos
                  distintos se componen y la tarjeta salta SIN perder su flote.
                */}
                <ProjectCard
                  project={project}
                  className="transition-transform duration-300 ease-out hover:-translate-y-2"
                />
              </Flota>
            </StaggerItem>
          ))}
        </Stagger>
      )}
    </Section>
  )
}

/* ────────────────────────────────────────────────────────────────────────────
   TESTIMONIOS
   ──────────────────────────────────────────────────────────────────────────── */

export function TestimonialsBlock({
  block,
  testimonials,
}: {
  block: TestimonialsData
  testimonials: Testimonial[]
}) {
  if (testimonials.length === 0) return null

  const first = testimonials[0]

  /**
   * Collage solapado.
   *
   * Las citas no se alinean en una rejilla: flotan a distintas alturas y se
   * pisan ligeramente, cada una con su propio canto luminoso. Es el movimiento
   * de Floria llevado a registro futurista — las tarjetas leen como paneles
   * suspendidos en profundidad, no como celdas de una tabla.
   *
   * Los desfases son deliberados y NO aleatorios: se repiten cada tres, así que
   * con cualquier número de testimonios la composición sigue equilibrada. El
   * solape solo existe desde `lg`; por debajo se apila, porque solapar en 412px
   * de ancho hace ilegible el texto.
   */
  /**
   * El collage necesita TRES piezas para leerse como collage.
   *
   * Con dos, los desfases producían una composición coja: la segunda cita bajaba
   * 80px y se solapaba con la primera, dejando unos 500px de hueco muerto y un
   * solape que parecía un fallo de render en vez de una decisión.
   *
   * Con dos citas se compone a la par, sin desfase ni solape. El collage vuelve
   * en cuanto haya tres.
   */
  /**
   * Cascadeo, no fila con desfases.
   *
   * La versión anterior era una fila de tres columnas iguales con `mt` distintos:
   * se leía como una rejilla mal alineada. En la plantilla de referencia las
   * tarjetas caen en diagonal de arriba-izquierda a abajo-derecha, con anchos
   * DISTINTOS y solapes reales — por eso lee como pila de papeles sobre una mesa
   * y no como tabla.
   *
   * El ciclo es de CINCO, que es lo que la referencia muestra: con ciclo de tres
   * el patrón se repite en cada fila de la rejilla y vuelve a delatarse como
   * plantilla. Los anchos por encima del 100% son los que generan el solape; el
   * `-ml` desplaza el arranque para que el solape no sea siempre por el mismo
   * lado.
   *
   * Solo desde `lg`. Por debajo se apila a una columna: solapar en 412px de ancho
   * hace ilegible el texto, y esa es la mitad del tráfico.
   */
  const isCollage = testimonials.length >= 3

  /**
   * Composición para DOS citas, que es el contenido real hoy.
   *
   * El cascadeo de cinco necesita tres piezas como mínimo, así que con dos la
   * versión anterior caía a dos columnas iguales de 620px a la misma altura: una
   * tabla de dos celdas, sin nada del carácter de la referencia.
   *
   * Esto aplica el mismo criterio con dos piezas: anchos DISTINTOS (47% y 55%,
   * que suman más de 100 y por eso se solapan), la segunda más baja, y alturas
   * libres —`items-start`, no `stretch`— porque en la referencia las tarjetas no
   * miden lo mismo: cada una acaba donde acaba su texto. Eso es la mitad del
   * efecto de "papeles sobre una mesa".
   *
   * El desfase es de 48px y no de 80: con 80 la segunda bajaba tanto que dejaba
   * un hueco muerto a la izquierda en vez de leerse como solape.
   *
   * `-ml-14` y no `-ml-6`: el `gap-6` de la fila son 24px, así que un margen
   * negativo de 24 los cancela y las tarjetas quedan pegadas con solape CERO
   * —medido—. Con 56px de margen negativo el solape real es de 32px.
   */
  const PAREJA = ['lg:mt-0 lg:w-[47%]', 'lg:mt-12 lg:-ml-14 lg:w-[55%]']

  const CASCADA = [
    'lg:mt-0 lg:w-[96%]',
    'lg:mt-16 lg:-ml-4 lg:w-[110%]',
    'lg:mt-40 lg:-ml-7 lg:w-[100%]',
    'lg:mt-8 lg:-ml-5 lg:w-[112%]',
    'lg:mt-32 lg:-ml-8 lg:w-[98%]',
  ]

  return (
    <Section className="horizon overflow-x-clip">
      <SectionHeader
        heading={block.heading}
        align={block.layout === 'single' ? 'center' : 'start'}
      />

      {block.layout === 'single' && first ? (
        <Reveal className="mx-auto mt-14 max-w-3xl">
          <TestimonialCard testimonial={first} size="lg" />
        </Reveal>
      ) : block.layout === 'carousel' ? (
        <ul className="-mx-5 mt-14 flex snap-x snap-mandatory [scrollbar-width:none] gap-6 overflow-x-auto px-5 pb-4 md:-mx-8 md:px-8 [&::-webkit-scrollbar]:hidden">
          {testimonials.map((testimonial) => (
            <li key={testimonial.id} className="w-[85vw] shrink-0 snap-start sm:w-[400px]">
              <TestimonialCard testimonial={testimonial} className="h-full" />
            </li>
          ))}
        </ul>
      ) : (
        <Stagger
          as="ul"
          stagger={0.09}
          className={cn(
            'mt-14 flex flex-col gap-6 md:mt-20',
            isCollage
              ? 'lg:grid lg:grid-cols-3 lg:items-start lg:gap-x-8 lg:gap-y-0'
              : 'lg:flex-row lg:items-start',
          )}
        >
          {testimonials.map((testimonial, index) => (
            <StaggerItem
              as="li"
              key={testimonial.id}
              index={index}
              className={cn(
                'relative',
                isCollage ? CASCADA[index % CASCADA.length] : PAREJA[index % PAREJA.length],
              )}
              // El z-index creciente hace que cada panel se apoye SOBRE el
              // anterior; sin esto el solape se leería al revés.
              style={{ zIndex: index + 1 }}
            >
              {/*
                El collage decía "paneles suspendidos en profundidad" pero
                estaba quieto: el solape y los desfases se leían como una
                rejilla mal alineada. Con la flotación el solape se justifica.

                Los periodos son primos entre sí (11s, 13s, 17s) para que las
                tres piezas nunca coincidan en el mismo punto del ciclo: con
                periodo compartido subirían y bajarían al unísono y el efecto
                delataría la animación. Recorridos cortos y desiguales, 6 a 10px.

                Solo flota EN COLLAGE. Con dos citas la composición es a la par y
                sin desfase, deliberadamente; flotarlas con fases distintas las
                desalineaba unos píxeles y a esa escala eso no se lee como
                flotación sino como un error de maquetación.
              */}
              <div
                className={cn(isCollage && 'scene-layer')}
                style={
                  isCollage
                    ? ({
                        '--dur': ['11s', '17s', '13s'][index % 3],
                        '--lift': ['8px', '6px', '10px'][index % 3],
                      } as React.CSSProperties)
                    : undefined
                }
              >
                <TestimonialCard testimonial={testimonial} />
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      )}
    </Section>
  )
}

/* ────────────────────────────────────────────────────────────────────────────
   EQUIPO
   ──────────────────────────────────────────────────────────────────────────── */

export function TeamBlock({ block, members }: { block: TeamData; members: TeamMember[] }) {
  if (members.length === 0) return null

  return (
    <Section id="equipo">
      <SectionHeader heading={block.heading} intro={block.intro} />

      <Stagger
        as="ul"
        className="mt-12 grid grid-cols-2 gap-6 md:mt-16 md:grid-cols-3 lg:grid-cols-4"
      >
        {members.map((member, index) => (
          <StaggerItem as="li" key={member.id} index={index}>
            <TeamCard member={member} />
          </StaggerItem>
        ))}
      </Stagger>
    </Section>
  )
}

/* ────────────────────────────────────────────────────────────────────────────
   BLOG
   ──────────────────────────────────────────────────────────────────────────── */

export function PostsShowcaseBlock({ block, posts }: { block: PostsData; posts: Post[] }) {
  if (posts.length === 0) return null

  return (
    <Section id="blog">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHeader heading={block.heading} intro={block.intro} className="max-w-xl" />
        <Reveal delay={0.1}>
          <Link
            href={ROUTES.blog}
            prefetch={false}
            className="group inline-flex items-center gap-2 text-sm font-medium text-[var(--accent-text)]"
          >
            Ver todos los artículos
            <ArrowRight
              className="size-4 transition-transform duration-300 ease-out group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </Reveal>
      </div>

      <Stagger as="ul" className="mt-12 grid gap-8 sm:grid-cols-2 md:mt-14 lg:grid-cols-3">
        {posts.map((post, index) => (
          <StaggerItem as="li" key={post.id} index={index} className="h-full">
            <PostCard post={post} />
          </StaggerItem>
        ))}
      </Stagger>
    </Section>
  )
}

/* ────────────────────────────────────────────────────────────────────────────
   MURO DE LOGOS
   ──────────────────────────────────────────────────────────────────────────── */

/**
 * Muro de logos.
 *
 * Solo logos: sin etiqueta de categoría debajo de cada uno. El nombre de la
 * marca viaja en el `alt` de la imagen, que es donde lo necesita un lector de
 * pantalla.
 *
 * Los logos van en escala de grises y recuperan color al hover: iguala pesos
 * visuales muy distintos sin tener que retocar cada archivo.
 */
export function LogoWallBlock({ block }: { block: LogoWallData }) {
  const clients = block.logos ?? []
  if (clients.length === 0) return null

  /**
   * Banda de clientes.
   *
   * Es la sección que Voximplant coloca justo bajo el hero: fondo claro, una
   * línea de texto y la prueba social en fila.
   *
   * Cada cliente se compone con su logo si existe y con su nombre en tipografía
   * de marca si no. De los 14 clientes reales de Drakotic solo 3 tienen logo
   * digitalizado; esperar a reunir los 14 habría dejado la sección sin
   * construir, y con el nombre funciona hoy y mejora sola cuando lleguen los
   * archivos.
   *
   * Los logos van en escala de grises y recuperan color al pasar el cursor:
   * iguala pesos visuales muy distintos sin retocar cada archivo. Los nombres
   * llevan el mismo tratamiento con opacidad, para que la fila se lea homogénea
   * aunque mezcle imagen y texto.
   */
  const items = clients.map((client) => {
    const logo = resolveMedia(client.image)

    const content = logo ? (
      /*
        `blur={false}` y sin `height` forzado, por lo mismo que el logo del
        header: el placeholder de Payload no tiene canal alfa y encerraba cada
        logo en un rectángulo claro, y pasar solo el alto hacía que Next
        declarara una proporción falsa. El tamaño lo pone el CSS.
      */
      <MediaImage
        media={logo}
        alt={client.name}
        sizes="150px"
        blur={false}
        className="h-[30px] w-auto opacity-55 grayscale transition-all duration-300 group-hover/logo:opacity-100 group-hover/logo:grayscale-0"
      />
    ) : (
      <span className="font-display text-lg font-semibold tracking-tight whitespace-nowrap text-[var(--text-tertiary)] transition-colors duration-300 group-hover/logo:text-[var(--text-primary)]">
        {client.name}
      </span>
    )

    return (
      <div key={client.id ?? client.name} className="group/logo shrink-0">
        {client.url ? (
          <a href={client.url} target="_blank" rel="noopener noreferrer" aria-label={client.name}>
            {content}
          </a>
        ) : (
          content
        )}
      </div>
    )
  })

  return (
    <Section className="!py-16 md:!py-20" bleed>
      {block.heading ? (
        <div className="container-page">
          <Reveal>
            <p className="mb-10 text-center text-base text-[var(--text-secondary)] md:mb-12">
              {block.heading}
            </p>
          </Reveal>
        </div>
      ) : null}

      {block.display === 'grid' ? (
        <div className="container-page">
          <ul className="flex flex-wrap items-center justify-center gap-x-12 gap-y-8">
            {items.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </div>
      ) : (
        <Marquee speed={52}>{items}</Marquee>
      )}
    </Section>
  )
}
