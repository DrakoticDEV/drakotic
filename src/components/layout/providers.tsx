'use client'

import { ThemeProvider } from 'next-themes'
import type { ReactNode } from 'react'

/**
 * Único provider del layout raíz.
 *
 * ── El sistema decide, y el visitante puede cambiarlo ─────────────────────
 *
 * `defaultTheme="system"` + `enableSystem`: quien llega sin preferencia guardada
 * ve el tema de su sistema operativo —oscuro si lo tiene en oscuro, claro si
 * no— y el interruptor del header le permite fijar el que quiera.
 *
 * `defaultTheme="system"` y NO `"light"`: con `"light"`, next-themes solo sigue
 * al sistema cuando el tema almacenado es literalmente `"system"`, así que un
 * visitante nuevo con el sistema en oscuro habría recibido el sitio en claro.
 *
 * Ya no hay `forcedTheme`. Cuando lo tuvo, ignoraba a propósito tanto el
 * almacenamiento como la preferencia del sistema; eso era lo correcto mientras el
 * sitio era oscuro fijo y es justo lo que ahora hay que quitar.
 *
 * `ThemeProvider` escribe `data-theme` antes del primer pintado con su script
 * inline, así que no hay destello de tema incorrecto.
 *
 * ── Sin MotionConfig, a propósito ─────────────────────────────────────────
 *
 * Estaría en el layout raíz, es decir en todas las páginas, y arrastraría el
 * runtime de Framer Motion al bundle inicial de todo el sitio — justo lo que se
 * eliminó del camino crítico. Los pocos componentes que sí usan Motion
 * (`Magnetic`, `Counter`, la banda de anuncio y el formulario) llaman a
 * `useReducedMotion` cada uno, y globals.css anula toda animación bajo
 * `prefers-reduced-motion` como red de seguridad en CSS.
 */
export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider
      attribute="data-theme"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      themes={['light', 'dark']}
    >
      {children}
    </ThemeProvider>
  )
}
