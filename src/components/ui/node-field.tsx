/**
 * Escena de infraestructura conectada.
 *
 * Es la traducción en SVG del lenguaje visual de Voximplant: nodos flotando en
 * un plano en perspectiva, unidos por líneas punteadas, con puntos de luz
 * recorriendo las rutas.
 *
 * ── Qué es y qué no es ────────────────────────────────────────────────────
 *
 * Voximplant usa una **ilustración isométrica 3D** con plataformas volumétricas y
 * figuras humanas. Eso es un activo de ilustración producido aparte, no algo que
 * se pueda escribir en código. Esto construye el mismo *idioma* —infraestructura
 * distribuida y conectada— con geometría: planos en perspectiva, nodos, rutas y
 * luz viajando por ellas. Se parece en el concepto, no en el volumen.
 *
 * Cuando exista la ilustración real, sustituye a este componente sin tocar nada
 * más: ocupa el mismo hueco.
 *
 * ── Decisiones técnicas ───────────────────────────────────────────────────
 *
 * - SVG inline y no imagen: hereda los tokens de color, así que se adapta a la
 *   superficie donde se coloque sin exportar dos versiones.
 * - La animación de los puntos va en CSS con `offset-path`, no en JS: el
 *   compositor la resuelve y no toca el hilo principal.
 * - `aria-hidden`: es decorativa. Un lector de pantalla no gana nada
 *   describiendo una retícula.
 * - Las coordenadas están escritas a mano, no generadas: una distribución
 *   aleatoria produce agrupamientos feos, y con `Math.random()` el SSR y el
 *   cliente renderizarían posiciones distintas.
 */

/** Nodos del plano. `s` = escala del nodo, `l` = nivel de luz. */
const NODES = [
  { x: 140, y: 300, s: 1, l: 0.5 },
  { x: 300, y: 232, s: 0.7, l: 0.3 },
  { x: 400, y: 355, s: 1.35, l: 1 },
  { x: 560, y: 262, s: 0.8, l: 0.45 },
  { x: 660, y: 366, s: 1.05, l: 0.65 },
  { x: 232, y: 420, s: 0.62, l: 0.28 },
  { x: 520, y: 440, s: 0.72, l: 0.35 },
] as const

/** Rutas entre nodos, por índice. */
const EDGES: [number, number][] = [
  [0, 2],
  [1, 2],
  [2, 3],
  [2, 4],
  [0, 5],
  [2, 6],
  [4, 3],
  [6, 4],
]

export function NodeField({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 800 540"
      className={className}
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        {/* Desvanecido de las rutas hacia los bordes, para que la escena no
            termine en un corte seco. */}
        <linearGradient id="nf-edge" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="var(--color-brand-300)" stopOpacity="0.06" />
          <stop offset="0.5" stopColor="var(--color-brand-300)" stopOpacity="0.4" />
          <stop offset="1" stopColor="var(--color-brand-300)" stopOpacity="0.06" />
        </linearGradient>

        <radialGradient id="nf-glow">
          <stop offset="0" stopColor="var(--color-brand-300)" stopOpacity="0.5" />
          <stop offset="1" stopColor="var(--color-brand-300)" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="nf-core">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="0.55" stopColor="var(--color-brand-300)" stopOpacity="0.85" />
          <stop offset="1" stopColor="var(--color-brand-500)" stopOpacity="0.5" />
        </radialGradient>
      </defs>

      {/* Plano en perspectiva: la retícula se comprime hacia el horizonte, que es
          lo que crea la sensación de profundidad sin usar 3D real. */}
      <g stroke="var(--color-brand-300)" strokeOpacity="0.1">
        {Array.from({ length: 11 }, (_, i) => {
          // Espaciado no lineal: las líneas se juntan al fondo.
          const t = i / 10
          const y = 200 + 340 * t * t
          return <line key={`h${i}`} x1="0" y1={y} x2="800" y2={y} />
        })}
        {Array.from({ length: 13 }, (_, i) => {
          const t = i / 12
          // Convergen hacia un punto de fuga alto y centrado.
          return <line key={`v${i}`} x1={400 + (t - 0.5) * 300} y1="200" x2={t * 800} y2="540" />
        })}
      </g>

      {/* Rutas entre nodos */}
      <g stroke="url(#nf-edge)" strokeWidth="1.25" strokeDasharray="3 6">
        {EDGES.map(([a, b], i) => {
          const from = NODES[a]
          const to = NODES[b]
          if (!from || !to) return null
          return <line key={i} x1={from.x} y1={from.y} x2={to.x} y2={to.y} />
        })}
      </g>

      {/* Nodos: halo, disco y núcleo */}
      {NODES.map((node, i) => (
        <g key={i}>
          <circle cx={node.x} cy={node.y} r={34 * node.s} fill="url(#nf-glow)" opacity={node.l} />
          <ellipse
            cx={node.x}
            cy={node.y}
            rx={17 * node.s}
            ry={7 * node.s}
            fill="var(--surface-overlay)"
            stroke="var(--color-brand-300)"
            strokeOpacity={0.28 + node.l * 0.3}
            strokeWidth="1"
          />
          <circle cx={node.x} cy={node.y - 3} r={4.2 * node.s} fill="url(#nf-core)" />
        </g>
      ))}

      {/* Luz viajando por dos rutas. Solo dos: si todas las rutas parpadean, la
          escena se lee como ruido en lugar de como sistema. */}
      <circle r="2.6" fill="#ffffff" className="node-pulse node-pulse-a" />
      <circle r="2.2" fill="var(--color-brand-300)" className="node-pulse node-pulse-b" />
    </svg>
  )
}
