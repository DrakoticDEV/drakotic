import { RichText as LexicalRichText } from '@payloadcms/richtext-lexical/react'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import { cn } from '@/lib/utils'

/**
 * Renderiza contenido Lexical del CMS.
 *
 * Los estilos van con `prose-*` propias en vez de @tailwindcss/typography: el
 * plugin trae su propia escala tipográfica y su propia paleta, que pelean con
 * los tokens del design system. Aquí cada elemento usa las variables
 * semánticas, así el texto del CMS cambia de tema igual que el resto del sitio.
 */
export function RichText({
  data,
  className,
  size = 'base',
}: {
  data: SerializedEditorState | null | undefined
  className?: string
  size?: 'sm' | 'base' | 'lg'
}) {
  if (!data) return null

  return (
    <div
      className={cn(
        'text-[var(--text-secondary)]',
        size === 'sm' && 'text-sm leading-relaxed',
        size === 'base' && 'text-base leading-relaxed',
        size === 'lg' && 'text-lead',

        // Bloques
        '[&_p]:mb-5 [&_p:last-child]:mb-0',
        '[&_h2]:text-display-sm [&_h2]:mt-12 [&_h2]:mb-4 [&_h2]:text-[var(--text-primary)]',
        '[&_h3]:mt-10 [&_h3]:mb-3 [&_h3]:font-display [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-[var(--text-primary)]',
        '[&_h4]:mt-8 [&_h4]:mb-2 [&_h4]:font-display [&_h4]:text-lg [&_h4]:font-semibold [&_h4]:text-[var(--text-primary)]',

        // Listas
        '[&_ul]:mb-5 [&_ul]:space-y-2 [&_ul]:pl-5',
        '[&_ol]:mb-5 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-5',
        // Viñeta con el acento de marca en lugar del disco por defecto.
        "[&_ul>li]:relative [&_ul>li]:list-none [&_ul>li]:before:absolute [&_ul>li]:before:-left-5 [&_ul>li]:before:top-[0.6em] [&_ul>li]:before:size-1.5 [&_ul>li]:before:rounded-full [&_ul>li]:before:bg-[var(--accent)] [&_ul>li]:before:content-['']",

        // Énfasis
        '[&_strong]:font-semibold [&_strong]:text-[var(--text-primary)]',
        '[&_a]:font-medium [&_a]:text-[var(--accent-text)] [&_a]:underline [&_a]:decoration-1 [&_a]:underline-offset-2 [&_a:hover]:decoration-2',
        '[&_code]:rounded [&_code]:bg-[var(--surface-overlay)] [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-[family-name:var(--font-code)] [&_code]:text-[0.9em]',

        // Cita
        '[&_blockquote]:my-8 [&_blockquote]:border-l-2 [&_blockquote]:border-[var(--accent)] [&_blockquote]:pl-5 [&_blockquote]:font-display [&_blockquote]:text-lg [&_blockquote]:text-[var(--text-primary)]',

        '[&_hr]:my-12 [&_hr]:border-[var(--border-subtle)]',

        // Imágenes insertadas: radio del sistema y sin desbordar el contenedor.
        '[&_img]:rounded-card [&_img]:my-8 [&_img]:w-full',

        className,
      )}
    >
      <LexicalRichText data={data} />
    </div>
  )
}
