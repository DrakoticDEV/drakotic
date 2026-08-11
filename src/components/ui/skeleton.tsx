import { cn } from '@/lib/utils'

/**
 * Skeleton base.
 *
 * Usa `animate-shimmer` (opacidad pulsante) en lugar de un barrido de gradiente:
 * el barrido obliga a repintar un gradiente grande en cada frame, la opacidad la
 * resuelve el compositor. Con `prefers-reduced-motion` el pulso se corta desde
 * globals.css y queda un bloque estático, que sigue comunicando "cargando".
 */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn('animate-shimmer bg-surface-overlay rounded-input', className)}
      aria-hidden="true"
    />
  )
}

/**
 * Los skeletons replican la FORMA final del contenido, no un rectángulo
 * genérico. Si la silueta coincide, el contenido real no provoca salto de
 * layout al llegar (CLS ≈ 0).
 */
export function ProjectCardSkeleton() {
  return (
    <div className="border-subtle rounded-card overflow-hidden border">
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    </div>
  )
}

export function PostCardSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="rounded-card aspect-[16/9] w-full" />
      <Skeleton className="h-3 w-24" />
      <Skeleton className="h-6 w-5/6" />
      <Skeleton className="h-4 w-full" />
    </div>
  )
}

export function ProjectGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3" role="status">
      <span className="sr-only">Cargando proyectos…</span>
      {Array.from({ length: count }, (_, index) => (
        <ProjectCardSkeleton key={index} />
      ))}
    </div>
  )
}

export function PostGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3" role="status">
      <span className="sr-only">Cargando artículos…</span>
      {Array.from({ length: count }, (_, index) => (
        <PostCardSkeleton key={index} />
      ))}
    </div>
  )
}
