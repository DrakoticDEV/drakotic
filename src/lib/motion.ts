import type { Transition, Variants } from 'motion/react'

/**
 * Fuente única de verdad del motion. Refleja exactamente las curvas de
 * globals.css.
 *
 * Reglas que se aplican en todo el sitio (skills `animate` y `emil-design-eng`):
 *
 * 1. Solo se animan `transform` y `opacity`. Nunca width/height/top/left, que
 *    disparan layout en cada frame.
 * 2. Entradas con ease-out (arrancan rápido, frenan suave). Salidas con
 *    ease-in y ~60% de la duración de la entrada: nadie espera para que algo
 *    desaparezca.
 * 3. Spring solo cuando la animación puede interrumpirse a mitad (hover,
 *    drag, gestos). Para reveals de scroll, easing con duración fija: es
 *    predecible y más barato.
 * 4. Los desplazamientos son cortos (16–24px). 60px de "y" se lee como que la
 *    página está roñosa, no elegante.
 * 5. Nada de `delay` acumulado por encima de ~400ms: pasado ese punto el
 *    usuario percibe lentitud, no coreografía.
 */

export const EASE = {
  /** Entradas. Equivale a --ease-out-expo. */
  out: [0.16, 1, 0.3, 1],
  /** Entradas cortas y micro-feedback. */
  outQuart: [0.25, 1, 0.5, 1],
  /** Salidas. */
  in: [0.4, 0, 1, 1],
  /** Movimientos simétricos (acordeones, toggles). */
  inOut: [0.65, 0, 0.35, 1],
} as const

export const DURATION = {
  /** Micro-feedback: hover, active, cambio de color. */
  micro: 0.15,
  /** Elementos pequeños: badges, tooltips, iconos. */
  fast: 0.24,
  /** Por defecto: reveals, cards, entradas de sección. */
  base: 0.5,
  /** Elementos grandes o desplazamientos largos: modales, sheets. */
  slow: 0.7,
} as const

/** Interrumpible y sin overshoot: para hover y elementos que siguen al puntero. */
export const SPRING_SNAPPY: Transition = {
  type: 'spring',
  stiffness: 400,
  damping: 32,
  mass: 0.7,
}

/** Con un rebote mínimo perceptible: para elementos que "aparecen" (pop-in). */
export const SPRING_SOFT: Transition = {
  type: 'spring',
  stiffness: 210,
  damping: 24,
  mass: 0.9,
}

/** Físico y pesado: sheets, drawers, paneles grandes. */
export const SPRING_HEAVY: Transition = {
  type: 'spring',
  stiffness: 160,
  damping: 26,
  mass: 1.1,
}

export const TRANSITION_BASE: Transition = {
  duration: DURATION.base,
  ease: EASE.out,
}

/** Fade + desplazamiento vertical corto. El reveal por defecto. */
export const revealUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: TRANSITION_BASE },
}

export const revealDown: Variants = {
  hidden: { opacity: 0, y: -16 },
  visible: { opacity: 1, y: 0, transition: TRANSITION_BASE },
}

export const revealFade: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: DURATION.slow, ease: EASE.out } },
}

/** Escala mínima: 0.97, no 0.8. Un scale agresivo se lee como zoom, no como entrada. */
export const revealScale: Variants = {
  hidden: { opacity: 0, scale: 0.97, y: 12 },
  visible: { opacity: 1, scale: 1, y: 0, transition: TRANSITION_BASE },
}

/**
 * Contenedor de stagger. `staggerChildren` bajo (0.06s) porque con 6+ hijos un
 * stagger de 0.15 hace que el último tarde casi un segundo en aparecer.
 */
export function staggerContainer(stagger = 0.06, delayChildren = 0): Variants {
  return {
    hidden: {},
    visible: {
      transition: { staggerChildren: stagger, delayChildren },
    },
  }
}

/** Viewport compartido: dispara una sola vez y con el 25% del elemento visible. */
export const VIEWPORT_ONCE = { once: true, amount: 0.25 } as const

/** Para bloques altos donde exigir 25% visible retrasaría demasiado el reveal. */
export const VIEWPORT_EARLY = { once: true, amount: 0.05, margin: '0px 0px -10% 0px' } as const

/** Variants de page transition. Solo opacidad + 8px: nada que maree al navegar. */
export const pageTransition: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE.out } },
  exit: { opacity: 0, y: -4, transition: { duration: 0.2, ease: EASE.in } },
}
