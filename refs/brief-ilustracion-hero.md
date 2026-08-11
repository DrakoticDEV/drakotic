# Brief — Ilustración principal del hero

Documento para enviar a quien produzca la ilustración. Referencia visual:
[voximplant.com](https://voximplant.com) (captura en `refs/vox.png`).

---

## Formato del archivo

**Se entrega POR CAPAS, no como una imagen plana.**

| | |
|---|---|
| **Formato** | **SVG**, un archivo por capa |
| **Lienzo** | Mismo `viewBox` en todas las capas, para que apilen sin recolocar nada |
| **Entrega** | 1 capa base (plataformas, suelo, sombras fijas) + **8–14 capas móviles** |
| **Nombres** | Semánticos, kebab-case: `plataforma-web`, `pantalla-codigo`, `chat-burbuja-1`, `halo-nodo-central` |
| **Fondo** | **Transparente — obligatorio**, en todas las capas |

Cada capa móvil debe tener sentido por separado: si se anima el halo de un nodo,
el halo va en su propio archivo, aparte del nodo.

### Por qué por capas y no un WebP

Corrige lo que decía la versión anterior de este documento.

La ilustración de la referencia **no es estática**. Verificado en su código de
producción (chunk `464a55252379a3501946.js`, componente `VoxMainPageAnimation`):
son unos 31 SVG sueltos apilados y animados con `@keyframes` de CSS en bucle
infinito. Lo que sí es cierto es que **no usa video, ni GIF, ni Lottie, ni
canvas** — la conclusión anterior de que era estática salió de mirar la versión
móvil, que efectivamente es un PNG.

Con un archivo único y aplanado lo máximo posible es la entrada (aparecer,
escalar, barrer) y un flotado del conjunto entero. Las piezas no pueden moverse
de forma independiente, que es justo lo que hace que la escena esté viva.

### Alternativa si solo hay un render 3D

Capa base + **5–6 recortes PNG con alfa** de los elementos que se mueven. Menos
fino, funciona igual.

### Lo que sigue sin servir

- **GIF** → máximo 256 colores. Un render con degradados suaves sale a bandas, y
  pesa 5–10 veces más.
- **Video / MP4 / WebM** → es el elemento principal del hero y arruina la
  métrica de carga. Además necesitaría una imagen de póster de todas formas.

### Por qué el fondo transparente es crítico

La imagen se apoya sobre el violeta profundo `#14082e` del hero. Si llega con
fondo blanco o con el violeta "quemado" dentro del archivo, se verá un
rectángulo recortado en lugar de una escena integrada.

---

## Qué ilustrar

> Escena isométrica. Plataformas blancas redondeadas flotando a distintas
> alturas, conectadas entre sí por líneas de puntos. Sobre cada plataforma, un
> elemento que representa un servicio. Personajes pequeños y estilizados
> interactuando con ellos. Paleta blanca y gris claro con acentos en violeta.
> Iluminación suave y sombras difusas. Uno o dos elementos con brillo
> translúcido violeta. Fondo transparente.

### Los cinco nodos

Son exactamente los cinco servicios de Drakotic:

| Nodo | Elemento sobre la plataforma |
|---|---|
| Desarrollo web | Pantalla con código o una web en construcción |
| Aplicaciones móviles | Un móvil con una app abierta |
| Automatización con IA | Móvil con una conversación de WhatsApp + un bot |
| Marketing digital | Panel con métricas o piezas gráficas |
| Fotografía y video 360° | Cámara 360° o un recorrido virtual |

El nodo de **desarrollo web** debe ser el más grande o el más central: es la
línea comercial destacada.

### Paleta

| Uso | Color |
|---|---|
| Plataformas y superficies | Blanco y gris muy claro |
| Acento principal | `#6254e7` |
| Acento claro / brillos | `#9289f1` |
| Detalle cálido (usar poco) | `#ff7426` |

El violeta debe aparecer como **luz** (brillos, halos, líneas) más que como
relleno plano de superficies grandes.

### Composición

- Formato horizontal, elementos repartidos por todo el ancho.
- **El sujeto principal hacia la derecha del encuadre**: en el sitio, la imagen
  ocupa la mitad derecha del hero y el borde izquierdo se funde con el fondo.
- Dejar aire alrededor: la escena no debe llegar a los bordes del lienzo.
- Sin texto dentro de la ilustración: los títulos los pone el sitio.

---

## Composición alternativa

Si prefieres el hero centrado, tal cual la referencia —titular centrado y la
ilustración a lo ancho debajo— el formato cambia a:

**2560 × 1200 px** (~21:10), con los elementos repartidos horizontalmente y el
nodo principal en el centro.

Avísame cuál eliges: son dos maquetaciones distintas y hay que ajustar el hero.

---

## Mientras no exista

Ya está construida y en producción: `src/components/ui/hero-scene.tsx` dibuja las
cinco plataformas isométricas con los cinco servicios encima, animadas con el
mismo mecanismo que la referencia (capas independientes con periodos distintos,
`@keyframes` de CSS, sin JavaScript).

Sirve para validar composición, escala y movimiento **antes** de pagar la
ilustración. Lo que no tiene es el acabado de un render 3D ni personajes.

## Al recibir el archivo

1. Sube las capas en el panel: **Imágenes y archivos → Crear**.
2. En **Texto alternativo** escribe `decorativa` (es ornamental; así los lectores
   de pantalla no la anuncian).
3. Ve a **Páginas → Inicio → bloque Hero**, cambia **Escenario** a "Imagen
   subida" y selecciónala.
4. Publica. No hace falta tocar código.
