import { ArrowRight } from '@phosphor-icons/react/dist/ssr'
import Image from 'next/image'
import { CssReveal } from '@/components/motion/css-reveal'
import { Magnetic } from '@/components/motion/magnetic'
import { ButtonLink } from '@/components/ui/button'
import { HeroScene } from '@/components/ui/hero-scene'
import { MediaImage, resolveMedia } from '@/components/ui/media-image'
import { NodeField } from '@/components/ui/node-field'
import type { Page } from '@/payload/payload-types'
import { resolveLinkHref } from '@/lib/links'
import { cn } from '@/lib/utils'

type HeroData = Extract<NonNullable<Page['layout']>[number], { blockType: 'hero' }>

/**
 * HERO
 *
 * ── Dirección ─────────────────────────────────────────────────────────────
 *
 * La fotografía es el material del diseño, no su decoración: la imagen del
 * proyecto **sangra por el borde derecho del viewport** y rompe la retícula
 * técnica del fondo. Eso es lo que separa un sitio construido de una plantilla
 * con un rectángulo a la derecha.
 *
 * El titular tiene dos voces de la MISMA familia: el cuerpo en Sora semibold y
 * la palabra destacada en itálica ligera sobre un gris alto. Sustituye al
 * degradado de texto, que está prohibido — el énfasis se hace con peso y estilo,
 * nunca con color.
 *
 * No hay eyebrow. La etiqueta pequeña en mayúsculas encima del titular está
 * prohibida y ningún brief la recupera.
 *
 * ── El momento autorizado ─────────────────────────────────────────────────
 *
 * Toda la página comparte un reveal discreto salvo AQUÍ: la imagen del hero se
 * abre con un `clip-path` que barre desde el borde derecho, con un desenfoque
 * que se disipa. Es el único gesto de motion con protagonismo del sitio; el piso
 * de calidad pide un momento autorizado, no la misma entrada repetida en cada
 * sección.
 *
 * Es CSS puro y arranca en el primer pintado: el hero no espera a que hidrate
 * JavaScript. Cuando lo hacía, el LCP en móvil se iba a 4.9 s.
 *
 * ── Restricciones ─────────────────────────────────────────────────────────
 *
 * - Máximo 3 elementos de texto: titular, subtítulo, CTAs.
 * - `dvh` y nunca `vh`: en iOS Safari la barra de direcciones hace que `100vh`
 *   sea más alto que el viewport real y el CTA queda fuera.
 * - El titular no se anima: es el elemento LCP y el mensaje principal.
 */
export function HeroBlock({ block }: { block: HeroData; isFirst?: boolean }) {
  const media = resolveMedia(block.media)
  const links = (block.links ?? []).filter((item) => item.link?.label)
  const heading = renderHeading(block.heading, block.highlight)

  /*
    El escenario cae a la escena dibujada salvo que el editor pida explícitamente
    la imagen. El `!==` y no `=== 'scene'` es intencional: los documentos creados
    antes de que este campo existiera lo tienen a null, y para ellos la escena es
    la respuesta correcta — la fotografía que traían venía de la composición
    antigua a dos columnas y en un escenario centrado no funciona.
  */
  const useMedia = block.stage === 'media'

  if (block.variant === 'compact') {
    return (
      <section className="relative overflow-x-clip border-b border-[var(--border-subtle)]">
        <HeroField scene />
        <div className="container-page relative pt-[calc(var(--header-h)+2.5rem)] pb-16 md:pb-24">
          <div className="flex max-w-3xl flex-col gap-6">
            <h1 className="text-[clamp(2.25rem,1.1rem+2.6vw,3.25rem)] font-display font-semibold leading-[1.06] tracking-[-0.03em] text-[var(--text-primary)]">
              {heading}
            </h1>
            {block.subheading ? (
              <CssReveal delay={0.06}>
                <p className="text-lead max-w-[52ch] text-[var(--text-secondary)]">
                  {block.subheading}
                </p>
              </CssReveal>
            ) : null}
            {links.length > 0 ? (
              <CssReveal delay={0.12} className="mt-1 flex flex-wrap gap-3">
                <HeroLinks links={links} />
              </CssReveal>
            ) : null}
          </div>
        </div>
      </section>
    )
  }

  if (block.variant === 'centered') {
    return (
      <section className="relative overflow-x-clip">
        <HeroField glow />
        <div className="container-page relative flex min-h-[min(86dvh,880px)] flex-col items-center justify-center gap-7 pt-[calc(var(--header-h)+4rem)] pb-20 text-center">
          <h1 className="text-display-xl max-w-4xl text-[var(--text-primary)]">{heading}</h1>
          {block.subheading ? (
            <CssReveal delay={0.08}>
              <p className="text-lead max-w-[54ch] text-[var(--text-secondary)]">
                {block.subheading}
              </p>
            </CssReveal>
          ) : null}
          {links.length > 0 ? (
            <CssReveal delay={0.16} className="mt-2 flex flex-wrap justify-center gap-3">
              <HeroLinks links={links} />
            </CssReveal>
          ) : null}
        </div>
      </section>
    )
  }

  /* ── Hero principal: escenario centrado ────────────────────────────────
     La composición de la referencia, y es una decisión de estructura, no de
     gusto: mensaje centrado, acciones centradas, y la escena a TODO EL ANCHO
     debajo, sin caja ni marco.

     Sustituye a la versión anterior de dos columnas (texto a la izquierda,
     imagen sangrando por la derecha). Aquella tenía un problema medible: el
     titular vivía en una columna del 48%, así que a partir de cinco palabras
     rompía en cuatro líneas y empujaba el CTA fuera del primer viewport. Aquí
     el titular dispone del ancho completo y respira a 5rem sin pelearse con
     nada.

     El pie lleva `cut-hero`: el corte de dos pendientes con quiebre a la
     izquierda. El `pb` extra existe porque la diagonal se come alto real y el
     contenido no puede caer dentro de ella. */
  return (
    <section className="surface-invert cut-hero relative overflow-hidden">
      <HeroField glow grid={false} dragon />

      <div className="container-page relative z-10 flex flex-col items-center pt-[calc(var(--header-h)+3.5rem)] text-center md:pt-[calc(var(--header-h)+5rem)]">
        {/*
          El titular NO se anima. Es el elemento LCP y el mensaje principal:
          esconderlo para que "entre" retrasa justo lo que el visitante vino a
          leer. Con Motion, el hero quedaba invisible hasta hidratar y el LCP en
          móvil se iba a 4.9 s.
        */}
        <h1 className="text-display-xl max-w-[18ch] text-[var(--text-primary)]">{heading}</h1>

        {block.subheading ? (
          <CssReveal delay={0.08}>
            <p className="text-lead mt-6 max-w-[58ch] text-[var(--text-secondary)]">
              {block.subheading}
            </p>
          </CssReveal>
        ) : null}

        {links.length > 0 ? (
          <CssReveal delay={0.16} className="mt-9 flex flex-wrap justify-center gap-3">
            <HeroLinks links={links} />
          </CssReveal>
        ) : null}
      </div>

      {/*
        El escenario.

        Si el CMS trae la ilustración encargada, manda ella. Si no, se dibuja la
        escena en SVG. Ese es exactamente el contrato del brief
        (`refs/brief-ilustracion-hero.md`): cuando el activo real exista, ocupa
        este hueco sin tocar código.

        Ambas ramas reservan la misma proporción, así que cambiar de una a otra
        no mueve un solo píxel del contenido de abajo.
      */}
      <div className="relative z-[2] mt-10 md:mt-14">
        {useMedia && media ? (
          <div className="hero-reveal relative mx-auto aspect-[16/11] w-full max-w-[1210px] overflow-hidden md:aspect-[2560/1200]">
            <MediaImage
              media={media}
              fill
              // El hero es lo primero que se ve: `priority` lo precarga en el
              // <head> en lugar de esperar al descubrimiento del layout.
              priority
              sizes="(max-width: 1210px) 100vw, 1210px"
              className="object-contain"
            />
          </div>
        ) : (
          /*
            En móvil la escena se sale del contenedor a propósito y se recorta:
            a 412px de ancho, encajarla entera la dejaría en una franja de 120px
            de alto donde no se distingue nada. Recortada y a mayor escala se
            lee al menos el nodo central.
          */
          <HeroScene className="mx-auto block h-auto w-[160%] max-w-none -translate-x-[19%] md:w-full md:max-w-[1210px] md:translate-x-0" />
        )}
      </div>

      {/* Colchón bajo la escena: es el alto que se come la diagonal del pie. */}
      <div className="h-20 md:h-32 lg:h-40" aria-hidden="true" />
    </section>
  )
}

/**
 * Compone el titular a dos voces.
 *
 * La palabra destacada se envuelve en `voice-alt` (itálica ligera, gris alto).
 * Dos voces de la misma familia; inyectar otra tipografía sería amateur.
 */
function renderHeading(heading: string, highlight?: string | null) {
  if (!highlight) return heading

  const index = heading.toLowerCase().indexOf(highlight.toLowerCase())
  if (index === -1) return heading

  return (
    <>
      {heading.slice(0, index)}
      <span className="voice-alt">{heading.slice(index, index + highlight.length)}</span>
      {heading.slice(index + highlight.length)}
    </>
  )
}

function HeroLinks({ links }: { links: NonNullable<HeroData['links']> }) {
  return (
    <>
      {links.map((item, index) => {
        const href = resolveLinkHref(item.link)
        if (!href || !item.link?.label) return null

        const appearance = item.link.appearance ?? (index === 0 ? 'primary' : 'secondary')
        const isPrimary = appearance === 'primary'

        const button = (
          <ButtonLink href={href} newTab={item.link.newTab ?? false} variant={appearance} size="lg">
            {item.link.label}
            {isPrimary ? <ArrowRight className="size-4" aria-hidden="true" /> : null}
          </ButtonLink>
        )

        return isPrimary ? (
          <Magnetic key={item.id ?? index} strength={0.18}>
            {button}
          </Magnetic>
        ) : (
          <span key={item.id ?? index}>{button}</span>
        )
      })}
    </>
  )
}

/**
 * Campo de fondo del hero: retícula técnica + luz de marca.
 *
 * La retícula de líneas finas lee como plano constructivo y le da algo a la
 * imagen que romper al sangrar. El violeta entra como LUZ difusa, no como
 * relleno plano: dos halos, opacidad baja y blur amplio. Un mesh gradient
 * multicolor sería el "glow morado de IA" que el design system prohíbe.
 */
function HeroField({
  glow = false,
  scene = false,
  grid = true,
  dragon = false,
  className,
}: {
  glow?: boolean
  /**
   * El isotipo del logotipo como pieza de fondo.
   *
   * Estuvo posado sobre el monitor de la escena y no funcionaba: por encima del
   * panel solo había 130 unidades de lienzo, así que a un tamaño legible el
   * cuerpo del dragón quedaba cortado por el borde. Y aun completo, el isotipo es
   * abstracto: a 80px se lee como facetas, porque está diseñado para leerse
   * junto a la palabra «DrakoTic», no suelto.
   *
   * Grande sí funciona. A esta escala las facetas se reconocen y hace de textura
   * de marca detrás de la escena, que es el papel que le corresponde.
   */
  dragon?: boolean
  /** Retícula de nodos de fondo. Solo en los heroes de página interior, que no
      tienen escenario propio y quedarían con un fondo plano. */
  scene?: boolean
  /**
   * Retícula técnica de líneas.
   *
   * Se apaga en el hero principal por dos motivos que apuntan al mismo sitio: la
   * escena isométrica ya aporta el plano en perspectiva, así que la retícula
   * compite con ella en vez de sostenerla; y el fondo del hero de la referencia
   * es liso. Se conserva en las cabeceras interiores, que no tienen escena y sin
   * ella quedan como un rectángulo de color.
   */
  grid?: boolean
  className?: string
}) {
  return (
    <div
      className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}
      aria-hidden="true"
    >
      {grid ? <div className="bg-grid absolute inset-0" /> : null}
      {glow ? (
        <>
          <div className="absolute -top-48 left-[8%] h-[34rem] w-[46rem] rounded-full bg-[var(--accent)] opacity-[0.09] blur-[130px]" />
          <div className="absolute top-[10%] right-[-6%] h-[26rem] w-[30rem] rounded-full bg-[var(--color-brand-300)] opacity-[0.05] blur-[110px]" />
        </>
      ) : null}
      {scene ? (
        <NodeField className="absolute -right-[8%] -bottom-24 hidden h-[26rem] w-[40rem] opacity-60 lg:block" />
      ) : null}

      {/*
        El dragón, sangrando por el borde derecho.

        `next/image` y no `<img>`: convierte el PNG a AVIF/WebP y sirve la
        variante que toca según el ancho, que en una pieza que ocupa el 74% del
        alto del hero sí se nota. Es además la convención del proyecto.

        `alt=""` además del `aria-hidden` del padre: redundante a propósito, para
        que no dependa de que nadie quite ese atributo del contenedor.

        ── Móvil ─────────────────────────────────────────────────────────────

        Se muestra también en móvil, pero más pequeño, arriba a la derecha y a
        menos opacidad. Ahí el titular ocupa casi toda la pantalla, así que el
        dragón tiene que quedarse en el papel de marca de agua: a 0.09 el texto
        blanco encima sigue leyéndose con holgura.

        No puede provocar scroll horizontal aunque sangre: el contenedor de
        `HeroField` lleva `overflow-hidden`, así que lo que sale por el borde se
        recorta en vez de ensanchar la página.
      */}
      {dragon ? (
        <Image
          src="/dragon-hero.png"
          alt=""
          aria-hidden="true"
          // Dimensiones reales del archivo: reservan la proporción para que la
          // altura en porcentaje no deforme la pieza.
          width={759}
          height={1121}
          sizes="(max-width: 48rem) 45vw, 32vw"
          className={cn(
            'pointer-events-none absolute select-none',
            '-right-[14%] top-[6%] h-[34%] w-auto opacity-[0.09]',
            'md:-right-[6%] md:top-[8%] md:h-[62%] md:opacity-[0.13]',
            'lg:-right-[2%] lg:h-[74%]',
          )}
        />
      ) : null}
    </div>
  )
}
