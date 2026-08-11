import { ArrowRight } from '@phosphor-icons/react/dist/ssr'
import { Magnetic } from '@/components/motion/magnetic'
import { Reveal } from '@/components/motion/reveal'
import { ButtonLink } from '@/components/ui/button'
import { MediaImage, resolveMedia } from '@/components/ui/media-image'
import { RichText } from '@/components/ui/rich-text'
import { Section } from '@/components/ui/section'
import { VideoPlayer } from '@/features/shared/video-player'
import type { Page } from '@/payload/payload-types'
import { resolveLinkHref } from '@/lib/links'
import { cn } from '@/lib/utils'

type Blocks = NonNullable<Page['layout']>[number]
type RichTextData = Extract<Blocks, { blockType: 'richText' }>
type ColumnsData = Extract<Blocks, { blockType: 'contentColumns' }>
type MediaData = Extract<Blocks, { blockType: 'mediaBlock' }>
type CtaData = Extract<Blocks, { blockType: 'cta' }>

export function RichTextBlock({ block }: { block: RichTextData }) {
  return (
    <Section>
      <Reveal className={cn(block.width === 'prose' ? 'max-w-[68ch]' : 'max-w-none')}>
        <RichText data={block.content} size="lg" />
      </Reveal>
    </Section>
  )
}

export function ContentColumnsBlock({ block }: { block: ColumnsData }) {
  const columns = block.columns ?? []

  return (
    <Section>
      {block.heading ? (
        <Reveal>
          <h2 className="text-display-md mb-10 max-w-2xl text-[var(--text-primary)]">
            {block.heading}
          </h2>
        </Reveal>
      ) : null}

      <div
        className={cn(
          'grid gap-10 md:gap-12',
          columns.length === 2 && 'md:grid-cols-2',
          columns.length === 3 && 'md:grid-cols-3',
        )}
      >
        {columns.map((column, index) => (
          <Reveal key={column.id ?? index} delay={Math.min(index * 0.08, 0.24)}>
            {column.title ? (
              <h3 className="font-display mb-3 text-lg font-semibold tracking-tight text-[var(--text-primary)]">
                {column.title}
              </h3>
            ) : null}
            <RichText data={column.content} />
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

const RATIO_CLASS: Record<string, string> = {
  '16/9': 'aspect-video',
  '4/3': 'aspect-[4/3]',
  '1/1': 'aspect-square',
  '3/4': 'aspect-[3/4]',
  '21/9': 'aspect-[21/9]',
}

export function MediaBlock({ block }: { block: MediaData }) {
  const image = resolveMedia(block.image)
  const video = typeof block.video === 'object' && block.video ? block.video : null

  if (block.kind === 'image' && !image) return null
  if (block.kind === 'video' && !video) return null

  const ratio = RATIO_CLASS[block.ratio ?? '16/9'] ?? 'aspect-video'

  const content =
    block.kind === 'video' && video ? (
      <VideoPlayer video={video} className={cn('rounded-card overflow-hidden', ratio)} />
    ) : image ? (
      <div className={cn('rounded-card relative overflow-hidden bg-[var(--surface-inset)]', ratio)}>
        <MediaImage
          media={image}
          fill
          sizes={
            block.size === 'full'
              ? '100vw'
              : block.size === 'narrow'
                ? '(max-width: 768px) 100vw, 720px'
                : '(max-width: 1400px) 100vw, 1320px'
          }
        />
      </div>
    ) : null

  // `size: full` sale del contenedor: sangra a ancho completo de pantalla sin
  // provocar scroll horizontal (por eso el overflow-hidden del wrapper).
  if (block.size === 'full') {
    return (
      <section className="section-y overflow-hidden">
        <Reveal>{content}</Reveal>
        {block.caption ? (
          <p className="container-page mt-4 text-center text-sm text-[var(--text-tertiary)]">
            {block.caption}
          </p>
        ) : null}
      </section>
    )
  }

  return (
    <Section>
      <Reveal className={cn(block.size === 'narrow' && 'mx-auto max-w-[68ch]')}>
        {content}
        {block.caption ? (
          <p className="mt-4 text-sm text-[var(--text-tertiary)]">{block.caption}</p>
        ) : null}
      </Reveal>
    </Section>
  )
}

export function CtaBlock({ block }: { block: CtaData }) {
  const links = (block.links ?? []).filter((item) => item.link?.label)
  const ctaMedia = resolveMedia(block.media)

  const buttons = (
    <div className="flex flex-wrap gap-3">
      {links.map((item, index) => {
        const href = resolveLinkHref(item.link)
        if (!href || !item.link?.label) return null

        const appearance = item.link.appearance ?? (index === 0 ? 'primary' : 'secondary')
        const button = (
          <ButtonLink
            href={href}
            newTab={item.link.newTab ?? false}
            variant={appearance}
            size="lg"
          >
            {item.link.label}
            {appearance === 'primary' ? <ArrowRight className="size-4" aria-hidden="true" /> : null}
          </ButtonLink>
        )

        return appearance === 'primary' ? (
          <Magnetic key={item.id ?? index} strength={0.16}>
            {button}
          </Magnetic>
        ) : (
          <span key={item.id ?? index}>{button}</span>
        )
      })}
    </div>
  )

  if (block.variant === 'inline') {
    return (
      <Section>
        <Reveal className="flex flex-wrap items-center justify-between gap-6 border-y border-[var(--border-subtle)] py-10">
          <div>
            <h2 className="font-display text-xl font-semibold tracking-tight text-[var(--text-primary)]">
              {block.heading}
            </h2>
            {block.body ? (
              <p className="mt-1.5 max-w-[52ch] text-sm text-[var(--text-secondary)]">
                {block.body}
              </p>
            ) : null}
          </div>
          {buttons}
        </Reveal>
      </Section>
    )
  }

  if (block.variant === 'band') {
    /**
     * CIERRE DE PÁGINA — banda oscura con cuña de entrada.
     *
     * ── Por qué `cut-top` y no una cuña ───────────────────────────────────
     *
     * La referencia usa los dos mecanismos: recortar la sección (`clip-path`
     * sobre ella misma) o apoyar sobre la sección ANTERIOR un bloque del color
     * de esta, recortado en triángulo, para que el violeta trepe en diagonal.
     *
     * Aquí se usa el primero, y no por gusto: la cuña se apoya encima de la
     * sección anterior por TODA su altura —15rem en desktop—, así que solo es
     * segura cuando debajo hay hueco garantizado. En el detalle de portafolio
     * eso tapó por completo las etiquetas del stack. Un mecanismo que depende de
     * cuánto contenido tenga la sección de arriba es un bug esperando su turno.
     *
     * `cut-top` recorta esta sección: mismo resultado visual, imposible que se
     * coma contenido ajeno. El coste es el `pt` extra que compensa la diagonal.
     *
     * ── La fotografía ─────────────────────────────────────────────────────
     *
     * La banda es fotográfica cuando hay imagen: es trabajo real de Drakotic y
     * cierra la página con prueba en lugar de con un rectángulo de color. Sin
     * imagen queda el violeta profundo, que sigue funcionando.
     */
    return (
      /*
        `overflow-x-clip` y NO `overflow-hidden`: la cuña sobresale por el borde
        superior a propósito, y `overflow-hidden` la cortaría justo en el borde
        —dejando un rectángulo recto, que es exactamente lo contrario de lo que
        hace. Recortar solo en X evita el scroll horizontal y deja pasar el
        desbordamiento vertical, que es el que aquí es intencional.
      */
      <section className="surface-invert cut-top relative overflow-x-clip">
        {ctaMedia ? (
          <>
            {/* El recorte de la foto vive aquí, no en la sección: `scale-105`
                desborda y debe cortarse, pero sin llevarse la cuña por delante. */}
            <div className="absolute inset-0 overflow-hidden">
              <MediaImage
                media={ctaMedia}
                fill
                sizes="100vw"
                className="scale-105"
                alt="decorativa"
              />
            </div>
            {/*
              Doble velo: uno plano que asegura el contraste en toda la banda y
              uno direccional que concentra la luz a la derecha, para que el
              texto de la izquierda tenga el fondo más denso.
            */}
            <div className="absolute inset-0 bg-[#0d0520]/80" aria-hidden="true" />
            <div
              className="absolute inset-0 bg-gradient-to-r from-[var(--surface-base)] via-[var(--surface-base)]/55 to-transparent"
              aria-hidden="true"
            />
          </>
        ) : null}

        {/* `pt` extra: la diagonal se come alto real de esta misma sección y el
            contenido no puede caer dentro de ella. */}
        <div className="container-page section-y relative z-[2] !pt-32 md:!pt-40">
          <Reveal className="flex max-w-2xl flex-col gap-5">
            <h2 className="text-display-md text-[var(--text-primary)]">{block.heading}</h2>
            {block.body ? (
              <p className="text-lead max-w-[54ch] text-[var(--text-secondary)]">{block.body}</p>
            ) : null}
            <div className="mt-2">{buttons}</div>
          </Reveal>
        </div>
      </section>
    )
  }

  // panel (por defecto)
  return (
    <Section>
      <Reveal>
        <div className="rounded-panel border-gradient relative overflow-hidden p-8 md:p-14">
          <div
            className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-[var(--accent)] opacity-[0.14] blur-[90px]"
            aria-hidden="true"
          />
          <div className="relative flex max-w-2xl flex-col gap-5">
            <h2 className="text-display-md text-[var(--text-primary)]">{block.heading}</h2>
            {block.body ? (
              <p className="text-lead max-w-[52ch] text-[var(--text-secondary)]">{block.body}</p>
            ) : null}
            <div className="mt-2">{buttons}</div>
          </div>
        </div>
      </Reveal>
    </Section>
  )
}
