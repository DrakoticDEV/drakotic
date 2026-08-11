'use client'

import { Play } from '@phosphor-icons/react/dist/ssr'
import { useState } from 'react'
import { MediaImage, resolveMedia } from '@/components/ui/media-image'
import type { Video } from '@/payload/payload-types'
import { cn } from '@/lib/utils'

/**
 * Reproductor con patrón "facade".
 *
 * Hasta que el visitante pulsa play solo hay una imagen y un botón. El iframe
 * de YouTube o Vimeo se monta al hacer clic.
 *
 * Esto no es un detalle menor: incrustar el iframe de YouTube directamente mete
 * más de 1 MB de JavaScript de terceros, retrasa el LCP y bloquea el hilo
 * principal. Es una de las causas más habituales de una puntuación baja de
 * Lighthouse en sitios con video. Con la facade, el coste es cero hasta que hay
 * intención real de ver el video.
 *
 * `youtube-nocookie.com` evita las cookies de seguimiento hasta la
 * reproducción.
 */
export function VideoPlayer({ video, className }: { video: Video; className?: string }) {
  const [playing, setPlaying] = useState(false)
  const poster = resolveMedia(video.poster)
  const file = resolveMedia(video.file)

  const embedUrl =
    video.provider === 'youtube'
      ? `https://www.youtube-nocookie.com/embed/${video.videoId}?autoplay=1&rel=0&modestbranding=1`
      : video.provider === 'vimeo'
        ? `https://player.vimeo.com/video/${video.videoId}?autoplay=1&dnt=1`
        : null

  // Archivo subido: <video> nativo, sin terceros. `preload="none"` para que no
  // descargue nada hasta que se pulse play.
  if (video.provider === 'file' && file?.url) {
    return (
      <div className={cn('relative bg-[var(--surface-inset)]', className)}>
        <video
          controls
          preload="none"
          poster={poster?.url ?? undefined}
          className="h-full w-full object-cover"
          title={video.title}
        >
          <source src={file.url} type={file.mimeType ?? 'video/mp4'} />
          Tu navegador no puede reproducir este video.
        </video>
      </div>
    )
  }

  if (!embedUrl) return null

  if (playing) {
    return (
      <div className={cn('relative bg-black', className)}>
        <iframe
          src={embedUrl}
          title={video.title}
          className="absolute inset-0 h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
        />
      </div>
    )
  }

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      className={cn(
        'group relative block w-full bg-[var(--surface-inset)]',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-ring)]',
        className,
      )}
      aria-label={`Reproducir el video: ${video.title}`}
    >
      {poster ? (
        <MediaImage
          media={poster}
          fill
          sizes="(max-width: 1024px) 100vw, 900px"
          className="transition-transform duration-700 ease-out group-hover:scale-[1.02]"
        />
      ) : (
        <span className="absolute inset-0 bg-gradient-to-br from-[var(--surface-overlay)] to-[var(--surface-inset)]" />
      )}

      <span
        className="absolute inset-0 bg-black/25 transition-colors duration-300 group-hover:bg-black/15"
        aria-hidden="true"
      />

      <span
        className="absolute top-1/2 left-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-ink-1000 shadow-[var(--shadow-float)] transition-transform duration-300 ease-out group-hover:scale-110 group-active:scale-95 md:size-20"
        aria-hidden="true"
      >
        {/* El icono se desplaza 2px a la derecha: el triángulo tiene su centro
            de masa a la izquierda y sin ese ajuste se ve descentrado. */}
        <Play className="ml-0.5 size-6 md:size-7" weight="fill" />
      </span>
    </button>
  )
}
