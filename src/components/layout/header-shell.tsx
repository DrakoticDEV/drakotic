'use client'

import { List, X } from '@phosphor-icons/react/dist/ssr'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { ButtonLink } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import type { IconName } from '@/payload/fields/icon'
import type { Media } from '@/payload/payload-types'
import { cn } from '@/lib/utils'
import { Logo } from './logo'
import { ThemeToggle } from './theme-toggle'

/** Alto del header. Debe coincidir con `--header-h` de globals.css. */
const HEADER_H = 68

type NavChild = { label: string; href: string; summary?: string | null; icon: IconName | null }

type NavItem = {
  id: string
  label: string
  kind?: ('link' | 'dropdown') | null
  href: string | null
  description: string | null
  children: NavChild[]
}

type Props = {
  items: NavItem[]
  cta: { label: string; href: string } | null
  logoDark?: number | Media | null
  logoLight?: number | Media | null
}

/**
 * Barra de navegación.
 *
 * Altura fija de 68 px (bajo el techo de 80 px del design system) y una sola
 * línea en desktop: el global del CMS limita el menú a 5 elementos justamente
 * para que eso se cumpla siempre.
 *
 * El glass aparece solo al hacer scroll. En el tope de la página el header es
 * transparente y se funde con el hero; difuminar el fondo solo tiene sentido
 * cuando hay algo detrás que difuminar.
 *
 * ── Sin Framer Motion, a propósito ────────────────────────────────────────
 *
 * El header está en TODAS las páginas, así que cualquier cosa que importe entra
 * en el bundle inicial de todo el sitio. Sus tres animaciones —aparición del
 * glass, desplegable y menú móvil— son transiciones de opacidad y transform
 * entre dos estados, exactamente lo que CSS hace mejor y gratis.
 *
 * El scroll se escucha con un listener pasivo y `requestAnimationFrame`; el
 * estado de React solo cambia cuando el booleano cruza el umbral, no en cada
 * píxel.
 */
export function HeaderShell({ items, cta, logoDark, logoLight }: Props) {
  const [scrolled, setScrolled] = useState(false)
  /**
   * ¿El header está ahora mismo sobre una franja violeta?
   *
   * Arranca en `true` porque el hero siempre lo es, y así el primer render del
   * servidor coincide con el del cliente. Cambiarlo a `false` provocaría un
   * desajuste de hidratación en cada página.
   */
  const [onInvert, setOnInvert] = useState(true)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [openDropdown, setOpenDropdown] = useState<string | null>(null)
  const pathname = usePathname()
  const frame = useRef(0)

  useEffect(() => {
    const onScroll = () => {
      // Un solo cálculo por frame: sin esto, un scroll rápido dispara el
      // handler decenas de veces entre repintados.
      if (frame.current) return
      frame.current = requestAnimationFrame(() => {
        frame.current = 0

        const next = window.scrollY > 12
        setScrolled((current) => (current === next ? current : next))

        /**
         * Qué superficie hay justo debajo del borde inferior del header.
         *
         * Se pregunta al navegador con `elementFromPoint` en vez de calcular
         * posiciones de secciones a mano, y es la decisión importante: las
         * franjas van recortadas con `clip-path` en diagonal, así que su borde
         * real no coincide con el de su caja. El hit-testing del navegador SÍ
         * respeta `clip-path`, de modo que el header cambia exactamente cuando
         * el violeta deja de estar ahí, no cuando termina el rectángulo.
         *
         * Se muestrea en el centro horizontal. Con un borde en diagonal el
         * cruce ocurre a distinta altura en cada x, y el centro es el punto que
         * mejor representa una barra que ocupa todo el ancho.
         *
         * `+1` para caer justo por debajo del header y no golpearlo a él mismo.
         */
        const below = document.elementFromPoint(window.innerWidth / 2, HEADER_H + 1)
        const invert = Boolean(below?.closest('.surface-invert'))
        setOnInvert((current) => (current === invert ? current : invert))
      })
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      /*
        `frame.current = 0` no es opcional: es lo que mantenía muerto todo el
        manejador.

        El guardián de arriba (`if (frame.current) return`) usa este ref para no
        programar dos frames a la vez. Si la limpieza cancela el frame pero deja
        el id puesto, el ref se queda en un valor distinto de cero para siempre y
        el guardián corta TODOS los scrolls siguientes.

        Pasa en cada desmontaje del efecto: con StrictMode en desarrollo (monta →
        limpia → monta) y en cada navegación, porque el efecto depende de
        `pathname`. El resultado era un header que nunca reaccionaba al scroll.
      */
      if (frame.current) cancelAnimationFrame(frame.current)
      frame.current = 0
    }
    /*
      Depende de `pathname` para que se vuelva a medir al navegar. Sin esto, el
      header conservaba la superficie de la página anterior: al saltar de una
      página cuyo hero es violeta a una cuya cabecera no lo es, la barra se
      quedaba violeta hasta el primer scroll.
    */
  }, [pathname])

  /**
   * Cierra todo al navegar. Se compara el pathname anterior DURANTE el render,
   * no en un `useEffect`: es el patrón documentado de React para ajustar estado
   * cuando cambia una prop, y evita el frame intermedio en el que el menú móvil
   * se vería abierto sobre la página nueva.
   */
  const [lastPathname, setLastPathname] = useState(pathname)
  if (lastPathname !== pathname) {
    setLastPathname(pathname)
    setMobileOpen(false)
    setOpenDropdown(null)
  }

  // Bloquea el scroll del documento mientras el menú móvil está abierto.
  useEffect(() => {
    if (!mobileOpen) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [mobileOpen])

  // Escape cierra el menú. Requisito de accesibilidad para cualquier overlay
  // modal.
  useEffect(() => {
    if (!mobileOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mobileOpen])

  const isActive = (href: string | null) => {
    if (!href) return false
    if (href === '/') return pathname === '/'
    return pathname === href || pathname.startsWith(`${href}/`)
  }

  return (
    <>
      <a
        href="#contenido"
        className="sr-only rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-medium text-[var(--text-onbrand)] focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[100]"
      >
        Saltar al contenido
      </a>

      {/*
        El header lleva fondo SIEMPRE. Antes era transparente en el tope de la
        página para fundirse con el hero, pero al bajar cualquier contenido
        quedaba detrás del menú y la navegación se volvía ilegible. El scroll
        ahora solo añade el borde inferior y la sombra, que es lo que separa la
        barra del contenido.
      */}
      {/*
        EL HEADER SIGUE A LA SECCIÓN QUE TIENE DEBAJO.

        Antes su apariencia dependía de `scrolled`, y eso era el fallo: bastaba
        con bajar 12px dentro del hero —que mide casi mil píxeles de violeta—
        para que la barra se volviera casi negra estando todavía sobre el
        violeta. La barra cambiaba por el hecho de haber hecho scroll, no por
        haber llegado a otra superficie.

        Ahora son dos ejes independientes:

        - `onInvert` decide la SUPERFICIE. Al aplicar `surface-invert`, el header
          redefine los mismos tokens que consumen el logo, los enlaces y el
          cristal, así que cambian todos a la vez sin una sola clase extra.
        - `scrolled` decide solo el BORDE y la SOMBRA, que es lo que separa la
          barra del contenido una vez que hay contenido detrás.

        El fondo es siempre `--surface-base`: una única declaración que vale para
        los dos estados, porque `surface-invert` ya redefine ese token.

        ── Sólido, no cristal ────────────────────────────────────────────────

        El header llevaba `glass` (86% de opacidad + blur + saturación). Sobre el
        hero eso no daba el color del hero: daba una versión translúcida que
        dejaba traslucir la escena isométrica al pasar por debajo, con un
        arrastre borroso y más saturado. Parecido al fondo, pero no el fondo.

        Con `--surface-base` opaco el header ES exactamente la misma superficie
        que la sección: sobre el hero comparten el píxel, y la barra desaparece
        contra él hasta que empieza otra sección.
      */}
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-50 border-b transition-[border-color,box-shadow,background-color] duration-300 ease-out',
          onInvert && 'surface-invert',
          // Color SÓLIDO, no cristal. Ver la nota de arriba.
          'bg-[var(--surface-base)]',
          scrolled
            ? 'border-[var(--glass-border)] shadow-[0_1px_0_0_var(--border-subtle),0_8px_24px_-16px_rgb(0_0_0/0.35)]'
            : 'border-transparent',
        )}
      >
        <div className="container-page flex h-[68px] items-center justify-between gap-6">
          <Logo logoDark={logoDark} logoLight={logoLight} />

          {/* Navegación de escritorio */}
          <nav className="hidden lg:block" aria-label="Navegación principal">
            <ul className="flex items-center gap-1">
              {items.map((item) => {
                const hasChildren = item.kind === 'dropdown' && item.children.length > 0

                if (!hasChildren) {
                  const active = isActive(item.href)
                  return (
                    <li key={item.id}>
                      <Link
                        href={item.href ?? '/'}
                        className={cn(
                          'relative rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-150',
                          active
                            ? 'text-[var(--text-primary)]'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                        )}
                        aria-current={active ? 'page' : undefined}
                      >
                        {item.label}
                        {active ? (
                          <span
                            className="absolute inset-x-3.5 -bottom-px h-px bg-[var(--accent)]"
                            aria-hidden="true"
                          />
                        ) : null}
                      </Link>
                    </li>
                  )
                }

                const open = openDropdown === item.id

                return (
                  <li
                    key={item.id}
                    className="relative"
                    onMouseEnter={() => setOpenDropdown(item.id)}
                    onMouseLeave={() => setOpenDropdown(null)}
                  >
                    <button
                      type="button"
                      className={cn(
                        'rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-150',
                        open || item.children.some((child) => isActive(child.href))
                          ? 'text-[var(--text-primary)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                      )}
                      aria-expanded={open}
                      aria-haspopup="true"
                      onClick={() => setOpenDropdown(open ? null : item.id)}
                      onFocus={() => setOpenDropdown(item.id)}
                    >
                      {item.label}
                    </button>

                    {/*
                      PUENTE SOBRE EL HUECO.

                      Entre el borde inferior del botón y el panel hay 8px de
                      separación (`mt-2`). Ese hueco NO pertenece a este `li` —es
                      del contenedor del header—, así que al bajar el ratón hacia
                      un ítem se dispara `onMouseLeave`, el desplegable se cierra
                      y, unos 30ms después, el puntero aterriza en el panel, que
                      todavía es visible porque `visibility` no interpola: salta
                      al final de la transición. Eso vuelve a disparar
                      `onMouseEnter`, el panel reabre desde la posición a medio
                      plegar y se percibe como un salto.

                      Medido: en un recorrido recto hacia abajo se cerraba y
                      reabría hasta 3 veces.

                      Este puente es un rectángulo transparente que cubre el
                      hueco a lo ancho del panel. Al ser hijo del `li`, mantener
                      el ratón sobre él no cuenta como salida. Solo existe con el
                      desplegable abierto: presente siempre, abriría el menú al
                      pasar rozando por debajo del botón.
                    */}
                    {open ? (
                      <div
                        className="absolute top-full left-0 h-2 w-[26rem]"
                        aria-hidden="true"
                      />
                    ) : null}

                    {/*
                      El panel siempre está en el DOM y se anima con CSS entre
                      dos estados. `invisible` (no `hidden`) mantiene la
                      transición de salida, y evita que el contenido sea
                      enfocable o legible por un lector de pantalla mientras
                      está cerrado.
                    */}
                    <div
                      className={cn(
                        'glass-panel rounded-panel absolute top-full left-0 mt-2 w-[26rem] p-2',
                        'origin-top-left transition-[opacity,transform,visibility] duration-200 ease-out',
                        open
                          ? 'visible scale-100 opacity-100'
                          : 'invisible -translate-y-1.5 scale-[0.985] opacity-0',
                      )}
                    >
                      {item.description ? (
                        <p className="px-3 pt-2 pb-3 text-xs text-[var(--text-tertiary)]">
                          {item.description}
                        </p>
                      ) : null}
                      <ul className="grid gap-0.5">
                        {item.children.map((child) => (
                          <li key={child.href}>
                            <Link
                              href={child.href}
                              tabIndex={open ? undefined : -1}
                              // El panel vive siempre en el DOM (se anima con
                              // CSS), así que sin esto Next precargaría las 5
                              // rutas de servicio en cada carga aunque el
                              // desplegable esté cerrado: 40 KB de payloads RSC
                              // por un menú que nadie abrió. Al pasar el cursor
                              // sí se precarga.
                              prefetch={false}
                              className="rounded-input flex items-start gap-3 p-3 transition-colors duration-150 hover:bg-[var(--surface-overlay)]"
                            >
                              {child.icon ? (
                                <span className="rounded-input mt-0.5 grid size-8 shrink-0 place-items-center bg-[var(--accent-soft)] text-[var(--accent-text)]">
                                  <Icon name={child.icon} size={17} weight="duotone" />
                                </span>
                              ) : null}
                              <span className="min-w-0">
                                <span className="block text-sm font-medium text-[var(--text-primary)]">
                                  {child.label}
                                </span>
                                {child.summary ? (
                                  <span className="mt-0.5 block text-xs leading-snug text-[var(--text-tertiary)]">
                                    {child.summary}
                                  </span>
                                ) : null}
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </li>
                )
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            {cta ? (
              <ButtonLink href={cta.href} size="sm" className="hidden sm:inline-flex">
                {cta.label}
              </ButtonLink>
            ) : null}
            <button
              type="button"
              className="grid size-9 place-items-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-overlay)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-ring)] lg:hidden"
              onClick={() => setMobileOpen((open) => !open)}
              aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={mobileOpen}
              aria-controls="menu-movil"
            >
              {mobileOpen ? (
                <X className="size-5" aria-hidden="true" />
              ) : (
                <List className="size-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Menú móvil */}
      <div
        id="menu-movil"
        className={cn(
          'fixed inset-0 top-[68px] z-40 overflow-y-auto bg-[var(--surface-base)] lg:hidden',
          // Sin esto, al abrirlo con la página desplazada se veía el contenido
          // anterior por un instante entre el header y el panel.
          'border-t border-[var(--border-subtle)]',
          'transition-[opacity,visibility] duration-200 ease-out',
          mobileOpen ? 'visible opacity-100' : 'invisible opacity-0',
        )}
        // `role="dialog"` solo cuando está abierto: un diálogo permanentemente
        // presente confunde a los lectores de pantalla.
        {...(mobileOpen ? { role: 'dialog', 'aria-modal': true, 'aria-label': 'Navegación' } : {})}
        aria-hidden={!mobileOpen}
      >
        <nav className="container-page flex flex-col gap-1 py-8">
          {items.map((item) => (
            <div
              key={item.id}
              className="border-b border-[var(--border-subtle)] py-4 last:border-0"
            >
              {item.kind === 'dropdown' && item.children.length > 0 ? (
                <>
                  <p className="text-label mb-3 font-mono uppercase text-[var(--text-tertiary)]">
                    {item.label}
                  </p>
                  <ul className="grid gap-1">
                    {item.children.map((child) => (
                      <li key={child.href}>
                        <Link
                          href={child.href}
                          tabIndex={mobileOpen ? undefined : -1}
                          prefetch={false}
                          className="flex items-center gap-3 py-2.5 font-display text-lg font-medium text-[var(--text-primary)]"
                        >
                          {child.icon ? (
                            <Icon
                              name={child.icon}
                              size={20}
                              weight="duotone"
                              className="text-[var(--accent-text)]"
                            />
                          ) : null}
                          {child.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <Link
                  href={item.href ?? '/'}
                  tabIndex={mobileOpen ? undefined : -1}
                  prefetch={false}
                  className="font-display text-xl font-medium text-[var(--text-primary)]"
                  aria-current={isActive(item.href) ? 'page' : undefined}
                >
                  {item.label}
                </Link>
              )}
            </div>
          ))}

          {cta ? (
            <ButtonLink href={cta.href} size="lg" className="mt-6 w-full">
              {cta.label}
            </ButtonLink>
          ) : null}
        </nav>
      </div>
    </>
  )
}
