import { Geist, Sora } from 'next/font/google'

/**
 * Dos familias, ambas variables y self-hosted por next/font: cero peticiones a
 * Google en runtime y cero CLS gracias a las métricas de fallback que Next
 * inyecta automáticamente.
 *
 * - Sora  → display. Geométrica y técnica, con carácter propio. Es lo que evita
 *           que el sitio parezca un clon de Vercel usando Geist para todo.
 * - Geist → cuerpo, UI y micro-etiquetas. Legible en tamaños pequeños y con
 *           cifras tabulares, que es lo que necesitan las métricas.
 *
 * Antes había una tercera familia (Geist Mono) para las micro-etiquetas y los
 * números. Eran 23 KB y una petición más en la ruta crítica por una diferencia
 * casi imperceptible a 11 px en mayúsculas con tracking amplio. Las etiquetas
 * usan ahora Geist; el `<code>` de los artículos usa la mono del sistema, que
 * no cuesta bytes.
 */

export const fontDisplay = Sora({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-sora',
  weight: ['500', '600', '700'],
  preload: true,
})

export const fontSans = Geist({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-geist',
  weight: ['400', '500', '600'],
  preload: true,
  adjustFontFallback: true,
})

export const fontVariables = [fontDisplay.variable, fontSans.variable].join(' ')
