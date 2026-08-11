import { cn } from '@/lib/utils'

/**
 * ESCENAS DECORATIVAS DE CABECERA
 *
 * Las cabeceras de página interior eran violeta plano con un halo. Funcionaban,
 * pero al lado de la portada —que tiene una escena isométrica completa— se
 * notaba que el mundo visual se quedaba en la home.
 *
 * ── Una familia, no seis ilustraciones ────────────────────────────────────
 *
 * Todas comparten la misma gramática: plataformas isométricas, líneas finas,
 * violeta como LUZ y no como relleno. Lo que cambia es el motivo, y solo lo
 * necesario para que cada sección se distinga. Seis ilustraciones sin relación
 * entre sí darían seis mundos visuales; el design system pide uno.
 *
 * Reutilizan las clases de movimiento de la escena del hero
 * (`scene-layer`, `scene-halo`), así que el vocabulario de motion también es
 * uno: mismos periodos primos entre sí, y apagadas por debajo de 768px.
 *
 * ── Decorativas de verdad ─────────────────────────────────────────────────
 *
 * `aria-hidden` y ningún dato dentro. No representan información: si algo hay
 * que decir, lo dice el titular. Por eso tampoco llevan texto — un SVG con
 * texto sería contenido escondido de los lectores de pantalla.
 */

export type HeaderSceneVariant =
  | 'services'
  | 'portfolio'
  | 'team'
  | 'contact'
  | 'blog'
  | 'mobile'
  | 'metrics'
  | 'tour'
  | 'web'

/**
 * Escena por servicio.
 *
 * Cuatro de los cinco servicios no tienen imagen de hero en el CMS, así que su
 * cabecera era texto con la mitad derecha vacía. Cada uno recibe el motivo que
 * le corresponde, reutilizando el vocabulario de objetos de la escena de la
 * portada — pantalla, móvil, burbujas, barras, órbita— para que el sitio siga
 * hablando un solo idioma.
 */
export const SERVICE_SCENE: Record<string, HeaderSceneVariant> = {
  // Motivo propio, no el prestado del portafolio: es la línea comercial
  // destacada de PRODUCT.md y la única con animación de contenido dentro.
  'diseno-desarrollo-web': 'web',
  'aplicaciones-web-y-moviles': 'mobile',
  'automatizaciones-ia': 'contact',
  'marketing-digital': 'metrics',
  'fotografia-video-360': 'tour',
}

/** Proporción isométrica: la cara superior mide la mitad de alto que de ancho. */
const ISO = 0.5
const THICK = 9

/** Plataforma isométrica reutilizable: dos cantos y la cara superior. */
function Platform({ cx, cy, w }: { cx: number; cy: number; w: number }) {
  const h = w * ISO
  return (
    <g>
      <polygon
        points={`${cx - w},${cy} ${cx},${cy + h} ${cx},${cy + h + THICK} ${cx - w},${cy + THICK}`}
        fill="url(#hd-left)"
      />
      <polygon
        points={`${cx + w},${cy} ${cx},${cy + h} ${cx},${cy + h + THICK} ${cx + w},${cy + THICK}`}
        fill="url(#hd-right)"
      />
      <polygon
        points={`${cx},${cy - h} ${cx + w},${cy} ${cx},${cy + h} ${cx - w},${cy}`}
        fill="url(#hd-top)"
      />
      {/* Canto luminoso en la arista superior: lo que hace que la pieza se lea
          como material y no como un polígono pintado. */}
      <polyline
        points={`${cx - w},${cy} ${cx},${cy - h} ${cx + w},${cy}`}
        stroke="#ffffff"
        strokeOpacity="0.75"
        strokeWidth="1"
        fill="none"
      />
    </g>
  )
}

/** Halo de marca. El violeta entra como luz difusa. */
function Halo({
  cx,
  cy,
  r,
  dur,
  delay = 0,
}: {
  cx: number
  cy: number
  r: number
  dur: number
  delay?: number
}) {
  return (
    <ellipse
      cx={cx}
      cy={cy}
      rx={r}
      ry={r * 0.62}
      fill="url(#hd-halo)"
      className="scene-halo"
      style={
        {
          '--dur': `${dur}s`,
          '--delay': `${delay}s`,
          '--pulse-min': 0.28,
          '--pulse-max': 0.62,
          '--pulse-scale': 1.12,
        } as React.CSSProperties
      }
    />
  )
}

/** Grupo que flota con su propio periodo. */
function Float({
  children,
  dur,
  delay = 0,
  lift = 7,
}: {
  children: React.ReactNode
  dur: number
  delay?: number
  lift?: number
}) {
  return (
    <g
      className="scene-layer"
      style={
        { '--dur': `${dur}s`, '--delay': `${delay}s`, '--lift': `${lift}px` } as React.CSSProperties
      }
    >
      {children}
    </g>
  )
}

export function HeaderScene({
  variant,
  className,
}: {
  variant: HeaderSceneVariant
  className?: string
}) {
  return (
    <svg
      viewBox="0 0 520 360"
      className={cn('scene-mount', className)}
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="hd-top" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#ddd8f0" />
        </linearGradient>
        <linearGradient id="hd-left" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a99edb" />
          <stop offset="1" stopColor="#7d70b4" />
        </linearGradient>
        <linearGradient id="hd-right" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8b7fc4" />
          <stop offset="1" stopColor="#61559a" />
        </linearGradient>
        <linearGradient id="hd-screen" x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0" stopColor="#1d1040" />
          <stop offset="1" stopColor="#2b1a5c" />
        </linearGradient>
        <radialGradient id="hd-halo">
          <stop offset="0" stopColor="var(--color-brand-300)" stopOpacity="0.7" />
          <stop offset="0.45" stopColor="var(--color-brand-400)" stopOpacity="0.24" />
          <stop offset="1" stopColor="var(--color-brand-500)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hd-path" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="var(--color-brand-300)" stopOpacity="0.05" />
          <stop offset="0.5" stopColor="var(--color-brand-300)" stopOpacity="0.6" />
          <stop offset="1" stopColor="var(--color-brand-300)" stopOpacity="0.05" />
        </linearGradient>
      </defs>

      {/* Suelo en perspectiva, común a todas: da a las piezas algo sobre lo que
          estar en vez de flotar en el vacío. */}
      <g stroke="var(--color-brand-300)" strokeOpacity="0.08">
        {Array.from({ length: 7 }, (_, i) => {
          const t = i / 6
          const y = 190 + 170 * t * t
          return <line key={`h${i}`} x1="0" y1={y} x2="520" y2={y} />
        })}
        {Array.from({ length: 9 }, (_, i) => {
          const t = i / 8
          return <line key={`v${i}`} x1={260 + (t - 0.5) * 220} y1="190" x2={t * 520} y2="360" />
        })}
      </g>

      {variant === 'services' ? <Services /> : null}
      {variant === 'portfolio' ? <Portfolio /> : null}
      {variant === 'team' ? <Team /> : null}
      {variant === 'contact' ? <Contact /> : null}
      {variant === 'blog' ? <Blog /> : null}
      {variant === 'mobile' ? <Mobile /> : null}
      {variant === 'metrics' ? <Metrics /> : null}
      {variant === 'tour' ? <Tour /> : null}
      {variant === 'web' ? <Web /> : null}
    </svg>
  )
}

/* ── Desarrollo web: la ventana escribiéndose ──────────────────────────────
   Es el único motivo con animación DE CONTENIDO, no solo de flotación: dos
   líneas de código aparecen desfasadas, el cursor parpadea y la barra de
   publicación late. La línea destacada del negocio es la que se ve trabajando.

   Los anchos de las líneas son irregulares a propósito: con todos iguales se
   lee como un patrón decorativo, no como código. */
function Web() {
  const LINES = [
    { w: 128, o: 0.5 },
    { w: 92, o: 0.22 },
    { w: 156, o: 0.22 },
    { w: 74, o: 0.42 },
  ]

  return (
    <>
      <Halo cx={250} cy={190} r={135} dur={11} />

      {/* Panel secundario detrás: da profundidad y sugiere «responsive», la
          misma web en otro tamaño. */}
      <Float dur={15} delay={-5} lift={5}>
        <g opacity="0.55">
          <rect x={352} y={150} width={62} height={104} rx={9} fill="url(#hd-screen)" />
          <rect
            x={352}
            y={150}
            width={62}
            height={104}
            rx={9}
            stroke="var(--color-brand-300)"
            strokeOpacity="0.3"
          />
          {[34, 22, 40].map((w, i) => (
            <rect
              key={i}
              x={362}
              y={168 + i * 13}
              width={w}
              height={4}
              rx={2}
              fill="#ffffff"
              opacity="0.2"
            />
          ))}
        </g>
      </Float>

      <Float dur={9} lift={9}>
        {/*
          `w={134}` y no 104: la plataforma debe ser MÁS ancha que el panel que
          lleva encima (236px). Con 104 quedaba tapada por completo salvo la
          punta delantera, y se leía como una flecha blanca en vez de como un
          plano isométrico.
        */}
        <Platform cx={222} cy={278} w={134} />

        {/* Ventana de navegador */}
        <rect x={104} y={132} width={236} height={132} rx={10} fill="url(#hd-screen)" />
        <rect
          x={104}
          y={132}
          width={236}
          height={132}
          rx={10}
          stroke="var(--color-brand-300)"
          strokeOpacity="0.42"
        />
        <line
          x1={104}
          y1={158}
          x2={340}
          y2={158}
          stroke="var(--color-brand-300)"
          strokeOpacity="0.25"
        />
        {[0, 1, 2].map((i) => (
          <circle
            key={i}
            cx={118 + i * 12}
            cy={145}
            r={3.5}
            fill="var(--color-brand-300)"
            opacity="0.45"
          />
        ))}

        {LINES.map((l, i) => (
          <rect
            key={i}
            x={120}
            y={174 + i * 16}
            width={l.w}
            height={5}
            rx={2.5}
            fill="#ffffff"
            opacity={l.o}
          />
        ))}

        {/* Dos líneas que APARECEN, desfasadas: la ventana se está escribiendo. */}
        <rect
          x={120}
          y={238}
          width={110}
          height={5}
          rx={2.5}
          fill="#ffffff"
          opacity="0.3"
          className="scene-blink"
          style={{ '--dur': '7s' } as React.CSSProperties}
        />
        <rect
          x={120}
          y={222}
          width={142}
          height={5}
          rx={2.5}
          fill="#ffffff"
          opacity="0.24"
          className="scene-blink"
          style={{ '--dur': '11s', '--delay': '-3s' } as React.CSSProperties}
        />

        {/* Cursor: el latido más rápido de la escena. */}
        <rect
          x={236}
          y={222}
          width={7}
          height={5}
          rx={2}
          fill="var(--color-brand-300)"
          className="scene-blink"
          style={{ '--dur': '4s' } as React.CSSProperties}
        />

        {/* Pastilla de publicación: late para cerrar la historia — se escribe y
            se publica. */}
        <rect x={266} y={236} width={58} height={16} rx={8} fill="var(--color-brand-500)" />
        <circle
          cx={295}
          cy={244}
          r={16}
          fill="url(#hd-halo)"
          className="scene-halo"
          style={
            {
              '--dur': '5s',
              '--pulse-min': 0.2,
              '--pulse-max': 0.75,
              '--pulse-scale': 1.5,
            } as React.CSSProperties
          }
        />
      </Float>
    </>
  )
}

/* ── Aplicaciones móviles: dos teléfonos a distinta profundidad ───────────── */
function Mobile() {
  return (
    <>
      <Halo cx={250} cy={200} r={130} dur={11} />

      <Float dur={13} delay={-4} lift={6}>
        <g opacity="0.6">
          <Platform cx={352} cy={252} w={56} />
          <rect x={330} y={150} width={44} height={98} rx={9} fill="url(#hd-screen)" />
          <rect
            x={330}
            y={150}
            width={44}
            height={98}
            rx={9}
            stroke="var(--color-brand-300)"
            strokeOpacity="0.3"
          />
        </g>
      </Float>

      <Float dur={9} lift={9}>
        <Platform cx={196} cy={264} w={78} />
        <rect x={160} y={120} width={72} height={140} rx={12} fill="url(#hd-screen)" />
        <rect
          x={160}
          y={120}
          width={72}
          height={140}
          rx={12}
          stroke="var(--color-brand-300)"
          strokeOpacity="0.42"
        />
        {/* Isla del altavoz */}
        <rect x={186} y={128} width={20} height={5} rx={2.5} fill="#ffffff" opacity="0.28" />
        {[48, 30, 54, 38].map((w, i) => (
          <rect
            key={i}
            x={172}
            y={148 + i * 16}
            width={w}
            height={6}
            rx={3}
            fill="#ffffff"
            opacity={i === 0 ? 0.5 : 0.22}
          />
        ))}
        <rect x={172} y={228} width={48} height={16} rx={8} fill="var(--color-brand-500)" />
      </Float>
    </>
  )
}

/* ── Marketing: panel de métricas con una barra que destaca ───────────────── */
function Metrics() {
  return (
    <>
      <Halo cx={250} cy={195} r={128} dur={12} />

      <Float dur={9} lift={8}>
        <Platform cx={250} cy={262} w={98} />
        <rect x={140} y={132} width={220} height={122} rx={9} fill="url(#hd-screen)" />
        <rect
          x={140}
          y={132}
          width={220}
          height={122}
          rx={9}
          stroke="var(--color-brand-300)"
          strokeOpacity="0.38"
        />
        <rect x={156} y={148} width={84} height={7} rx={3.5} fill="#ffffff" opacity="0.45" />

        {/* Barras de alturas irregulares: con todas iguales se lee como patrón,
            no como datos. La última en el acento es la que crece. */}
        {[38, 54, 30, 62, 46, 74].map((h, i) => (
          <rect
            key={i}
            x={158 + i * 33}
            y={238 - h}
            width={18}
            height={h}
            rx={3}
            fill={i === 5 ? 'var(--color-brand-400)' : '#ffffff'}
            opacity={i === 5 ? 1 : 0.24}
          />
        ))}
        <line x1={152} y1={240} x2={348} y2={240} stroke="#ffffff" strokeOpacity="0.18" />
      </Float>
    </>
  )
}

/* ── Fotografía 360°: órbita y cámara ─────────────────────────────────────── */
function Tour() {
  return (
    <>
      <Halo cx={250} cy={198} r={132} dur={10} />

      <Float dur={9} lift={8}>
        <Platform cx={250} cy={268} w={86} />

        {/* Dos elipses cruzadas leen como una órbita en perspectiva. */}
        <ellipse
          cx={250}
          cy={186}
          rx={104}
          ry={40}
          stroke="var(--color-brand-300)"
          strokeOpacity="0.5"
          strokeWidth="1.5"
        />
        <ellipse
          cx={250}
          cy={186}
          rx={40}
          ry={104}
          stroke="var(--color-brand-300)"
          strokeOpacity="0.24"
          strokeWidth="1.5"
        />

        {/* Cuerpo en claro: en violeta profundo sobre violeta profundo esta pieza
            desaparecía, igual que pasó con la cámara de la escena del hero. */}
        <rect x={222} y={158} width={56} height={56} rx={13} fill="url(#hd-top)" />
        <circle cx={250} cy={186} r={17} fill="var(--color-brand-600)" />
        <circle cx={250} cy={186} r={7} fill="var(--color-brand-200)" />

        {/* Punto que marca el recorrido, en el extremo del anillo. */}
        <circle
          cx={354}
          cy={186}
          r={6}
          fill="#ffffff"
          className="scene-halo"
          style={
            {
              '--dur': '4s',
              '--pulse-min': 0.3,
              '--pulse-max': 1,
              '--pulse-scale': 1.4,
            } as React.CSSProperties
          }
        />
      </Float>
    </>
  )
}

/* ── Servicios: cascada de plataformas a distintas alturas ────────────────
   Tres planos escalonados. Lee como líneas de trabajo apiladas, y el escalón
   es lo que evita que se lean como tres cosas iguales. */
function Services() {
  return (
    <>
      <Halo cx={150} cy={215} r={110} dur={11} />
      <Halo cx={340} cy={175} r={95} dur={13} delay={-4} />

      <Float dur={9} lift={8}>
        <Platform cx={150} cy={230} w={82} />
        <rect x={122} y={168} width={56} height={52} rx={7} fill="url(#hd-screen)" />
        <rect
          x={122}
          y={168}
          width={56}
          height={52}
          rx={7}
          stroke="var(--color-brand-300)"
          strokeOpacity="0.35"
        />
        {[34, 22, 40].map((w, i) => (
          <rect
            key={i}
            x={130}
            y={180 + i * 11}
            width={w}
            height={4}
            rx={2}
            fill="#ffffff"
            opacity={i === 0 ? 0.5 : 0.22}
          />
        ))}
      </Float>

      <Float dur={13} delay={-3} lift={6}>
        <Platform cx={330} cy={185} w={64} />
        {/* Barras: la última en el acento, que es la que "crece". */}
        {[16, 26, 20, 34].map((h, i) => (
          <rect
            key={i}
            x={306 + i * 14}
            y={168 - h}
            width={9}
            height={h}
            rx={2}
            fill={i === 3 ? 'var(--color-brand-400)' : '#ffffff'}
            opacity={i === 3 ? 1 : 0.28}
          />
        ))}
      </Float>

      <Float dur={17} delay={-6} lift={5}>
        <Platform cx={432} cy={252} w={54} />
        <rect x={418} y={208} width={28} height={40} rx={6} fill="url(#hd-screen)" />
        <rect
          x={418}
          y={208}
          width={28}
          height={40}
          rx={6}
          stroke="var(--color-brand-300)"
          strokeOpacity="0.4"
        />
        <rect x={424} y={238} width={16} height={5} rx={2.5} fill="var(--color-brand-500)" />
      </Float>

      <g stroke="url(#hd-path)" strokeWidth="1.5" strokeDasharray="4 7" strokeLinecap="round">
        <line x1="150" y1="230" x2="330" y2="185" />
        <line x1="330" y1="185" x2="432" y2="252" />
      </g>
    </>
  )
}

/* ── Portafolio: marcos en profundidad ────────────────────────────────────
   Tres paneles como pantallas a distinta distancia. El de delante es el mayor
   y el único con contenido claro: jerarquía, que es de lo que va un portafolio. */
function Portfolio() {
  return (
    <>
      <Halo cx={250} cy={190} r={135} dur={11} />

      <Float dur={15} delay={-5} lift={5}>
        <g opacity="0.5">
          <rect x={92} y={92} width={118} height={80} rx={8} fill="url(#hd-screen)" />
          <rect
            x={92}
            y={92}
            width={118}
            height={80}
            rx={8}
            stroke="var(--color-brand-300)"
            strokeOpacity="0.28"
          />
        </g>
      </Float>

      <Float dur={13} delay={-2} lift={6}>
        <g opacity="0.75">
          <rect x={320} y={104} width={110} height={76} rx={8} fill="url(#hd-screen)" />
          <rect
            x={320}
            y={104}
            width={110}
            height={76}
            rx={8}
            stroke="var(--color-brand-300)"
            strokeOpacity="0.32"
          />
          <rect x={332} y={150} width={44} height={5} rx={2.5} fill="#ffffff" opacity="0.3" />
        </g>
      </Float>

      <Float dur={9} lift={9}>
        <Platform cx={256} cy={252} w={100} />
        <rect x={186} y={148} width={140} height={96} rx={9} fill="url(#hd-screen)" />
        <rect
          x={186}
          y={148}
          width={140}
          height={96}
          rx={9}
          stroke="var(--color-brand-300)"
          strokeOpacity="0.4"
        />
        <line
          x1={186}
          y1={168}
          x2={326}
          y2={168}
          stroke="var(--color-brand-300)"
          strokeOpacity="0.25"
        />
        {[0, 1, 2].map((i) => (
          <circle
            key={i}
            cx={198 + i * 11}
            cy={158}
            r={3}
            fill="var(--color-brand-300)"
            opacity="0.45"
          />
        ))}
        {[86, 62, 104, 48].map((w, i) => (
          <rect
            key={i}
            x={198}
            y={182 + i * 13}
            width={w}
            height={5}
            rx={2.5}
            fill="#ffffff"
            opacity={i % 2 === 0 ? 0.42 : 0.2}
          />
        ))}
      </Float>
    </>
  )
}

/* ── Equipo: pilares conectados ───────────────────────────────────────────
   Cinco piezas a distintas alturas unidas por líneas punteadas. Personas como
   nodos de un sistema, no como retratos: los retratos ya están en la página. */
function Team() {
  const PEOPLE = [
    { cx: 96, cy: 250, w: 40, h: 46, dur: 11, delay: 0 },
    { cx: 178, cy: 222, w: 34, h: 62, dur: 13, delay: -3 },
    { cx: 260, cy: 262, w: 46, h: 38, dur: 9, delay: -1 },
    { cx: 342, cy: 218, w: 34, h: 58, dur: 17, delay: -5 },
    { cx: 424, cy: 248, w: 40, h: 44, dur: 7, delay: -2 },
  ]

  return (
    <>
      <Halo cx={260} cy={230} r={140} dur={12} />

      <g stroke="url(#hd-path)" strokeWidth="1.5" strokeDasharray="4 7" strokeLinecap="round">
        {PEOPLE.slice(0, -1).map((p, i) => {
          const next = PEOPLE[i + 1]
          if (!next) return null
          return <line key={i} x1={p.cx} y1={p.cy} x2={next.cx} y2={next.cy} />
        })}
      </g>

      {PEOPLE.map((p, i) => (
        <Float key={i} dur={p.dur} delay={p.delay} lift={6}>
          <Platform cx={p.cx} cy={p.cy} w={p.w} />
          {/* Pilar: un prisma sencillo con la cara clara y el canto en sombra. */}
          <rect x={p.cx - 11} y={p.cy - p.h} width={22} height={p.h - 4} rx={5} fill="url(#hd-top)" />
          <rect
            x={p.cx + 4}
            y={p.cy - p.h}
            width={7}
            height={p.h - 4}
            rx={3}
            fill="url(#hd-right)"
            opacity="0.7"
          />
          <circle cx={p.cx} cy={p.cy - p.h - 8} r={8} fill="var(--color-brand-400)" />
        </Float>
      ))}
    </>
  )
}

/* ── Contacto: señal que sale ─────────────────────────────────────────────
   Arcos concéntricos desde un nodo, más una burbuja. Es el idioma de
   «escríbenos y alguien responde», que es lo que la página promete. */
function Contact() {
  return (
    <>
      <Halo cx={250} cy={205} r={130} dur={10} />

      {/* Arcos: cada uno con su periodo, así la señal se lee saliendo. */}
      {[64, 100, 136].map((r, i) => (
        <ellipse
          key={r}
          cx={250}
          cy={205}
          rx={r}
          ry={r * 0.52}
          stroke="var(--color-brand-300)"
          strokeWidth="1.5"
          className="scene-halo"
          style={
            {
              '--dur': `${7 + i * 2}s`,
              '--delay': `${-i * 1.6}s`,
              '--pulse-min': 0.1,
              '--pulse-max': 0.45,
              '--pulse-scale': 1.06,
            } as React.CSSProperties
          }
        />
      ))}

      <Float dur={9} lift={8}>
        <Platform cx={250} cy={232} w={76} />
        {/* Burbuja entrante y respuesta en el acento. */}
        <rect x={190} y={150} width={76} height={26} rx={13} fill="#ffffff" opacity="0.92" />
        {[0, 1, 2].map((i) => (
          <circle
            key={i}
            cx={206 + i * 14}
            cy={163}
            r={3.5}
            fill="var(--color-brand-800)"
            opacity="0.5"
          />
        ))}
        <rect x={238} y={184} width={78} height={26} rx={13} fill="var(--color-brand-500)" />
      </Float>
    </>
  )
}

/* ── Blog: hojas apiladas ─────────────────────────────────────────────────
   Tres planos de texto desfasados. El de delante lleva las líneas legibles;
   los de atrás bajan opacidad, que es lo que crea la profundidad. */
function Blog() {
  return (
    <>
      <Halo cx={250} cy={190} r={128} dur={11} />

      <Float dur={15} delay={-4} lift={5}>
        <g opacity="0.42">
          <rect x={150} y={92} width={200} height={54} rx={8} fill="url(#hd-screen)" />
        </g>
      </Float>

      <Float dur={12} delay={-2} lift={6}>
        <g opacity="0.7">
          <rect x={132} y={124} width={236} height={62} rx={8} fill="url(#hd-screen)" />
        </g>
      </Float>

      <Float dur={9} lift={9}>
        <Platform cx={250} cy={258} w={106} />
        <rect x={116} y={162} width={268} height={92} rx={9} fill="url(#hd-screen)" />
        <rect
          x={116}
          y={162}
          width={268}
          height={92}
          rx={9}
          stroke="var(--color-brand-300)"
          strokeOpacity="0.38"
        />
        {/* Titular y párrafo: anchos irregulares, como texto real. */}
        <rect x={132} y={178} width={128} height={8} rx={4} fill="#ffffff" opacity="0.55" />
        {[212, 236, 178, 208].map((w, i) => (
          <rect
            key={i}
            x={132}
            y={200 + i * 12}
            width={w}
            height={4}
            rx={2}
            fill="#ffffff"
            opacity="0.2"
          />
        ))}
      </Float>
    </>
  )
}
