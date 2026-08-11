'use client'

import { animate, useInView, useReducedMotion } from 'motion/react'
import { useEffect, useRef } from 'react'

type CounterProps = {
  value: number
  suffix?: string
  prefix?: string
  duration?: number
  className?: string
}

/**
 * Contador animado.
 *
 * Detalles que importan:
 *
 * - El valor final se renderiza en el HTML del servidor y se sobrescribe al
 *   entrar en viewport. Así el número correcto está en el DOM para
 *   buscadores y lectores de pantalla, incluso si el JS nunca se ejecuta.
 * - El texto se escribe con `textContent` en el nodo, no con `setState`.
 *   Animar 60 fps con `setState` provoca 60 renders de React por segundo y
 *   colapsa en móviles de gama media.
 * - `aria-hidden` en el nodo animado + el valor final en `aria-label` del
 *   contenedor: un lector de pantalla no debe leer 240 números intermedios.
 * - Con reduced-motion se muestra el valor final directo, sin animar.
 *
 * ── El guardián va en un REF, no en estado ────────────────────────────────
 *
 * Esto estaba roto y mostraba **cero** en todas las métricas del sitio.
 *
 * El guardián era `useState` y estaba además en las dependencias del efecto.
 * `setHasAnimated(true)` dentro del efecto provocaba un re-render; al cambiar esa
 * dependencia, React limpiaba el efecto y ejecutaba `controls.stop()`; al volver
 * a entrar, el guardián ya era `true` y cortaba. La animación se detenía justo
 * después de arrancar, dejando el último valor que había escrito `onUpdate`: 0.
 *
 * Con un ref no hay re-render, así que el efecto no se autocancela. Mismo
 * mecanismo que el bug del manejador de scroll del header: estado escrito dentro
 * de un efecto que además vigila ese estado.
 */
export function Counter({ value, suffix = '', prefix = '', duration = 1.6, className }: CounterProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.5 })
  const reduce = useReducedMotion()
  const hasAnimated = useRef(false)

  const formatted = new Intl.NumberFormat('es-CO').format(value)

  useEffect(() => {
    if (!inView || reduce || hasAnimated.current) return
    const node = ref.current
    if (!node) return

    hasAnimated.current = true

    const formatter = new Intl.NumberFormat('es-CO')
    const controls = animate(0, value, {
      duration,
      // Desaceleración fuerte: el número frena antes de llegar, que es lo que
      // hace que se lea como un conteo y no como un barrido lineal.
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => {
        node.textContent = `${prefix}${formatter.format(Math.round(latest))}${suffix}`
      },
      onComplete: () => {
        node.textContent = `${prefix}${formatter.format(value)}${suffix}`
      },
    })

    return () => {
      controls.stop()
      /*
        Al parar a media animación el nodo se quedaría con un número intermedio.
        Se fija el valor final: si el componente se desmonta no importa, pero si
        el efecto se relanza por un cambio de props, lo que queda visible es el
        dato correcto y nunca una cifra a medio contar.
      */
      node.textContent = `${prefix}${formatter.format(value)}${suffix}`
    }
    // `hasAnimated` ya NO está aquí: es un ref, y meterlo en las dependencias
    // era exactamente lo que cancelaba la animación al arrancar.
  }, [inView, reduce, value, duration, prefix, suffix])

  return (
    <span className={className} aria-label={`${prefix}${formatted}${suffix}`} role="text">
      <span ref={ref} aria-hidden="true">
        {`${prefix}${formatted}${suffix}`}
      </span>
    </span>
  )
}
