import type { ReactNode } from 'react'

/**
 * Transición de entrada entre páginas. **Sin JavaScript.**
 *
 * Se monta desde `template.tsx`, que Next vuelve a montar en cada navegación
 * (a diferencia de `layout.tsx`, que persiste). Al remontarse, la animación CSS
 * se reproduce de nuevo: eso es toda la transición, sin librería y sin
 * hidratación.
 *
 * Deliberadamente NO hay animación de salida: conseguirla exige interceptar el
 * router y retener el árbol antiguo con AnimatePresence, lo que rompe el
 * streaming de RSC y retrasa el contenido real 200–300 ms en cada clic. Un
 * fade-in de 280 ms sobre contenido que llega antes se siente más rápido que
 * una transición cruzada perfecta que llega después.
 *
 * El desplazamiento es de 6 px: suficiente para leer "esto es nuevo", demasiado
 * poco para marear. `prefers-reduced-motion` lo anula desde globals.css.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return <div className="page-enter">{children}</div>
}
