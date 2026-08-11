import { cn } from '@/lib/utils'

/**
 * ESCENA DEL HERO — plataformas de servicio conectadas.
 *
 * ── Qué replica de la referencia ──────────────────────────────────────────
 *
 * Voximplant compone su hero con ~31 SVG sueltos apilados en absoluto, animados
 * con `@keyframes` en bucle infinito sobre `transform` y `opacity`. Sin Lottie,
 * sin canvas, sin video, sin WebGL — verificado en su chunk
 * `464a55252379a3501946.js`, donde el componente `VoxMainPageAnimation` monta
 * capas con clases como `girl`, `code-tablet`, `comet` o `shadow`.
 *
 * Aquí se replica el MECANISMO —capas independientes con periodos distintos—
 * con geometría propia de Drakotic. Los cinco nodos son las cinco líneas
 * comerciales de PRODUCT.md, y el de desarrollo web es el mayor y el más
 * central porque es la línea destacada.
 *
 * ── Tres decisiones donde esto MEJORA a la referencia ─────────────────────
 *
 * 1. **Se pinta en el servidor.** La referencia monta su escena 1,5 s después
 *    de cargar (`setTimeout(() => twoSecondsAfterLoad = true, 1500)`) y mientras
 *    tanto enseña un spinner, porque son 90 KB de base64 en un chunk aparte.
 *    Esto es SVG inline de unos pocos KB: llega en el HTML, se pinta en el
 *    primer frame y no hay spinner, ni hidratación, ni salto de layout.
 *
 * 2. **No hay una segunda versión para móvil.** La referencia sirve un PNG
 *    distinto por debajo de 768px. Aquí es el mismo SVG: se recorta con el
 *    viewBox y solo se apagan las animaciones en CSS.
 *
 * 3. **Los periodos son primos entre sí** (7s, 9s, 11s, 13s, 17s). Con
 *    duraciones múltiplos, todas las capas coinciden en su punto alto cada
 *    pocos ciclos y la escena late al unísono — el tell de la animación barata.
 *
 * ── Por qué es decorativa ─────────────────────────────────────────────────
 *
 * `aria-hidden`: los cinco servicios ya están enunciados como texto y como
 * enlaces más abajo en la página. Un lector de pantalla que anunciara "plano
 * isométrico con cinco plataformas" añadiría ruido, no información.
 */

/** Geometría isométrica de una plataforma. `w` es la semianchura. */
type Node = {
  id: string
  /** Centro de la cara superior del rombo. */
  cx: number
  cy: number
  w: number
  /** Periodo de flotación, en segundos. Primos entre sí a propósito. */
  dur: number
  delay: number
  lift: number
}

/**
 * Los cinco nodos, en el orden comercial de PRODUCT.md.
 *
 * Las coordenadas están escritas a mano, no generadas. Una distribución
 * aleatoria produce agrupamientos feos, y con `Math.random()` el servidor y el
 * cliente renderizarían posiciones distintas.
 */
const NODES: Node[] = [
  { id: 'movil', cx: 205, cy: 356, w: 104, dur: 11, delay: -2, lift: 9 },
  { id: 'marketing', cx: 408, cy: 244, w: 92, dur: 13, delay: -5, lift: 7 },
  { id: 'web', cx: 612, cy: 418, w: 168, dur: 9, delay: 0, lift: 12 },
  { id: 'ia', cx: 836, cy: 278, w: 104, dur: 17, delay: -3, lift: 8 },
  { id: 'tour', cx: 1014, cy: 388, w: 96, dur: 7, delay: -1, lift: 10 },
]

/** Rutas entre plataformas, por id. */
const EDGES: [string, string][] = [
  ['movil', 'web'],
  ['marketing', 'web'],
  ['web', 'ia'],
  ['ia', 'tour'],
  ['marketing', 'ia'],
]

const BY_ID = Object.fromEntries(NODES.map((node) => [node.id, node]))

/** Proporción isométrica: la cara superior mide la mitad de alto que de ancho. */
const ISO = 0.5
/** Grosor del canto de la plataforma. */
const THICK = 13

function topFace({ cx, cy, w }: Node) {
  const h = w * ISO
  return `${cx},${cy - h} ${cx + w},${cy} ${cx},${cy + h} ${cx - w},${cy}`
}

function leftFace({ cx, cy, w }: Node) {
  const h = w * ISO
  return `${cx - w},${cy} ${cx},${cy + h} ${cx},${cy + h + THICK} ${cx - w},${cy + THICK}`
}

function rightFace({ cx, cy, w }: Node) {
  const h = w * ISO
  return `${cx + w},${cy} ${cx},${cy + h} ${cx},${cy + h + THICK} ${cx + w},${cy + THICK}`
}

export function HeroScene({ className }: { className?: string }) {
  return (
    /*
      El viewBox está RECORTADO al contenido real, no al lienzo con el que se
      dibujó. Los objetos más altos empiezan en y≈140 y la sombra más baja
      termina en y≈573; con el lienzo completo (0–660) quedaban 140px de cielo
      vacío arriba, que en la página se leían como un hueco muerto entre los
      botones y la escena, y además obligaban a la escena a encogerse para
      caber. Recortar aquí es gratis y la escena gana casi un 30% de tamaño.
    */
    <svg
      viewBox="0 130 1200 460"
      className={cn('scene-mount', className)}
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        {/* Cara superior: casi blanca, con una caída mínima hacia el fondo para
            que el plano no se lea como un recorte plano de papel. */}
        <linearGradient id="hs-top" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#dcd7ef" />
        </linearGradient>

        {/* Los dos cantos llevan valores distintos: es lo único que convierte
            tres polígonos en un volumen. Iguales, la pieza se aplana. */}
        <linearGradient id="hs-left" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a99edb" />
          <stop offset="1" stopColor="#7d70b4" />
        </linearGradient>
        <linearGradient id="hs-right" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8b7fc4" />
          <stop offset="1" stopColor="#61559a" />
        </linearGradient>

        {/* Pantallas y superficies de los objetos. */}
        <linearGradient id="hs-screen" x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0" stopColor="#1d1040" />
          <stop offset="1" stopColor="#2b1a5c" />
        </linearGradient>

        {/* El halo lleva una parada intermedia: con solo dos, el degradado
            radial cae linealmente y se lee como un disco con borde difuso en
            vez de como luz. La parada al 45% concentra el brillo en el centro. */}
        <radialGradient id="hs-halo">
          <stop offset="0" stopColor="var(--color-brand-300)" stopOpacity="0.75" />
          <stop offset="0.45" stopColor="var(--color-brand-400)" stopOpacity="0.28" />
          <stop offset="1" stopColor="var(--color-brand-500)" stopOpacity="0" />
        </radialGradient>

        <linearGradient id="hs-path" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="var(--color-brand-300)" stopOpacity="0.06" />
          <stop offset="0.5" stopColor="var(--color-brand-300)" stopOpacity="0.7" />
          <stop offset="1" stopColor="var(--color-brand-300)" stopOpacity="0.06" />
        </linearGradient>

        {/* Sombra proyectada sobre el plano. Es una elipse difusa, no un
            box-shadow: en isométrica la sombra debe seguir el eje del plano. */}
        <radialGradient id="hs-shadow">
          <stop offset="0" stopColor="#05010f" stopOpacity="0.5" />
          <stop offset="1" stopColor="#05010f" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* ── Plano en perspectiva ──────────────────────────────────────────
          La retícula se comprime hacia el horizonte. Es lo que da profundidad
          sin recurrir a 3D real, y le da a las plataformas un suelo sobre el
          que estar en vez de flotar en el vacío. */}
      <g stroke="var(--color-brand-300)" strokeOpacity="0.09">
        {Array.from({ length: 12 }, (_, i) => {
          const t = i / 11
          // Espaciado cuadrático: las líneas se juntan al fondo.
          const y = 300 + 360 * t * t
          return <line key={`h${i}`} x1="0" y1={y} x2="1200" y2={y} />
        })}
        {Array.from({ length: 15 }, (_, i) => {
          const t = i / 14
          // Convergen hacia un punto de fuga alto y centrado.
          return <line key={`v${i}`} x1={600 + (t - 0.5) * 420} y1="300" x2={t * 1200} y2="660" />
        })}
      </g>

      {/* ── Rutas entre plataformas ───────────────────────────────────────
          Punteadas y con desvanecido en los extremos: la conexión se insinúa,
          no se subraya. */}
      <g stroke="url(#hs-path)" strokeWidth="2" strokeDasharray="5 9" strokeLinecap="round">
        {EDGES.map(([a, b]) => {
          const from = BY_ID[a]
          const to = BY_ID[b]
          if (!from || !to) return null
          return (
            <line
              key={`${a}-${b}`}
              x1={from.cx}
              y1={from.cy}
              x2={to.cx}
              y2={to.cy}
            />
          )
        })}
      </g>

      {/* ── Nodos ─────────────────────────────────────────────────────────
          Se pintan de atrás hacia adelante (por `cy` ascendente) para que el
          solape isométrico sea correcto: lo que está más abajo en el plano está
          más cerca del observador y debe taparlo todo. */}
      {[...NODES]
        .sort((a, b) => a.cy - b.cy)
        .map((node) => (
          <NodePlatform key={node.id} node={node} />
        ))}

      {/* ── Luz viajando por dos rutas ────────────────────────────────────
          Solo dos. Si todas las rutas parpadean a la vez, la escena se lee como
          ruido en lugar de como un sistema conectado. */}
      <circle r="3" fill="#ffffff" className="node-pulse hs-travel-a" />
      <circle r="2.5" fill="var(--color-brand-300)" className="node-pulse hs-travel-b" />
    </svg>
  )
}

/**
 * Una plataforma con su objeto encima.
 *
 * El halo y la sombra quedan FUERA del grupo que flota: si flotaran con la
 * pieza, el conjunto se movería como una calcomanía. La sombra se queda
 * clavada en el plano y solo la plataforma sube — que es lo que hace legible el
 * movimiento como "está flotando" y no como "la cámara se mueve".
 */
function NodePlatform({ node }: { node: Node }) {
  const { cx, cy, w, dur, delay, lift } = node
  const h = w * ISO

  return (
    <g>
      {/* Sombra en el plano, anclada. */}
      <ellipse
        cx={cx}
        cy={cy + h + THICK + 16}
        rx={w * 0.92}
        ry={h * 0.5}
        fill="url(#hs-shadow)"
      />

      {/* Halo de marca. El violeta entra como LUZ, no como relleno plano. */}
      <ellipse
        cx={cx}
        cy={cy}
        rx={w * 1.5}
        ry={w * 0.9}
        fill="url(#hs-halo)"
        className="scene-halo"
        style={
          {
            '--dur': `${dur + 4}s`,
            '--delay': `${delay}s`,
            '--pulse-min': 0.32,
            '--pulse-max': 0.72,
            '--pulse-scale': 1.14,
          } as React.CSSProperties
        }
      />

      <g
        className="scene-layer"
        style={
          {
            '--dur': `${dur}s`,
            '--delay': `${delay}s`,
            '--lift': `${lift}px`,
          } as React.CSSProperties
        }
      >
        {/* Cantos primero, cara superior después: la cara tapa la costura. */}
        <polygon points={leftFace(node)} fill="url(#hs-left)" />
        <polygon points={rightFace(node)} fill="url(#hs-right)" />
        <polygon points={topFace(node)} fill="url(#hs-top)" />

        {/* Canto luminoso en la arista superior izquierda: una línea de 1px que
            capta luz. Es lo que hace que la pieza se lea como material. */}
        <polyline
          points={`${cx - w},${cy} ${cx},${cy - h} ${cx + w},${cy}`}
          stroke="#ffffff"
          strokeOpacity="0.9"
          strokeWidth="1"
          fill="none"
        />

        <NodeObject node={node} />
      </g>
    </g>
  )
}

/** El objeto que representa el servicio, apoyado sobre la cara superior. */
function NodeObject({ node }: { node: Node }) {
  const { id, cx, cy } = node
  // Los objetos se apoyan un poco por encima del centro de la cara superior,
  // que es donde cae la línea de horizonte del rombo.
  const y = cy - 8

  switch (id) {
    /* ── Desarrollo web: el nodo destacado ─────────────────────────────
       Es el mayor y el más central porque es la línea comercial principal.
       Un panel de navegador con código dentro. */
    case 'web':
      return (
        <g>
          <rect x={cx - 118} y={y - 150} width={236} height={150} rx={10} fill="url(#hs-screen)" />
          <rect
            x={cx - 118}
            y={y - 150}
            width={236}
            height={150}
            rx={10}
            stroke="var(--color-brand-300)"
            strokeOpacity="0.35"
          />
          {/* Barra de ventana */}
          <line
            x1={cx - 118}
            y1={y - 124}
            x2={cx + 118}
            y2={y - 124}
            stroke="var(--color-brand-300)"
            strokeOpacity="0.25"
          />
          {[0, 1, 2].map((i) => (
            <circle
              key={i}
              cx={cx - 104 + i * 13}
              cy={y - 137}
              r={3.5}
              fill="var(--color-brand-300)"
              opacity={0.45}
            />
          ))}
          {/* Líneas de código: anchos irregulares, como código real. Con todas
              del mismo largo se lee como un patrón, no como texto. */}
          {[128, 92, 156, 74, 138, 108].map((width, i) => (
            <rect
              key={i}
              x={cx - 100}
              y={y - 110 + i * 16}
              width={width}
              height={5}
              rx={2.5}
              fill="#ffffff"
              opacity={i % 3 === 0 ? 0.5 : 0.22}
            />
          ))}
          {/* Cursor parpadeante: el único elemento del panel que se mueve. */}
          <rect
            x={cx - 100 + 108}
            y={y - 30}
            width={6}
            height={5}
            rx={2}
            fill="var(--color-brand-300)"
            className="scene-blink"
            style={{ '--dur': '5s' } as React.CSSProperties}
          />

          {/* El dragón ya NO vive aquí. Estuvo posado en este canto y no
              funcionaba: por encima del panel solo hay 130 unidades de lienzo, así
              que a un tamaño legible el cuerpo quedaba cortado por el borde. Ahora
              es pieza de fondo del hero, en `HeroField`, donde tiene sitio para
              leerse. */}
        </g>
      )

    /* ── Aplicaciones móviles ─────────────────────────────────────────── */
    case 'movil':
      return (
        <g>
          <rect x={cx - 30} y={y - 108} width={60} height={108} rx={9} fill="url(#hs-screen)" />
          <rect
            x={cx - 30}
            y={y - 108}
            width={60}
            height={108}
            rx={9}
            stroke="var(--color-brand-300)"
            strokeOpacity="0.4"
          />
          {/* Isla del altavoz */}
          <rect x={cx - 8} y={y - 102} width={16} height={4} rx={2} fill="#ffffff" opacity="0.3" />
          {[0, 1, 2].map((i) => (
            <rect
              key={i}
              x={cx - 20}
              y={y - 86 + i * 13}
              width={i === 1 ? 26 : 40}
              height={5}
              rx={2.5}
              fill="#ffffff"
              opacity="0.28"
            />
          ))}
          {/* Botón de acción */}
          <rect
            x={cx - 20}
            y={y - 34}
            width={40}
            height={13}
            rx={6.5}
            fill="var(--color-brand-500)"
          />
        </g>
      )

    /* ── Automatización con IA: conversación de WhatsApp ──────────────── */
    case 'ia':
      return (
        /*
          La pila de burbujas se apoya cerca de la plataforma a propósito.

          Con la separación anterior el grupo entero quedaba por encima del
          vértice superior del rombo y se leía como tres pastillas flotando en
          el aire, sin relación con el nodo. Ahora la última burbuja invade la
          cara superior y las tres se leen como una conversación ANCLADA ahí.
        */
        <g>
          {/* Burbuja entrante */}
          <rect x={cx - 62} y={y - 90} width={78} height={26} rx={13} fill="#ffffff" opacity="0.92" />
          {/* Burbuja de respuesta del bot, en el acento */}
          <rect
            x={cx - 16}
            y={y - 58}
            width={82}
            height={26}
            rx={13}
            fill="var(--color-brand-500)"
          />
          {/* Tercera burbuja: la que aparece y desaparece. Es el evento que
              cuenta la historia — el bot responde solo. */}
          <rect
            x={cx - 62}
            y={y - 26}
            width={62}
            height={24}
            rx={12}
            fill="#ffffff"
            opacity="0.92"
            className="scene-blink"
            style={{ '--dur': '9s', '--delay': '-2s' } as React.CSSProperties}
          />
          {/* Tres puntos de "escribiendo" dentro de la burbuja entrante */}
          {[0, 1, 2].map((i) => (
            <circle
              key={i}
              cx={cx - 46 + i * 13}
              cy={y - 77}
              r={3.5}
              fill="var(--color-brand-800)"
              opacity="0.5"
            />
          ))}
        </g>
      )

    /* ── Marketing digital: panel de métricas ─────────────────────────── */
    case 'marketing':
      return (
        <g>
          <rect x={cx - 56} y={y - 96} width={112} height={96} rx={9} fill="url(#hs-screen)" />
          <rect
            x={cx - 56}
            y={y - 96}
            width={112}
            height={96}
            rx={9}
            stroke="var(--color-brand-300)"
            strokeOpacity="0.35"
          />
          {/* Barras. La última en el acento: es la que "crece". */}
          {[26, 42, 34, 58].map((barHeight, i) => (
            <rect
              key={i}
              x={cx - 40 + i * 22}
              y={y - 22 - barHeight}
              width={13}
              height={barHeight}
              rx={3}
              fill={i === 3 ? 'var(--color-brand-400)' : '#ffffff'}
              opacity={i === 3 ? 1 : 0.26}
            />
          ))}
          <line
            x1={cx - 44}
            y1={y - 18}
            x2={cx + 44}
            y2={y - 18}
            stroke="#ffffff"
            strokeOpacity="0.2"
          />
        </g>
      )

    /* ── Fotografía y video 360°: anillo de recorrido ─────────────────── */
    case 'tour':
      return (
        <g>
          {/* Dos elipses cruzadas leen como una órbita en perspectiva. */}
          <ellipse
            cx={cx}
            cy={y - 52}
            rx={52}
            ry={20}
            stroke="var(--color-brand-300)"
            strokeOpacity="0.55"
            strokeWidth="1.5"
          />
          <ellipse
            cx={cx}
            cy={y - 52}
            rx={20}
            ry={52}
            stroke="var(--color-brand-300)"
            strokeOpacity="0.28"
            strokeWidth="1.5"
          />
          {/*
            El cuerpo va en claro, no en `hs-screen`.

            Con el relleno oscuro —el mismo que usan las pantallas de los otros
            nodos— la cámara desaparecía: es la pieza más pequeña de la escena y
            un violeta profundo sobre el violeta profundo del hero no tiene
            contraste suficiente para leerse a esta escala. Las pantallas de los
            demás nodos sí funcionan en oscuro porque son grandes y llevan
            contenido claro dentro que las delimita.
          */}
          <rect x={cx - 18} y={y - 69} width={36} height={36} rx={9} fill="url(#hs-top)" />
          <circle cx={cx} cy={y - 51} r={10} fill="var(--color-brand-600)" />
          <circle cx={cx} cy={y - 51} r={4.5} fill="var(--color-brand-200)" />
          {/* Punto que recorre la órbita, en el extremo derecho del anillo. */}
          <circle
            cx={cx + 52}
            cy={y - 52}
            r={4}
            fill="#ffffff"
            className="scene-halo"
            style={
              { '--dur': '4s', '--pulse-min': 0.3, '--pulse-max': 1, '--pulse-scale': 1.4 } as React.CSSProperties
            }
          />
        </g>
      )

    default:
      return null
  }
}
