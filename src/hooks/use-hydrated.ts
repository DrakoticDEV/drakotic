'use client'

import { useSyncExternalStore } from 'react'

/** Store vacío: nunca notifica cambios, el valor depende solo de dónde se lee. */
const noopSubscribe = () => () => {}

/**
 * `true` una vez que el componente está hidratado en el cliente.
 *
 * Implementado con `useSyncExternalStore` y no con el clásico
 * `useState(false)` + `useEffect(() => setMounted(true))`:
 *
 * - `getSnapshot` (cliente) devuelve `true`, `getServerSnapshot` devuelve
 *   `false`, así que React entrega el valor correcto en cada entorno sin
 *   provocar un render en cascada.
 * - Es la API que React diseñó para leer estado externo con SSR, y por eso
 *   `react-hooks/set-state-in-effect` no la marca: no hay setState en un efecto
 *   que se dispare justo después de pintar.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  )
}

/**
 * `true` si el sistema pide reducir el movimiento.
 *
 * Con `useSyncExternalStore` y suscripción real a la media query: si el usuario
 * cambia la preferencia con la página abierta, los componentes reaccionan. En el
 * servidor devuelve `false`, que es el estado neutro.
 */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia('(prefers-reduced-motion: reduce)')
      query.addEventListener('change', onChange)
      return () => query.removeEventListener('change', onChange)
    },
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    () => false,
  )
}

/**
 * Lee una clave de localStorage de forma segura para SSR.
 *
 * Devuelve `null` en el servidor y durante el primer render del cliente, y el
 * valor real una vez hidratado. Igual que arriba, sin setState en efecto.
 */
export function useLocalStorageValue(key: string): string | null {
  const hydrated = useHydrated()

  if (!hydrated) return null

  try {
    return window.localStorage.getItem(key)
  } catch {
    // Modo privado o storage bloqueado por política del navegador.
    return null
  }
}
