import { cn } from '@/lib/utils'

/**
 * ESCENA DE FLUJO — la automatización de IA Teté, dramatizada.
 *
 * ── Por qué existe ────────────────────────────────────────────────────────
 *
 * La referencia llena sus secciones post-hero con maquetas del tamaño de media
 * pantalla que sangran por el borde derecho, todas animadas. Eso es lo que hace
 * que su página se sienta viva y no una pila de bloques de texto.
 *
 * No se pueden copiar dos cosas de ahí: sus capturas son de su producto real, y
 * DESIGN.md prohíbe fabricar capturas falsas con divs. Lo que sí es honesto es
 * dramatizar un mecanismo propio, y Drakotic tiene uno: IA Teté atiende por
 * WhatsApp, cotiza y agenda sin intervención humana. Eso está en PRODUCT.md.
 *
 * Aquí se muestra ese flujo funcionando: entra un mensaje, el asistente
 * responde, sale una cotización, queda la cita en el calendario.
 *
 * ── Cómo se anima ─────────────────────────────────────────────────────────
 *
 * Reutiliza el vocabulario que ya existe en la escena del hero —`scene-layer`
 * para flotar, `scene-halo` para latir, `scene-blink` para eventos puntuales y
 * `node-pulse` con `offset-path` para la luz que viaja por las rutas—. Ni un
 * keyframe nuevo.
 *
 * Los retardos de los `scene-blink` están escalonados a propósito (0s, 2s, 4s,
 * 6s sobre ciclos de 8s) para que se lean como una SECUENCIA y no como cuatro
 * cosas parpadeando a la vez. Ese orden es lo que cuenta la historia.
 *
 * Decorativa: `aria-hidden`. El flujo se explica en el texto de la sección.
 */

/** Un evento que aparece y se mantiene, escalonado dentro del ciclo común. */
function Paso({
  children,
  delay,
}: {
  children: React.ReactNode
  delay: number
}) {
  return (
    <g
      className="scene-blink"
      style={{ '--dur': '8s', '--delay': `${delay}s` } as React.CSSProperties}
    >
      {children}
    </g>
  )
}

export function FlowScene({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 900 430"
      className={cn('scene-mount', className)}
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="fs-panel" x1="0" y1="0" x2="0.5" y2="1">
          <stop offset="0" stopColor="#1d1040" />
          <stop offset="1" stopColor="#2b1a5c" />
        </linearGradient>
        <linearGradient id="fs-light" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#ddd8f0" />
        </linearGradient>
        <radialGradient id="fs-halo">
          <stop offset="0" stopColor="var(--color-brand-300)" stopOpacity="0.75" />
          <stop offset="0.45" stopColor="var(--color-brand-400)" stopOpacity="0.26" />
          <stop offset="1" stopColor="var(--color-brand-500)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="fs-path" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="var(--color-brand-300)" stopOpacity="0.08" />
          <stop offset="0.5" stopColor="var(--color-brand-300)" stopOpacity="0.65" />
          <stop offset="1" stopColor="var(--color-brand-300)" stopOpacity="0.08" />
        </linearGradient>
      </defs>

      {/* Rutas entre las tres estaciones. Punteadas: la conexión se insinúa. */}
      <g stroke="url(#fs-path)" strokeWidth="2" strokeDasharray="5 9" strokeLinecap="round">
        <line x1="215" y1="215" x2="405" y2="215" />
        <line x1="525" y1="215" x2="700" y2="215" />
      </g>

      {/* Luz viajando por las dos rutas, desfasada: refuerza la dirección. */}
      <circle r="4" fill="#ffffff" className="node-pulse fs-travel-a" />
      <circle r="3.5" fill="var(--color-brand-300)" className="node-pulse fs-travel-b" />

      {/* ── 1 · El teléfono: entra la consulta ─────────────────────────── */}
      <g
        className="scene-layer"
        style={{ '--dur': '11s', '--lift': '9px' } as React.CSSProperties}
      >
        <rect x="70" y="96" width="146" height="238" rx="20" fill="url(#fs-panel)" />
        <rect
          x="70"
          y="96"
          width="146"
          height="238"
          rx="20"
          stroke="var(--color-brand-300)"
          strokeOpacity="0.4"
        />
        <rect x="122" y="106" width="42" height="6" rx="3" fill="#ffffff" opacity="0.28" />

        {/* Mensaje del cliente. */}
        <Paso delay={0}>
          <rect x="84" y="130" width="98" height="30" rx="15" fill="#ffffff" opacity="0.92" />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={102 + i * 14} cy={145} r={3.6} fill="var(--color-brand-800)" opacity="0.55" />
          ))}
        </Paso>

        {/* Respuesta del asistente, en el acento. */}
        <Paso delay={2}>
          <rect x="104" y="172" width="98" height="30" rx="15" fill="var(--color-brand-500)" />
        </Paso>

        {/* Cotización: bloque con dos líneas y una cifra. */}
        <Paso delay={4}>
          <rect x="84" y="214" width="112" height="46" rx="12" fill="#ffffff" opacity="0.92" />
          <rect x="94" y="224" width="62" height="5" rx="2.5" fill="var(--color-brand-800)" opacity="0.5" />
          <rect x="94" y="236" width="44" height="5" rx="2.5" fill="var(--color-brand-800)" opacity="0.3" />
          <rect x="94" y="248" width="34" height="6" rx="3" fill="var(--color-brand-600)" />
        </Paso>

        {/* Confirmación. */}
        <Paso delay={6}>
          <rect x="104" y="272" width="98" height="28" rx="14" fill="var(--color-brand-500)" />
        </Paso>
      </g>

      {/* ── 2 · El asistente: el nodo que decide ──────────────────────── */}
      <g>
        <ellipse
          cx="465"
          cy="215"
          rx="126"
          ry="112"
          fill="url(#fs-halo)"
          className="scene-halo"
          style={
            {
              '--dur': '7s',
              '--pulse-min': 0.3,
              '--pulse-max': 0.68,
              '--pulse-scale': 1.12,
            } as React.CSSProperties
          }
        />

        <g
          className="scene-layer"
          style={{ '--dur': '9s', '--lift': '12px' } as React.CSSProperties}
        >
          {/* Hexágono: la única forma de la escena que no es un rectángulo, para
              que el nodo que decide se distinga de las dos estaciones. */}
          <polygon
            points="465,142 528,178 528,252 465,288 402,252 402,178"
            fill="url(#fs-light)"
          />
          <polyline
            points="402,178 465,142 528,178"
            stroke="#ffffff"
            strokeOpacity="0.9"
            strokeWidth="1"
            fill="none"
          />

          {/* Núcleo con los dos ojos ember: la marca dentro del mecanismo. */}
          <rect x="432" y="186" width="66" height="58" rx="12" fill="url(#fs-panel)" />
          {[-1, 1].map((f) => (
            <circle
              key={f}
              cx={465 + f * 14}
              cy={207}
              r={5}
              fill="var(--color-ember-500)"
              className="scene-halo"
              style={
                {
                  '--dur': '6s',
                  '--pulse-min': 0.72,
                  '--pulse-max': 1,
                  '--pulse-scale': 1.15,
                } as React.CSSProperties
              }
            />
          ))}
          {/* Boca: tres barras que se encienden por turnos, como procesando. */}
          {[0, 1, 2].map((i) => (
            <rect
              key={i}
              x={445 + i * 13}
              y={224}
              width={7}
              height={9}
              rx={2}
              fill="var(--color-brand-300)"
              className="scene-blink"
              style={{ '--dur': '3s', '--delay': `${-i * 0.6}s` } as React.CSSProperties}
            />
          ))}
        </g>
      </g>

      {/* ── 3 · El calendario: queda la cita ──────────────────────────── */}
      <g
        className="scene-layer"
        style={{ '--dur': '13s', '--delay': '-4s', '--lift': '8px' } as React.CSSProperties}
      >
        <rect x="700" y="126" width="176" height="180" rx="14" fill="url(#fs-panel)" />
        <rect
          x="700"
          y="126"
          width="176"
          height="180"
          rx="14"
          stroke="var(--color-brand-300)"
          strokeOpacity="0.4"
        />
        {/* Cabecera del calendario. */}
        <line x1="700" y1="156" x2="876" y2="156" stroke="var(--color-brand-300)" strokeOpacity="0.28" />
        <rect x="714" y="137" width="52" height="7" rx="3.5" fill="#ffffff" opacity="0.5" />

        {/* Rejilla de días. */}
        {Array.from({ length: 20 }, (_, i) => {
          const col = i % 5
          const row = Math.floor(i / 5)
          return (
            <rect
              key={i}
              x={716 + col * 31}
              y={170 + row * 30}
              width={22}
              height={22}
              rx={5}
              fill="#ffffff"
              opacity="0.12"
            />
          )
        })}

        {/* El día reservado: aparece al final de la secuencia, cerrando la
            historia — la cita queda puesta. */}
        <Paso delay={6}>
          <rect x={809} y={230} width={22} height={22} rx={5} fill="var(--color-brand-500)" />
          <polyline
            points="814,241 819,246 827,236"
            stroke="#ffffff"
            strokeWidth="2.4"
            fill="none"
            strokeLinecap="round"
          />
        </Paso>
      </g>
    </svg>
  )
}
