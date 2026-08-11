# Drakotic — Design System

Derivado de la identidad real de la marca, no inventado. Los colores núcleo se
extrajeron del CSS de producción de `drakotic.co` (`#6254e7` con 53 apariciones,
`#ff7426`, `#f0ac0e`, `#402978`).

## Dirección

**Alternancia claro/oscuro con cortes diagonales.** Referencia fijada por el
cliente: [voximplant.com](https://voximplant.com). Su acento `#662eff` es casi el
violeta de Drakotic (`#6254e7`), y su estructura es un cuerpo claro atravesado
por franjas oscuras que se cortan en diagonal.

La dirección está **pinneada**: no salió de una exploración de conceptos, la puso
el cliente. Lo que se toma es la **gramática estructural** —geometría de los
cortes, ritmo de secciones, escenario animado del hero, composición de las
secciones de producto—. No se toman activos, textos ni la paleta de la
referencia. El contenido es el de `PRODUCT.md`, verificado.

### Tema: lo decide el sistema, el visitante puede cambiarlo

`defaultTheme="system"` + `enableSystem` en `providers.tsx`, con interruptor en el
header. Quien llega sin preferencia guardada ve el tema de su sistema operativo.

`"system"` y **no** `"light"` como valor por defecto: next-themes solo sigue al
sistema cuando el tema almacenado es literalmente `"system"`, así que con
`"light"` un visitante nuevo con el sistema en oscuro habría recibido el sitio en
claro. Verificado en las cuatro combinaciones de tema guardado × esquema del
sistema, con cero desajustes de hidratación.

El interruptor usa `resolvedTheme`, no `theme`: con `"system"`, `theme` vale
literalmente `"system"` y no diría si lo que se ve es claro u oscuro.

**Hubo una etapa de oscuro fijo** (`forcedTheme="dark"`), y de ella queda un
aprendizaje que sigue vigente: `forcedTheme` ignora el almacenamiento y la
preferencia del sistema, así que es la única forma de imponer un tema a quien ya
había elegido otro. `defaultTheme` no basta para eso.

**Las franjas no dependen del tema.** `surface-invert` es violeta profundo en los
dos temas, así que el hero y las bandas se ven igual en claro y en oscuro; lo que
cambia es el cuerpo. En tema claro la alternancia es blanco contra violeta —el
contraste de la referencia—; en oscuro es negro casi puro contra violeta, más
contenida pero con el ritmo intacto.

### Ritmo de la portada

| # | Sección | Superficie | Borde inferior |
|---|---|---|---|
| 1 | Hero + escenario | Violeta profundo | `cut-hero` (dos pendientes) |
| 2 | Muro de clientes | Base | recto |
| 3 | Foco: desarrollo web | Base | recto |
| 4 | Foco: automatización con IA | **Violeta profundo** | `cut-bottom` |
| 5 | Vitrina de servicios | Base | recto |
| 6 | Portafolio | **Violeta profundo** | `cut-band` (arriba y abajo) |
| 7 | Ventajas | Base | recto |
| 8 | Testimonios | Base | recto |
| 9 | Preguntas frecuentes | Base | recto |
| 10 | Cierre / contacto | **Violeta profundo** | `wedge-top-left` |
| 11 | Footer | Base | — |

Lo que se percibe como ritmo **no es el corte**, es la alternancia entre borde
recto y borde inclinado. Si todas las secciones se recortaran, el efecto
desaparecería y solo quedaría ruido geométrico.

## Los dos mecanismos de corte

Este es el hallazgo central del análisis de la referencia, y hay **dos**
mecanismos distintos que hacen falta juntos.

### 1. `cut-*` — la sección se recorta

`clip-path` sobre la propia sección. La geometría no es una diagonal simple:

```css
/* ≥1200px */
clip-path: polygon(0 0, 100% 0, 100% 87%, 19% 100%, 0 92%);
```

El borde inferior tiene **dos pendientes con un quiebre** en el 19% del ancho:
baja de derecha a izquierda y desde ese vértice vuelve a subir. Eso es lo que
hace que se lea como un plano inclinado y no como un triángulo pegado — un
`skewY` no puede producirlo.

La geometría **cambia por breakpoint, y no por escala**: en móvil es una recta
suave (5%) y el quiebre solo aparece a partir de 992px. En un viewport estrecho
un vértice interior se lee como un defecto de render.

Se expresa en **porcentaje de la altura**, nunca en `rem`: así el ángulo se
mantiene proporcional cuando la sección crece con el contenido.

| Utilidad | Uso |
|---|---|
| `cut-hero` | Solo el hero. Dos pendientes, quiebre a la izquierda |
| `cut-bottom` / `cut-bottom-rev` | Caballo de batalla. La `-rev` alterna el sentido |
| `cut-band` | Franja intermedia: corte arriba y abajo, en el mismo sentido |
| `cut-top` | Solo cabecera |

`cut-band` lleva los dos ángulos en el **mismo** sentido, no en espejo: en espejo
daría un rombo, que es otra cosa.

### 2. La cuña: probada y descartada

La referencia usa un segundo mecanismo: apoyar sobre la sección **anterior** un
bloque del color de la siguiente, recortado en triángulo, para que el color trepe
en diagonal sin que ninguna sección pierda alto útil.

Se implementó y **se retiró**. El motivo es estructural, no de gusto: la cuña se
apoya encima de la sección de arriba por toda su altura —15rem en desktop—, así
que solo es correcta cuando justo ahí hay hueco garantizado. En el detalle de
portafolio tapó por completo las etiquetas del stack, que terminan pegadas al
borde de su sección. Y no se arregla con `z-index`: un elemento posicionado
siempre pinta sobre el contenido en flujo normal.

Un mecanismo cuya corrección depende de cuánto contenido tenga la sección vecina
es un bug esperando su turno. **`cut-top` da el mismo resultado visual y no puede
comerse contenido ajeno.** Es el que se usa en los dos cierres de página.

## El escenario del hero

Composición centrada: titular, subtítulo y CTAs centrados, y la escena a **todo
el ancho debajo**, sin caja ni marco.

Sustituye a la composición anterior de dos columnas (texto izquierda / foto
sangrando por la derecha). El motivo fue medible: el titular vivía en una columna
del 48% y a partir de cinco palabras rompía en cuatro líneas, empujando el CTA
fuera del primer viewport.

### Cómo está hecha la animación

Analizado del chunk de producción de la referencia
(`464a55252379a3501946.js`, componente `VoxMainPageAnimation`): son **~31 SVG
sueltos** apilados en absoluto y animados con `@keyframes` en bucle infinito
sobre `transform` y `opacity`. **Sin Lottie, sin canvas, sin video, sin WebGL.**

> Corrección al `refs/brief-ilustracion-hero.md` original, que afirmaba que la
> ilustración de la referencia era estática. No lo es: esa conclusión salió de
> mirar la versión móvil, que sí es un PNG.

`src/components/ui/hero-scene.tsx` replica el **mecanismo** con geometría propia:
cinco plataformas isométricas, una por línea comercial de `PRODUCT.md`, con la de
desarrollo web como la mayor y más central porque es la línea destacada.

**Tres puntos donde esto supera a la referencia:**

1. **Se pinta en el servidor.** La referencia monta su escena 1,5 s después de
   cargar y enseña un spinner mientras tanto, porque son 90 KB de base64 en un
   chunk aparte. Esto es SVG inline de unos pocos KB: llega en el HTML, se pinta
   en el primer frame, y no hay spinner ni hidratación ni CLS.
2. **No hay una segunda versión para móvil.** La referencia sirve un PNG distinto
   por debajo de 768px. Aquí es el mismo SVG; solo se apagan las animaciones.
3. **Los periodos son primos entre sí** (7s, 9s, 11s, 13s, 17s). Con duraciones
   múltiplos, todas las capas coinciden en su punto alto cada pocos ciclos y la
   escena late al unísono — el tell de la animación barata.

### Reglas de la escena

- Tres keyframes parametrizados por custom properties (`scene-float`,
  `scene-pulse`, `scene-blink`) cubren las 14 capas. Una regla por efecto, no una
  por elemento.
- El `viewBox` está **recortado al contenido real** (`0 130 1200 460`), no al
  lienzo de dibujo. Con el lienzo completo quedaban 140px de cielo vacío que en
  la página se leían como un hueco muerto bajo los botones.
- La sombra y el halo quedan **fuera** del grupo que flota. Si flotaran con la
  pieza, el conjunto se movería como una calcomanía en vez de leerse como algo
  que está flotando.
- Los objetos pequeños van en relleno **claro**. Un violeta profundo sobre el
  violeta profundo del hero no tiene contraste a esa escala: la cámara 360 era
  invisible hasta que su cuerpo pasó a claro.
- Por debajo de 768px la escena **no se anima**: un bucle de 14 capas en un
  teléfono gasta batería en algo que además queda medio recortado.

### Cuando llegue la ilustración encargada

El bloque de hero tiene un campo **Escenario** con dos valores: escena dibujada
(por defecto) e imagen subida. Subir la ilustración, cambiar el selector y
seleccionarla. Sin tocar código — es el contrato del brief.

La ilustración debe llegar **por capas** (SVG, un archivo por pieza móvil, mismo
`viewBox`), no como un WebP aplanado: con un archivo único lo máximo posible es
la entrada, no las piezas moviéndose de forma independiente.

## Qué NO se copió de la referencia

Decisiones deliberadas donde la referencia se aparta del piso de calidad:

1. **La `annotation` sobre cada titular.** Es un eyebrow. Prohibición absoluta,
   sin excepción de brief. El titular carga su propio peso y la posición de la
   sección ya la categoriza.
2. **El montaje diferido con spinner.** Resuelve un problema que aquí no existe.
3. **El activo distinto para móvil.** Duplica el mantenimiento.
4. **Los siete gradientes de marca** (`--gradient-1` … `--gradient-7`). Un solo
   acento.

## Color

Un solo acento: el violeta de marca. El ember del dragón **no** es un segundo
acento.

| Token | Valor | Uso |
|---|---|---|
| `brand-500` | `#6254e7` | Color núcleo. Fondo de botones primarios con texto blanco |
| `brand-300` | `#9289f1` | El **único** violeta válido como texto sobre fondo oscuro |
| `brand-600` | `#4f3fd4` | Texto de acento en light mode |
| `brand-800` | `#402978` | Fondos profundos, gradientes |
| `ember-500` | `#ff7426` | Solo marca + **un** momento por página |
| `gold-500` | `#f0ac0e` | Solo dentro del logotipo |

Los neutrales (`ink-*`) llevan undertone violeta a propósito, para que la paleta
sea una sola familia en lugar de "gris frío con violeta encima".

### Contraste verificado

| Combinación | Ratio | WCAG |
|---|---|---|
| Blanco sobre `brand-500` | 5.30:1 | AA ✓ |
| `brand-300` sobre `ink-1000` | 6.63:1 | AA ✓ |
| `brand-500` sobre `ink-1000` | 3.75:1 | ✗ **prohibido como texto** |
| `brand-600` sobre blanco | 6.80:1 | AA ✓ |
| `ink-800` sobre blanco | 14.3:1 | AAA ✓ |
| `ink-600` sobre blanco | 7.6:1 | AAA ✓ |
| `ink-500` sobre blanco | 5.1:1 | AA ✓ |

Regla dura: los componentes consumen **solo** tokens semánticos
(`--text-secondary`, `--accent-text`, `--surface-raised`). Nunca `ink-900`
directo. Eso es lo que hace que el switch de tema sea total y no parcial.

### `surface-invert`

Las secciones oscuras se declaran con `surface-invert`, que redefine los mismos
tokens semánticos que consume todo componente. Por eso una tarjeta o un botón
colocados dentro se adaptan sin una sola clase condicional.

Con el tema oscuro fijo, `surface-invert` ya no invierte de claro a oscuro: pasa
del negro casi puro de la base al violeta profundo. Sigue siendo el mecanismo que
marca las franjas, y sigue funcionando sin clases condicionales porque redefine
los tokens, no los colores de cada componente.

Dos aprendizajes que costaron un bug cada uno:

- El header fijo debe heredar `surface-invert` mientras está sobre el hero, y
  `main` **no** puede llevar `padding-top` — con él, la barra quedaba sobre el
  fondo blanco con texto invertido y fallaba contraste.
- `dark-only` / `light-only` siguen a la **superficie**, no al tema de la página.

## Tipografía

| Rol | Familia | Notas |
|---|---|---|
| Display | **Sora** 500/600/700 | Geométrica y técnica. Evita el clon de Vercel |
| Cuerpo / UI | **Geist** 400/500/600 | Legible en tamaños pequeños |
| Micro-labels, métricas | **Geist** con `tracking-[0.16em]` uppercase y cifras tabulares | Dos familias, no tres |
| `<code>` en artículos | Mono del sistema (`ui-monospace`) | 0 KB |

Había una tercera familia (Geist Mono) para las micro-etiquetas. Eran 23 KB y una
petición más en la ruta crítica por una diferencia imperceptible a 11 px.

Escala fluida con `clamp()`, sin saltos entre breakpoints. El titular del hero usa
`text-display-xl` (hasta 5rem) porque en la composición centrada dispone del
ancho completo; en columna estrecha estaría prohibido.

- Cuerpo con `max-w-[65ch]`.
- Títulos con `text-wrap: balance`, párrafos con `text-wrap: pretty`.
- El énfasis dentro de un titular se hace con **italic o bold de la misma
  familia** (`voice-alt`), nunca con degradado ni con otra tipografía.

## Forma

- Botones → **pill** (`rounded-full`)
- Cards y paneles → **16px** (`rounded-card`) / 20px paneles grandes
- Inputs → **10px** (`rounded-input`)
- Badges → pill

Nada fuera de esta regla.

## Sombras

Siempre tintadas al hue del fondo (`rgb(26 18 54 / …)`), nunca negro puro.
`--shadow-brand` es la única sombra coloreada y se reserva para el CTA primario.

## Espaciado

- `container-page`: max-width 84rem con padding progresivo 1.25 → 2 → 2.5rem
- `section-y`: 4.5rem móvil → 7rem tablet → 8.5rem desktop
- Las secciones con corte añaden padding extra: la diagonal se come alto real

## Glass

`backdrop-filter: blur(16px) saturate(180%)` + borde 1px + `inset 0 1px 0` de
highlight. Con fallback sólido bajo `prefers-reduced-transparency`.

Se usa **solo** en: header sticky, mobile menu y overlays de modal. No en cards.

## Motion

**Reglas de craft**

- Solo `transform` y `opacity` para las entradas
- Entradas ease-out, salidas ease-in a ~60% de la duración
- Desplazamientos de 16–24px, nunca 60
- Stagger de 0.06s, delay acumulado máximo ~400ms
- `prefers-reduced-motion` cortado en CSS **y** en JS
- Contenido visible con `@media (scripting: none)` y al imprimir

**Dónde va cada cosa.** No es estético, salió de medir con Lighthouse en móvil.

| Zona | Herramienta | Motivo |
|---|---|---|
| Escena del hero | `@keyframes` CSS, SVG en servidor | Se pinta en el primer frame, sin JS |
| Primer viewport | `CssReveal`, CSS puro | Con Motion el hero quedaba invisible hasta hidratar: LCP 4.9 s |
| **El titular del hero no se anima** | — | Es el LCP y el mensaje principal |
| Debajo del pliegue | `Reveal` / `Stagger` — IntersectionObserver + CSS | ~25 instancias por página |
| Acordeón | `<details>` nativo | 0 KB, teclado y ARIA de fábrica |
| Header, menú móvil | Transiciones CSS | Está en todas las páginas |
| Marquesina | Animación CSS | Un bucle en el hilo principal gasta batería |
| **Framer Motion** | `Counter`, `AnnouncementBar`, formulario | Interpolación numérica y altura automática |

Regla práctica: **si son dos estados y una curva, es CSS. Si hay que interpolar un
valor o coordinar entrada y salida, es Motion.**

**El momento autorizado.** `hero-reveal` (barrido con `clip-path` + desenfoque que
se disipa) se aplica a la ilustración del hero cuando viene del CMS. La escena en
SVG usa `scene-mount` en su lugar: barrer una pieza que además está flotando por
dentro serían dos gestos peleándose.

## Reglas de composición anti-slop

1. **Hero**: titular ≤2 líneas, subtexto ≤20 palabras, CTAs. Sin logo wall, sin
   trust-strip, sin teaser de precios dentro del hero.
2. **Eyebrows**: prohibición absoluta. Ningún brief la recupera, la referencia
   fijada tampoco.
3. **Zigzag**: máximo 2 secciones consecutivas de `texto + imagen`. Los focos de
   servicio alternan lado con `reverse` para no encadenar tres iguales.
4. **Repetición de layout**: cada familia de layout aparece una sola vez por
   página. Mínimo 4 familias distintas en una landing de 8 secciones.
5. **Marquee**: máximo 1 por página.
6. **Bento**: exactamente tantas celdas como contenido haya. Sin celdas vacías.
   Con cinco servicios eso obliga a 6 columnas, no a 3: celda grande 4×2, dos
   apiladas de 2, y dos de 3 cerrando abajo. En 3 columnas la fila inferior
   quedaba a medias. La celda grande pinta la **escena animada** del servicio
   (`SERVICE_SCENE`), no su fotografía: es la pieza con más peso visual de la
   sección y así es también la única que se mueve. La escena se dibuja con
   materiales claros, así que su recuadro lleva `surface-invert` para conservar
   fondo oscuro incluso dentro de una tarjeta clara.
7. **CTAs**: una etiqueta por intención en todo el sitio (`src/lib/site.ts`).
   7b. **Escenas de fondo**: la opacidad va en un `<div>` envoltorio, nunca en
   `HeaderScene`/`HeroScene`/`FlowScene`. Su `<svg>` raíz lleva `scene-mount`,
   que anima `opacity`, y una animación gana sobre la propiedad declarada: la
   clase se ignora en silencio y la escena sale a plena opacidad. Textura de
   fondo = 0.06–0.08, y nunca sobre contenido de texto.
   7c. **Escena sobre superficie clara**: las escenas están dibujadas con
   materiales claros y sueltas sobre tono claro desaparecen. No se rehace su
   paleta: se les da fondo propio con `surface-invert` dentro del marco. Es lo que
   permite que el foco «Tu sitio web publicado en menos de un mes» (tono claro) y
   la celda grande del bento usen las mismas escenas.
   7d. **Una escena por sección, y un tema por sección**: dos veces el mismo
   dibujo en una página se nota, y dos veces la misma idea también. En la portada:
   `web` es la celda grande del bento, `metrics` el foco de sitio web, `mobile` el
   foco de IA Teté (y no `contact`, porque la sección de flujo justo encima ya
   dramatiza la conversación), `services` la textura de ventajas.
8. **Sin fake screenshots**: nada que finja ser una captura de un producto real.
   La prohibición es sobre el **engaño**, no sobre el dibujo. Una escena
   isométrica —plataformas flotando, materiales imposibles, sin texto legible— se
   lee inequívocamente como ilustración y sí se permite; una caja con barra de
   navegador y datos inventados que pasa por captura, no. Regla práctica: si
   alguien podría creer que está viendo el software funcionando, sobra.

   Donde el engaño cambiaría una decisión de compra, sigue rigiendo «material
   real o nada» sin excepción: portadas de portafolio, cifras de resultados,
   testimonios y logos de cliente.

   Corolario: una **imagen de archivo genérica es peor que una escena dibujada**.
   No aporta información y aparenta ser trabajo propio. Por eso salieron
   `Camaleon-travel.png` e `ia-tete.png` de los dos focos de la portada, y la
   fotografía de la celda grande del bento. Toda escena debe ser conmutable desde
   el CMS (campo «Escena animada» en el foco), para que una captura real la
   sustituya sin tocar código.
9. **Sin barras de skill al 100%.**
10. **Sin números inventados.** Toda métrica visible viene del CMS o se marca
    como ejemplo.
