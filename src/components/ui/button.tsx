import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import Link from 'next/link'
import * as React from 'react'
import { cn } from '@/lib/utils'

/**
 * Botón del sistema.
 *
 * Decisiones fijas del design system:
 * - Radio pill en todas las variantes (DESIGN.md §Forma).
 * - `whitespace-nowrap`: la etiqueta nunca parte a dos líneas, que es un fallo
 *   de pre-flight. Si no cabe, se acorta la etiqueta, no se envuelve el botón.
 * - `active:translate-y-px`: feedback táctil de 1px. Simula la pulsación física
 *   sin mover el layout de alrededor.
 * - Contraste verificado en cada variante: `primary` es blanco sobre
 *   `brand-500` (5.30:1). Ninguna variante deja texto sobre su propio color.
 */
const buttonVariants = cva(
  [
    'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full',
    'font-medium transition-[background-color,border-color,color,box-shadow,transform]',
    'duration-150 ease-out',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-ring)]',
    'disabled:pointer-events-none disabled:opacity-50',
    'active:translate-y-px',
  ],
  {
    variants: {
      variant: {
        primary:
          'bg-[var(--accent)] text-[var(--text-onbrand)] shadow-brand hover:bg-[var(--accent-hover)]',
        secondary:
          'border border-[var(--border-default)] bg-[var(--surface-raised)] text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-overlay)]',
        ghost:
          'text-[var(--text-secondary)] hover:bg-[var(--surface-raised)] hover:text-[var(--text-primary)]',
        link: 'text-[var(--accent-text)] underline-offset-4 hover:underline active:translate-y-0',
      },
      size: {
        sm: 'h-9 px-4 text-sm',
        md: 'h-11 px-5 text-sm',
        lg: 'h-12 px-6 text-base',
        icon: 'size-10',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)

type ButtonBaseProps = VariantProps<typeof buttonVariants> & {
  className?: string
  asChild?: boolean
}

export type ButtonProps = ButtonBaseProps & React.ButtonHTMLAttributes<HTMLButtonElement>

export function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Component = asChild ? Slot : 'button'
  return (
    <Component className={cn(buttonVariants({ variant, size }), className)} {...props} />
  )
}

type ButtonLinkProps = ButtonBaseProps & {
  href: string
  newTab?: boolean
  children: React.ReactNode
}

/**
 * Versión enlace. Detecta destinos externos y les añade `rel="noreferrer"`,
 * que es un requisito de seguridad cuando se abre en pestaña nueva.
 */
export function ButtonLink({
  href,
  newTab = false,
  className,
  variant,
  size,
  children,
}: ButtonLinkProps) {
  const isExternal = /^(https?:)?\/\//.test(href) || href.startsWith('mailto:') || href.startsWith('tel:')
  const classes = cn(buttonVariants({ variant, size }), className)

  if (isExternal) {
    return (
      <a
        href={href}
        className={classes}
        {...(newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {children}
      </a>
    )
  }

  return (
    <Link href={href} className={classes} {...(newTab ? { target: '_blank' } : {})}>
      {children}
    </Link>
  )
}

export { buttonVariants }
