import {
  Airplane,
  Calendar,
  Camera,
  ChartLineUp,
  Clock,
  Cloud,
  Code,
  Database,
  DeviceMobile,
  Gear,
  Globe,
  Handshake,
  Headset,
  Lightning,
  Lock,
  MagnifyingGlass,
  MapTrifold,
  Megaphone,
  Money,
  Palette,
  PuzzlePiece,
  Robot,
  Rocket,
  ShieldCheck,
  ShoppingCart,
  Sparkle,
  Users,
  WhatsappLogo,
} from '@phosphor-icons/react/dist/ssr'
// `import type` se borra en compilación: el tipo viene del barrel principal
// pero no arrastra nada de él al bundle.
import type { Icon as PhosphorIcon } from '@phosphor-icons/react'
import type { IconName } from '@/payload/fields/icon'

/**
 * Único punto del proyecto donde se importan iconos.
 *
 * Se importa desde `/dist/ssr` a propósito: esa entrada exporta componentes sin
 * `'use client'`, así los iconos se renderizan en el servidor y no añaden nada
 * al bundle del cliente. La entrada normal de Phosphor arrastra un context
 * provider de cliente a cada página que use un icono.
 *
 * El mapa es exhaustivo respecto a ICON_OPTIONS: si se añade una opción en el
 * CMS y falta aquí, TypeScript falla en compilación en lugar de renderizar un
 * hueco en producción.
 */
const ICONS: Record<IconName, PhosphorIcon> = {
  code: Code,
  mobile: DeviceMobile,
  robot: Robot,
  megaphone: Megaphone,
  camera: Camera,
  globe: Globe,
  rocket: Rocket,
  shield: ShieldCheck,
  lightning: Lightning,
  chart: ChartLineUp,
  users: Users,
  gear: Gear,
  sparkle: Sparkle,
  puzzle: PuzzlePiece,
  headset: Headset,
  clock: Clock,
  map: MapTrifold,
  plane: Airplane,
  money: Money,
  whatsapp: WhatsappLogo,
  calendar: Calendar,
  database: Database,
  cloud: Cloud,
  palette: Palette,
  search: MagnifyingGlass,
  handshake: Handshake,
  cart: ShoppingCart,
  lock: Lock,
}

type IconProps = {
  name?: IconName | null
  className?: string
  size?: number
  /** `duotone` para iconos de servicio, `regular` para UI. Una familia, dos pesos. */
  weight?: 'regular' | 'duotone' | 'bold'
}

export function Icon({ name, className, size = 24, weight = 'regular' }: IconProps) {
  if (!name) return null
  const Component = ICONS[name]
  if (!Component) return null

  return (
    <Component
      className={className}
      size={size}
      weight={weight}
      // Los iconos acompañan texto: son decorativos para el lector de pantalla.
      aria-hidden="true"
      focusable="false"
    />
  )
}
