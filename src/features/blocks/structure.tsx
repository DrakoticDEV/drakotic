import { ArrowRight, Check } from '@phosphor-icons/react/dist/ssr'
import { Counter } from '@/components/motion/counter'
import { Reveal, Stagger, StaggerItem } from '@/components/motion/reveal'
import { Accordion, AccordionItem } from '@/components/ui/accordion'
import { Badge } from '@/components/ui/badge'
import { ButtonLink } from '@/components/ui/button'
import { Card, CardText, CardTitle } from '@/components/ui/card'
import { Icon } from '@/components/ui/icon'
import { FlowScene } from '@/components/ui/flow-scene'
import { HeaderScene } from '@/components/ui/header-scene'
import { MediaImage, resolveMedia } from '@/components/ui/media-image'
import { RichText } from '@/components/ui/rich-text'
import { Section, SectionHeader } from '@/components/ui/section'
import type { Faq, Page, Plan } from '@/payload/payload-types'
import { resolveLinkHref } from '@/lib/links'
import { cn, formatCOP } from '@/lib/utils'

type Blocks = NonNullable<Page['layout']>[number]
type FeatureGridData = Extract<Blocks, { blockType: 'featureGrid' }>
type SpotlightData = Extract<Blocks, { blockType: 'spotlight' }>
type FlowData = Extract<Blocks, { blockType: 'flow' }>
type StatsData = Extract<Blocks, { blockType: 'stats' }>
type ProcessData = Extract<Blocks, { blockType: 'process' }>
type FaqData = Extract<Blocks, { blockType: 'faq' }>
type PricingData = Extract<Blocks, { blockType: 'pricing' }>

/* ────────────────────────────────────────────────────────────────────────────
   REJILLA DE VENTAJAS
   ──────────────────────────────────────────────────────────────────────────── */

export function FeatureGridBlock({ block }: { block: FeatureGridData }) {
  const items = block.items ?? []

  return (
    <Section className="relative overflow-hidden">
      {/*
        Esta sección es tipografía sobre hairlines: la más quieta que quedaba en
        la portada. Recibe la escena de servicios —que ya no se usa en su propia
        sección, así que cada escena sigue apareciendo una sola vez— muy tenue y
        detrás de todo, más un halo que late.

        Va a la izquierda y baja: es donde las filas de la segunda columna dejan
        aire, porque el texto está limitado a 52ch y nunca llena su columna.
      */}
      <div className="pointer-events-none absolute inset-0 -z-0 overflow-hidden" aria-hidden="true">
        {/*
          La opacidad va en este envoltorio, NUNCA en `HeaderScene`.

          Su `<svg>` raíz lleva `scene-mount`, que anima `opacity` para la
          entrada. Una animación gana sobre la propiedad declarada, así que
          `opacity-[0.06]` puesta en el propio componente se ignora en silencio y
          la escena aparece a plena opacidad — que es exactamente el fallo que
          hacía que estas decoraciones se vieran como un elemento más en vez de
          como textura de fondo.
        */}
        <div className="absolute top-[40%] -left-[8%] hidden h-[24rem] w-[34rem] opacity-[0.06] lg:block">
          <HeaderScene variant="services" className="h-full w-full" />
        </div>
        <div
          className="scene-halo absolute top-[30%] right-[4%] hidden h-[18rem] w-[18rem] rounded-full bg-[var(--accent)] blur-[90px] lg:block"
          style={
            {
              '--dur': '13s',
              '--pulse-min': 0.06,
              '--pulse-max': 0.16,
              '--pulse-scale': 1.08,
            } as React.CSSProperties
          }
        />
      </div>

      <div className="relative z-10">
        <SectionHeader heading={block.heading} intro={block.intro} />

        {/*
          Antes esto eran 6 tarjetas idénticas de icono + título + texto, que es
          el contenedor perezoso: cuando toda la página son cajas iguales,
          ninguna comunica nada. Ahora son filas en dos columnas separadas por
          hairlines, con el icono en línea con el título. La misma información,
          sin la caja, y el ojo puede recorrerla en vertical.
        */}
        <Stagger
          as="ul"
          className="mt-14 grid gap-x-16 border-t border-[var(--border-subtle)] md:mt-20 md:grid-cols-2"
        >
          {items.map((item, index) => (
            <StaggerItem
              as="li"
              key={item.id ?? item.title}
              index={index}
              className="group border-b border-[var(--border-subtle)] py-7"
            >
              <div className="flex items-baseline gap-3">
                <Icon
                  name={item.icon}
                  size={19}
                  weight="duotone"
                  className="shrink-0 translate-y-[3px] text-[var(--accent-text)] transition-transform duration-500 ease-out group-hover:-translate-y-[1px]"
                />
                <h3 className="font-display text-base font-semibold tracking-tight text-[var(--text-primary)] md:text-lg">
                  {item.title}
                </h3>
              </div>
              <p className="mt-2 max-w-[52ch] pl-8 text-sm leading-relaxed text-[var(--text-secondary)]">
                {item.description}
              </p>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </Section>
  )
}

/* ────────────────────────────────────────────────────────────────────────────
   FOCO DE SERVICIO
   ──────────────────────────────────────────────────────────────────────────── */

/**
 * La sección de producto de la referencia, traducida.
 *
 * ── Qué se toma ───────────────────────────────────────────────────────────
 *
 * La composición a dos columnas —contenido a un lado, visual enmarcado al
 * otro— que se repite alternando claro/oscuro e invirtiendo el lado en cada
 * aparición. Es lo que produce el ritmo de la portada: la página avanza por
 * pares de superficies contrarias en vez de por una pila de secciones iguales.
 *
 * ── Qué NO se toma ────────────────────────────────────────────────────────
 *
 * La referencia pone una etiqueta pequeña en mayúsculas sobre cada titular. Es
 * un eyebrow, y es la única prohibición absoluta del piso de calidad: ningún
 * brief la recupera. El titular carga su propio peso y la posición de la
 * sección ya la categoriza.
 *
 * ── Los puntos no son tarjetas ────────────────────────────────────────────
 *
 * Tres filas separadas por hairlines, no tres cajas con icono. Cuando toda la
 * página son cajas iguales ninguna comunica nada, y aquí además competirían
 * visualmente con el visual de al lado, que es lo que debe llevarse la mirada.
 */
export function SpotlightBlock({ block }: { block: SpotlightData }) {
  const points = block.points ?? []
  const links = (block.links ?? []).filter((item) => item.link?.label)
  const media = resolveMedia(block.media)
  const isDark = block.tone === 'dark'
  /**
   * La escena gana a la imagen cuando el editor elige una: son dos formas de
   * llenar el mismo marco y no tiene sentido apilarlas. `'none'` es el valor por
   * defecto, así que los focos existentes siguen usando su imagen sin tocarlos.
   */
  const scene = block.scene && block.scene !== 'none' ? block.scene : null

  const content = (
    <div className={cn('flex flex-col', !media && 'mx-auto max-w-3xl items-center text-center')}>
      <Reveal>
        <h2 className="text-display-md text-[var(--text-primary)]">{block.heading}</h2>
      </Reveal>

      {block.intro ? (
        <Reveal delay={0.06}>
          <p className="text-lead mt-5 max-w-[52ch] text-[var(--text-secondary)]">{block.intro}</p>
        </Reveal>
      ) : null}

      {points.length > 0 ? (
        <Stagger as="ul" className="mt-10 w-full border-t border-[var(--border-subtle)] text-left">
          {points.map((point, index) => (
            <StaggerItem
              as="li"
              key={point.id ?? point.title}
              index={index}
              className="border-b border-[var(--border-subtle)] py-5"
            >
              <h3 className="font-display text-base font-semibold tracking-tight text-[var(--text-primary)]">
                {point.title}
              </h3>
              {point.description ? (
                <p className="mt-1.5 max-w-[54ch] text-sm leading-relaxed text-[var(--text-secondary)]">
                  {point.description}
                </p>
              ) : null}
            </StaggerItem>
          ))}
        </Stagger>
      ) : null}

      {links.length > 0 ? (
        <Reveal delay={0.12} className="mt-9 flex flex-wrap gap-3">
          {links.map((item, index) => {
            const href = resolveLinkHref(item.link)
            if (!href || !item.link?.label) return null
            const appearance = item.link.appearance ?? (index === 0 ? 'primary' : 'secondary')

            return (
              <ButtonLink
                key={item.id ?? index}
                href={href}
                newTab={item.link.newTab ?? false}
                variant={appearance}
                size="md"
              >
                {item.link.label}
                {appearance === 'primary' ? (
                  <ArrowRight className="size-4" aria-hidden="true" />
                ) : null}
              </ButtonLink>
            )
          })}
        </Reveal>
      ) : null}
    </div>
  )

  return (
    /*
      La franja oscura se recorta en diagonal al pie; la clara no. Si las dos
      llevaran corte, el ritmo desaparecería: lo que se percibe como ritmo es la
      alternancia entre borde recto y borde inclinado, no el corte en sí.

      El padding extra de la oscura compensa lo que se come la diagonal.
    */
    <Section
      className={cn(isDark && 'surface-invert cut-bottom !pb-32 md:!pb-40', 'overflow-x-clip')}
    >
      {media || scene ? (
        <div
          className={cn(
            'grid items-center gap-12 lg:grid-cols-2 lg:gap-20',
            // El visual va antes en el DOM solo en desktop: en móvil el
            // contenido debe leerse primero siempre, así que el orden se
            // invierte con `order`, no con el orden del marcado.
            block.reverse && 'lg:[&>*:first-child]:order-2',
          )}
        >
          {content}

          <Reveal delay={0.08} className="relative">
            {/*
              ── Movimiento en una sección de tono claro ────────────────────

              Las escenas isométricas están construidas con materiales claros
              sobre fondo oscuro: sueltas sobre una superficie clara desaparecen.
              La salida no es rehacer su paleta sino darles fondo propio, y eso
              es lo que hace `surface-invert` más abajo — el mismo recurso que la
              celda grande del bento de servicios.

              Además, lo que funciona en los dos tonos es la LUZ. Un halo del acento
              que late detrás del visual, y el propio visual flotando con un
              periodo largo. Reutiliza `scene-halo` y `scene-layer`, así que
              hereda el apagado por debajo de 768px y con `prefers-reduced-motion`.

              El halo va por DETRÁS con `-z-10` y desbordando el marco: si
              quedara dentro del `overflow-hidden` de la imagen no se vería.
            */}
            <div
              className="scene-halo pointer-events-none absolute -inset-8 -z-10 rounded-[3rem] bg-[var(--accent)] blur-[70px]"
              aria-hidden="true"
              style={
                {
                  '--dur': '9s',
                  '--pulse-min': 0.1,
                  '--pulse-max': 0.26,
                  '--pulse-scale': 1.06,
                } as React.CSSProperties
              }
            />

            {/*
              El marco: canto luminoso de 1px y radio de panel. Es lo que hace
              que la captura se lea como una pieza de material y no como un
              JPEG pegado sobre el fondo.
            */}
            <div
              className="scene-layer edge-lit rounded-panel relative overflow-hidden bg-[var(--surface-inset)]"
              style={{ '--dur': '13s', '--lift': '10px' } as React.CSSProperties}
            >
              <div className="relative aspect-[4/3]">
                {scene ? (
                  /*
                    `surface-invert` redefine los tokens de superficie SOLO dentro
                    de este marco, así que la escena conserva su fondo oscuro
                    aunque la sección sea clara y sin oscurecer nada alrededor.
                    Es la misma solución que la celda grande del bento.
                  */
                  <div className="surface-invert absolute inset-0 bg-[var(--surface-base)]">
                    <HeaderScene variant={scene} className="h-full w-full" />
                  </div>
                ) : media ? (
                  <MediaImage media={media} fill sizes="(max-width: 1024px) 100vw, 50vw" />
                ) : null}
              </div>
            </div>
          </Reveal>
        </div>
      ) : (
        content
      )}
    </Section>
  )
}

/* ────────────────────────────────────────────────────────────────────────────
   FLUJO ANIMADO
   ──────────────────────────────────────────────────────────────────────────── */

/**
 * La sección que llena la página después del hero.
 *
 * ── Qué se toma de la referencia ──────────────────────────────────────────
 *
 * Su estructura post-hero: columna de texto estrecha a la izquierda y una pieza
 * visual del tamaño de media pantalla a la derecha que SANGRA por el borde del
 * viewport. Ese sangrado es la mitad del efecto — una ilustración contenida
 * dentro de la retícula se lee como una imagen; saliéndose, se lee como un
 * escenario que continúa fuera de la pantalla.
 *
 * ── Qué NO se toma ────────────────────────────────────────────────────────
 *
 * Sus piezas son capturas de su producto: un editor de código con árbol de
 * archivos, un panel de centro de contacto. DESIGN.md prohíbe fabricar capturas
 * falsas con divs, y con razón: una captura inventada de un producto que no
 * existe es una promesa falsa.
 *
 * Lo que sí es honesto es dramatizar un mecanismo real, y Drakotic tiene uno.
 * La escena muestra el flujo de IA Teté funcionando.
 *
 * ── Franja violeta ────────────────────────────────────────────────────────
 *
 * Va en `surface-invert` con corte al pie porque la escena está construida con
 * materiales claros sobre fondo oscuro, igual que la del hero. Sobre superficie
 * base clara habría que rehacer toda su paleta.
 */
export function FlowBlock({ block }: { block: FlowData }) {
  const steps = block.steps ?? []
  const links = (block.links ?? []).filter((item) => item.link?.label)

  return (
    <section className="surface-invert cut-bottom relative overflow-hidden">
      <div className="container-page section-y relative !pb-32 md:!pb-40">
        <div className="grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-8">
          <div className="relative z-10">
            <Reveal>
              <h2 className="text-display-md text-[var(--text-primary)]">{block.heading}</h2>
            </Reveal>

            {block.intro ? (
              <Reveal delay={0.06}>
                <p className="text-lead mt-5 max-w-[48ch] text-[var(--text-secondary)]">
                  {block.intro}
                </p>
              </Reveal>
            ) : null}

            {steps.length > 0 ? (
              <Stagger as="ol" className="mt-10 border-t border-[var(--border-default)]">
                {steps.map((step, index) => (
                  <StaggerItem
                    as="li"
                    key={step.id ?? step.title}
                    index={index}
                    className="border-b border-[var(--border-default)] py-4"
                  >
                    <h3 className="font-display text-base font-semibold tracking-tight text-[var(--text-primary)]">
                      {step.title}
                    </h3>
                    {step.description ? (
                      <p className="mt-1 max-w-[46ch] text-sm leading-relaxed text-[var(--text-secondary)]">
                        {step.description}
                      </p>
                    ) : null}
                  </StaggerItem>
                ))}
              </Stagger>
            ) : null}

            {links.length > 0 ? (
              <Reveal delay={0.12} className="mt-9 flex flex-wrap gap-3">
                {links.map((item, index) => {
                  const href = resolveLinkHref(item.link)
                  if (!href || !item.link?.label) return null
                  const appearance = item.link.appearance ?? (index === 0 ? 'primary' : 'secondary')

                  return (
                    <ButtonLink
                      key={item.id ?? index}
                      href={href}
                      newTab={item.link.newTab ?? false}
                      variant={appearance}
                      size="md"
                    >
                      {item.link.label}
                      {appearance === 'primary' ? (
                        <ArrowRight className="size-4" aria-hidden="true" />
                      ) : null}
                    </ButtonLink>
                  )
                })}
              </Reveal>
            ) : null}
          </div>

          {/*
            Sangrado CORTO a propósito: `-mr-[5%]`.

            La primera versión sangraba un 14% en `lg` y un 20% en `xl` buscando
            el efecto de la referencia, y cortaba el calendario por la mitad. El
            calendario es el paso que CIERRA la historia —«queda la cita
            agendada»—; cortarlo deja la secuencia sin final.

            El lienzo solo tiene un 2,7% de margen a la derecha del calendario, así
            que ahí está el techo real del sangrado. Un 5% roza el borde sin
            comerse la pieza, y basta para que la escena se lea saliéndose de la
            retícula en vez de contenida.

            En móvil no sangra: a 412px la escena ya es estrecha de por sí.
          */}
          <FlowScene className="h-auto w-full lg:-mr-[5%] lg:w-[105%]" />
        </div>
      </div>
    </section>
  )
}

/* ────────────────────────────────────────────────────────────────────────────
   MÉTRICAS
   ──────────────────────────────────────────────────────────────────────────── */

export function StatsBlock({ block }: { block: StatsData }) {
  const items = block.items ?? []

  return (
    /*
      Padding vertical reducido a propósito.

      `section-y` aporta 8.5rem arriba y abajo, y el panel añade sus propios 3rem:
      184px antes de llegar a la primera cifra, para un bloque cuyo contenido mide
      apenas 130px. Es la única sección del sitio cuyo contenido va dentro de un
      panel con padding propio, así que es la única que debe descontarlo.
    */
    <Section className="!py-14 md:!py-16 xl:!py-20">
      <div className="rounded-panel border-gradient overflow-hidden">
        <div className="relative p-8 md:p-12">
          {/*
            El degradado del panel era fijo. Ahora late muy despacio (17s, el
            periodo más largo del sitio) entre 0.42 y 0.7: a esa velocidad no se
            percibe como una animación sino como una superficie viva, que es el
            efecto que se busca detrás de unas cifras.
          */}
          <div
            className="scene-halo pointer-events-none absolute inset-0 bg-gradient-to-br from-[var(--accent-soft)] to-transparent"
            aria-hidden="true"
            style={
              {
                '--dur': '17s',
                '--pulse-min': 0.42,
                '--pulse-max': 0.7,
                '--pulse-scale': 1,
              } as React.CSSProperties
            }
          />

          {/*
            Aquí NO va escena decorativa, y es deliberado.

            Probé la de métricas en la esquina derecha. La banda mide 265px de
            alto y las tres cifras se reparten TODO el ancho, así que no hay
            esquina libre: la escena caía justo sobre "7 / personas en el equipo"
            y le quitaba legibilidad al único contenido de la sección.

            El movimiento de esta banda son las cifras contando al entrar en
            viewport más el degradado de arriba respirando. Es suficiente para un
            bloque de 265px, y nada compite con los números.
          */}

          {block.heading ? (
            <Reveal>
              <h2 className="text-display-sm relative mb-10 max-w-xl text-[var(--text-primary)]">
                {block.heading}
              </h2>
            </Reveal>
          ) : null}

          <Stagger
            as="dl"
            stagger={0.08}
            className={cn(
              'relative grid gap-8 sm:gap-10',
              items.length === 2 && 'sm:grid-cols-2',
              items.length === 3 && 'sm:grid-cols-3',
              items.length >= 4 && 'grid-cols-2 lg:grid-cols-4',
            )}
          >
            {items.map((item, index) => (
              <StaggerItem key={item.id ?? item.label} index={index} className="relative">
                {/*
                  Separador vertical entre cifras. Las tres estaban sueltas en el
                  espacio y se leían como tres bloques sin relación; el hairline
                  las convierte en una serie. No va en la primera, que no separa
                  nada, ni por debajo de `sm`, donde las métricas se apilan.
                */}
                {index > 0 ? (
                  <span
                    className="absolute top-1 -left-4 hidden h-[calc(100%-0.5rem)] w-px bg-[var(--border-subtle)] sm:block lg:-left-5"
                    aria-hidden="true"
                  />
                ) : null}

                <dd className="text-display-lg font-display relative text-[var(--text-primary)] tabular-nums">
                  {/*
                    Resplandor tras la cifra, ceñido al número con `inline-block`
                    para que no se extienda por toda la columna. Periodos primos
                    por índice: las tres cifras respiran a ritmos que no coinciden,
                    y eso es lo que hace que se lea como vivo y no como un
                    parpadeo sincronizado.
                  */}
                  <span
                    className="scene-layer relative inline-block"
                    style={
                      {
                        '--dur': ['7s', '11s', '9s'][index % 3],
                        '--lift': ['9px', '6px', '12px'][index % 3],
                      } as React.CSSProperties
                    }
                  >
                    <span
                      className="scene-halo absolute -inset-x-5 -inset-y-3 -z-10 rounded-full bg-[var(--accent)] blur-[38px]"
                      aria-hidden="true"
                      style={
                        {
                          '--dur': ['13s', '19s', '17s'][index % 3],
                          '--pulse-min': 0.24,
                          '--pulse-max': 0.62,
                          '--pulse-scale': 1.1,
                        } as React.CSSProperties
                      }
                    />
                    <Counter value={item.value} suffix={item.suffix ?? ''} />
                    {/* El "+" marca que la cifra es aproximada. Inventar
                        precisión que la empresa no puede sostener resta
                        credibilidad. */}
                    {item.isEstimate ? (
                      <span className="text-[var(--accent-text)]" aria-hidden="true">
                        +
                      </span>
                    ) : null}
                  </span>
                </dd>

                {/* Regla de acento entre cifra y etiqueta: ancla el número al
                    texto que lo explica y repite el gesto de los hairlines. */}
                <span
                  className="mt-4 block h-px w-9 bg-[var(--accent-text)] opacity-70"
                  aria-hidden="true"
                />

                <dt className="mt-3 text-sm text-[var(--text-secondary)]">{item.label}</dt>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </div>
    </Section>
  )
}

/* ────────────────────────────────────────────────────────────────────────────
   PROCESO
   ──────────────────────────────────────────────────────────────────────────── */

export function ProcessBlock({ block }: { block: ProcessData }) {
  const steps = block.steps ?? []

  return (
    <Section className="bg-[var(--surface-raised)]">
      <SectionHeader heading={block.heading} intro={block.intro} />

      <ol className="relative mt-12 md:mt-16">
        {/* Línea vertical que conecta los pasos. Se detiene antes del último
            número para que no sobresalga por debajo. */}
        <div
          className="absolute top-3 bottom-12 left-[19px] w-px bg-[var(--border-default)] md:left-[23px]"
          aria-hidden="true"
        />

        {steps.map((step, index) => (
          <Reveal
            as="li"
            key={step.id ?? step.title}
            delay={Math.min(index * 0.06, 0.24)}
            className="relative flex gap-6 pb-10 last:pb-0 md:gap-8"
          >
            <span className="relative z-10 grid size-10 shrink-0 place-items-center rounded-full border border-[var(--border-default)] bg-[var(--surface-base)] font-mono text-sm text-[var(--accent-text)] md:size-12">
              {String(index + 1).padStart(2, '0')}
            </span>

            <div className="flex-1 pt-1.5 md:pt-2.5">
              <div className="flex flex-wrap items-center gap-3">
                <h3 className="font-display text-lg font-semibold tracking-tight text-[var(--text-primary)]">
                  {step.title}
                </h3>
                {step.duration ? <Badge variant="outline">{step.duration}</Badge> : null}
              </div>
              <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-[var(--text-secondary)]">
                {step.description}
              </p>
            </div>
          </Reveal>
        ))}
      </ol>
    </Section>
  )
}

/* ────────────────────────────────────────────────────────────────────────────
   PREGUNTAS FRECUENTES
   ──────────────────────────────────────────────────────────────────────────── */

export function FaqBlock({ block, faqs }: { block: FaqData; faqs: Faq[] }) {
  if (faqs.length === 0) return null

  return (
    <Section id="preguntas">
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div>
          <Reveal>
            <h2 className="text-display-md text-[var(--text-primary)]">{block.heading}</h2>
            {block.intro ? (
              <p className="text-lead mt-4 max-w-[42ch] text-[var(--text-secondary)]">
                {block.intro}
              </p>
            ) : null}
          </Reveal>
        </div>

        <Reveal delay={0.08}>
          <Accordion>
            {faqs.map((faq) => (
              <AccordionItem
                key={faq.id}
                value={String(faq.id)}
                question={faq.question}
                group={`faq-bloque`}
              >
                <RichText data={faq.answer} size="sm" />
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      </div>
    </Section>
  )
}

/* ────────────────────────────────────────────────────────────────────────────
   PLANES Y PRECIOS
   ──────────────────────────────────────────────────────────────────────────── */

const PERIOD_LABEL: Record<string, string> = {
  month: '/mes',
  year: '/año',
  once: 'pago único',
}

export function PricingBlock({ block, plans }: { block: PricingData; plans: Plan[] }) {
  if (plans.length === 0) return null

  return (
    <Section id="planes" className="bg-[var(--surface-raised)]">
      <SectionHeader heading={block.heading} intro={block.intro} />

      <Stagger
        className={cn(
          'mt-12 grid gap-6 md:mt-16',
          plans.length === 2 && 'md:grid-cols-2',
          plans.length >= 3 && 'md:grid-cols-2 lg:grid-cols-3',
        )}
      >
        {plans.map((plan, index) => (
          <StaggerItem key={plan.id} index={index} className="h-full">
            <PlanCard plan={plan} />
          </StaggerItem>
        ))}
      </Stagger>

      {block.footnote ? (
        <Reveal className="mt-8">
          <RichText data={block.footnote} size="sm" className="text-[var(--text-tertiary)]" />
        </Reveal>
      ) : null}
    </Section>
  )
}

export function PlanCard({ plan }: { plan: Plan }) {
  const href = resolveLinkHref(plan.link) ?? '/contacto'

  return (
    <Card
      className={cn(
        'flex h-full flex-col p-7',
        // El plan recomendado se marca con borde de acento, no con escala:
        // agrandar una tarjeta rompe la alineación de la rejilla.
        plan.highlighted && 'border-[var(--accent)] shadow-[var(--shadow-brand)]',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <CardTitle as="h3">{plan.name}</CardTitle>
        {plan.badge ? (
          <Badge variant={plan.highlighted ? 'brand' : 'neutral'}>{plan.badge}</Badge>
        ) : null}
      </div>

      <CardText className="mt-2">{plan.tagline}</CardText>

      <div className="mt-6 flex items-baseline gap-1.5">
        {plan.priceMode === 'quote' ? (
          <span className="font-display text-display-sm text-[var(--text-primary)]">A cotizar</span>
        ) : (
          <>
            {plan.priceMode === 'from' ? (
              <span className="text-sm text-[var(--text-tertiary)]">desde</span>
            ) : null}
            <span className="font-display text-display-sm text-[var(--text-primary)] tabular-nums">
              {formatCOP(plan.price ?? 0)}
            </span>
            <span className="text-sm text-[var(--text-tertiary)]">
              {PERIOD_LABEL[plan.period ?? 'month']}
            </span>
          </>
        )}
      </div>

      <ul className="mt-7 flex flex-1 flex-col gap-3">
        {(plan.features ?? []).map((feature) => (
          <li key={feature.id ?? feature.label} className="flex items-start gap-2.5">
            <Check
              className={cn(
                'mt-0.5 size-4 shrink-0',
                feature.highlight ? 'text-[var(--accent-text)]' : 'text-[var(--text-tertiary)]',
              )}
              aria-hidden="true"
            />
            <span
              className={cn(
                'text-sm leading-relaxed',
                feature.highlight
                  ? 'font-medium text-[var(--text-primary)]'
                  : 'text-[var(--text-secondary)]',
              )}
            >
              {feature.label}
            </span>
          </li>
        ))}
      </ul>

      <ButtonLink
        href={href}
        newTab={plan.link?.newTab ?? false}
        variant={plan.highlighted ? 'primary' : 'secondary'}
        size="md"
        className="mt-8 w-full"
      >
        {plan.link?.label || 'Solicitar este plan'}
        <ArrowRight className="size-4" aria-hidden="true" />
      </ButtonLink>
    </Card>
  )
}
