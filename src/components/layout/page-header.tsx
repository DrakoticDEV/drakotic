import type { ReactNode } from 'react'
import { Breadcrumbs } from '@/components/layout/breadcrumbs'
import { CssReveal } from '@/components/motion/css-reveal'
import { HeaderScene, type HeaderSceneVariant } from '@/components/ui/header-scene'
import type { Breadcrumb } from '@/lib/seo'
import { cn } from '@/lib/utils'

/**
 * Cabecera de página interior.
 *
 * Existe para que el registro visual sea el MISMO en todo el sitio, no solo en
 * la home. Antes cada página interior repetía a mano su propio bloque de
 * cabecera —con la malla de puntos y una etiqueta pequeña encima del titular— y
 * el resultado era que la home se veía de una forma y las demás de otra.
 *
 * Trae los materiales del mundo visual:
 *
 * - `bg-grid`: la retícula técnica, igual que en el hero.
 * - Halo de marca a la derecha: el violeta como luz, no como relleno.
 * - `horizon` al pie: separador que brilla en el centro en vez de un borde de
 *   1px uniforme, que es una costura.
 *
 * Sin eyebrow. El titular carga su propio peso y las migas de pan ya dicen dónde
 * está el visitante — poner además una etiqueta con el nombre de la sección es
 * decir lo mismo tres veces.
 */
export function PageHeader({
  title,
  intro,
  breadcrumbs,
  children,
  scene,
  className,
}: {
  title: string
  intro?: string
  breadcrumbs: Breadcrumb[]
  /** Contenido extra bajo el subtítulo: botones, datos, filtros. */
  children?: ReactNode
  /**
   * Escena decorativa a la derecha.
   *
   * Sin ella la cabecera es violeta plano con un halo, y al lado de la portada
   * —que tiene una escena isométrica completa— se notaba que el mundo visual se
   * quedaba en la home.
   *
   * Se oculta por debajo de `lg`: a esa anchura el titular necesita todo el
   * ancho y la escena solo le robaría sitio.
   */
  scene?: HeaderSceneVariant
  className?: string
}) {
  return (
    <section className={cn('surface-invert cut-bottom relative overflow-x-clip pb-14', className)}>
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="bg-grid absolute inset-0" />
        <div className="absolute -top-40 right-[-8%] h-[26rem] w-[38rem] rounded-full bg-[var(--accent)] opacity-[0.07] blur-[120px]" />
        {scene ? (
          /*
            `right-0` y no un valor negativo: la escena tiene solo un 6% de
            lienzo libre a la derecha, así que sangrar cortaba la última pieza
            por la mitad y se leía como un recorte accidental, no como una
            decisión. Aquí termina dentro del viewport.
          */
          <HeaderScene
            variant={scene}
            className="absolute top-[calc(var(--header-h)+1.5rem)] right-0 hidden h-[20rem] w-[31rem] lg:block xl:w-[34rem]"
          />
        ) : null}
      </div>

      <div className="container-page relative pt-[calc(var(--header-h)+2rem)] pb-16 md:pb-20">
        <Breadcrumbs items={breadcrumbs} />

        {/*
          `max-w-3xl` SIEMPRE, con escena o sin ella.

          Reducirlo a `2xl` con escena parecía prudente pero era un error: el
          titular de servicios pasaba de tres líneas a CUATRO, y un titular de
          cuatro líneas es siempre un fallo de escala. No hacía falta: a 48rem el
          texto termina bastante antes de donde empieza la ilustración.
        */}
        <div className="flex max-w-3xl flex-col gap-5">
          <h1 className="text-display-lg text-[var(--text-primary)]">{title}</h1>
          {intro ? (
            <CssReveal delay={0.06}>
              <p className="text-lead max-w-[54ch] text-[var(--text-secondary)]">{intro}</p>
            </CssReveal>
          ) : null}
          {children ? <CssReveal delay={0.12}>{children}</CssReveal> : null}
        </div>
      </div>

      {/* La línea de horizonte cierra la cabecera y abre el contenido. */}
      <div className="horizon absolute inset-x-0 bottom-0 h-px" aria-hidden="true" />
    </section>
  )
}
