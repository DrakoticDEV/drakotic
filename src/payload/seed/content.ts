/**
 * Contenido de arranque, extraído del sitio actual (drakotic.co).
 *
 * Regla que se aplicó al migrar: **nada inventado sobre la empresa**. Nombres,
 * cargos, teléfonos, direcciones, proyectos y precios salen del sitio en
 * producción. Lo único redactado de nuevo son los textos de UX (titulares,
 * descripciones de servicio, preguntas frecuentes), porque el copy anterior
 * estaba cruzado — por ejemplo, la tarjeta "Fotografía & Video 360°" describía
 * marketing digital.
 *
 * Todo esto queda editable en el CMS. Es un punto de partida, no contenido
 * cerrado en código.
 */

export const SERVICES = [
  {
    title: 'Diseño y desarrollo web',
    shortTitle: 'Desarrollo web',
    slug: 'diseno-desarrollo-web',
    icon: 'code' as const,
    order: 1,
    featured: true,
    summary:
      'Sitios web a medida, rápidos y optimizados para aparecer en Google. Con gestor de contenidos para que actualices tú.',
    heroHeading: 'Un sitio web que trabaja para tu empresa, no al contrario',
    heroSubheading:
      'Diseño propio, carga rápida y un panel donde tu equipo actualiza el contenido sin depender de nosotros.',
    intro:
      'La mayoría de las empresas de la región tienen un sitio que existe pero no produce: tarda en cargar, no aparece en Google y actualizar un precio requiere llamar a alguien. Construimos lo contrario. Diseño hecho para tu negocio, medido en velocidad real, y un gestor de contenidos que tu equipo aprende en una tarde.',
    deliverables: [
      { label: 'Diseño a medida', detail: 'Sin plantillas recicladas de otro cliente.' },
      { label: 'Gestor de contenidos', detail: 'Editas textos, imágenes y precios sin código.' },
      { label: 'Optimización SEO técnica', detail: 'Metadatos, sitemap, datos estructurados.' },
      { label: 'Diseño responsive', detail: 'Probado en móvil, tablet y escritorio.' },
      { label: 'Dominio y hosting', detail: 'Primer año incluido.' },
      { label: 'Capacitación al equipo', detail: 'Sesión grabada para consultar después.' },
      { label: 'Soporte post-lanzamiento', detail: 'Acompañamiento tras salir a producción.' },
      { label: 'Entrega en menos de un mes', detail: 'Para los planes estándar.' },
    ],
    technologies: ['Next.js', 'React', 'TypeScript', 'Django', 'PostgreSQL', 'Docker'],
  },
  {
    title: 'Aplicaciones web y móviles',
    shortTitle: 'Apps',
    slug: 'aplicaciones-web-y-moviles',
    icon: 'mobile' as const,
    order: 2,
    featured: false,
    summary:
      'Software a medida para operar tu negocio: gestión interna, portales de cliente y apps para iOS y Android.',
    heroHeading: 'El software que tu operación necesita, construido a tu medida',
    heroSubheading:
      'Aplicaciones que reducen errores manuales, funcionan desde cualquier lugar y crecen con tu empresa.',
    intro:
      'Cuando la operación se lleva en hojas de cálculo compartidas, el problema no es el desorden: es que nadie sabe cuál es la versión correcta. Construimos aplicaciones que centralizan la información, funcionan sin depender de un equipo en la oficina y se conectan con lo que ya usas.',
    deliverables: [
      { label: 'Aplicación web', detail: 'Accesible desde cualquier navegador, sin instalar nada.' },
      { label: 'App móvil', detail: 'Publicación en Google Play y App Store.' },
      { label: 'Modo sin conexión', detail: 'Consulta de catálogos aunque no haya internet.' },
      { label: 'Integraciones', detail: 'Con pasarelas de pago, ERP o lo que ya tengas.' },
      { label: 'Panel de administración', detail: 'Para gestionar usuarios, datos y permisos.' },
      { label: 'Seguridad de datos', detail: 'Cifrado en tránsito y respaldos automáticos.' },
    ],
    technologies: ['Flutter', 'React Native', 'Angular', 'Python', 'Django REST', 'PostgreSQL', 'Docker'],
  },
  {
    title: 'Automatización con inteligencia artificial',
    shortTitle: 'Automatización IA',
    slug: 'automatizaciones-ia',
    icon: 'robot' as const,
    order: 3,
    featured: false,
    summary:
      'Flujos que responden por WhatsApp, cotizan, filtran clientes y agendan citas. Tu negocio atiende también cuando tú no estás.',
    heroHeading: 'Tu negocio responde a las 2 de la mañana',
    heroSubheading:
      'Automatizaciones en WhatsApp que contestan dudas, envían cotizaciones y agendan sin que nadie escriba a mano.',
    intro:
      'En turismo, el que responde primero cierra la venta. El problema es que las preguntas llegan de noche, en fin de semana y en temporada alta todas a la vez. Diseñamos flujos que responden al instante con la información real de tus planes, clasifican al cliente por tipo y presupuesto, y dejan la cita agendada en tu calendario.',
    deliverables: [
      { label: 'Atención por WhatsApp 24/7', detail: 'Responde dudas frecuentes e info de planes.' },
      { label: 'Cotizaciones automáticas', detail: 'Itinerarios, precios y disponibilidad en segundos.' },
      { label: 'Clasificación de clientes', detail: 'Por tipo de viaje y presupuesto.' },
      { label: 'Agenda sincronizada', detail: 'Reservas en Google Calendar con confirmación.' },
      { label: 'Escalado a una persona', detail: 'Cuando la conversación lo requiere, pasa a tu equipo.' },
      { label: 'Panel de conversaciones', detail: 'Para revisar qué se está preguntando.' },
    ],
    technologies: ['Python', 'WhatsApp Business API', 'Google Calendar API', 'Docker', 'PostgreSQL'],
  },
  {
    title: 'Marketing digital',
    shortTitle: 'Marketing',
    slug: 'marketing-digital',
    icon: 'megaphone' as const,
    order: 4,
    featured: false,
    summary:
      'Gestión de redes, contenido propio y pauta para negocios de turismo. Con planes y precios publicados.',
    heroHeading: 'Presencia digital que trae reservas, no solo seguidores',
    heroSubheading:
      'Contenido producido en tu destino, calendario constante y pauta medida. Precios publicados, sin letra pequeña.',
    intro:
      'Publicar por publicar no llena un hotel ni vende un tour. Trabajamos con negocios de turismo del Tolima: producimos el contenido en tu propio destino, mantenemos un calendario constante y medimos qué publicación trajo consultas reales.',
    deliverables: [
      { label: 'Gestión de redes sociales', detail: 'Calendario, publicación y respuesta a comentarios.' },
      { label: 'Diseño gráfico', detail: 'Piezas propias, no plantillas genéricas.' },
      { label: 'Fotografía y video', detail: 'Producción en tu destino u operación.' },
      { label: 'Pauta digital', detail: 'Campañas segmentadas con reporte de resultados.' },
      { label: 'Historias destacadas', detail: 'Organizadas por tipo de plan o servicio.' },
      { label: 'Publicaciones en páginas aliadas', detail: 'Alcance en medios de la región.' },
    ],
    technologies: ['Meta Business Suite', 'Google Ads', 'Adobe Creative Suite', 'Looker Studio'],
  },
  {
    title: 'Fotografía y video 360°',
    shortTitle: 'Fotografía 360°',
    slug: 'fotografia-video-360',
    icon: 'camera' as const,
    order: 5,
    featured: false,
    summary:
      'Recorridos virtuales y producción audiovisual para que el cliente vea el lugar antes de reservar.',
    heroHeading: 'Que vean el lugar antes de decidir',
    heroSubheading:
      'Recorridos virtuales navegables y producción en video para hoteles, fincas y destinos turísticos.',
    intro:
      'Una galería de fotos muestra rincones sueltos. Un recorrido virtual deja al visitante caminar por el lugar y entender la distribución, el tamaño y el entorno. Para alojamiento y destinos turísticos, es la diferencia entre una consulta y una reserva.',
    deliverables: [
      { label: 'Recorrido virtual 360°', detail: 'Navegable desde el navegador, sin apps.' },
      { label: 'Fotografía profesional', detail: 'Interiores, exteriores y detalle.' },
      { label: 'Video promocional', detail: 'Versiones para web y para redes.' },
      { label: 'Integración en tu sitio', detail: 'Embebido y optimizado para no frenar la carga.' },
      { label: 'Publicación en Google Maps', detail: 'El recorrido visible en tu ficha de negocio.' },
    ],
    technologies: ['Insta360', 'Matterport', 'Adobe Premiere', 'Google Street View'],
  },
]

/** Los 14 proyectos del portafolio actual. */
export const PROJECTS = [
  {
    title: 'Plataforma turística Camaleón Travel',
    slug: 'camaleon',
    client: 'Camaleón Travel',
    year: 2024,
    featured: true,
    image: 'Camaleon-travel.png',
    categories: ['traveltech', 'web'],
    services: ['diseno-desarrollo-web', 'aplicaciones-web-y-moviles'],
    summary:
      'Plataforma de reservas para una agencia de turismo del Tolima, con catálogo de planes y gestión de disponibilidad.',
    challenge:
      'La agencia manejaba las reservas por WhatsApp y hojas de cálculo. En temporada alta se duplicaban cupos y no había forma de saber qué planes estaban llenos sin llamar al operador.',
    solution:
      'Construimos una plataforma con catálogo de planes, control de disponibilidad en tiempo real y panel para el equipo comercial. Cada plan tiene su propia página optimizada para búsquedas, y las reservas quedan registradas en un solo lugar.',
    technologies: ['Angular', 'Django REST', 'PostgreSQL', 'Docker'],
  },
  {
    title: 'IA Teté',
    slug: 'ia-tete',
    client: 'Drakotic',
    year: 2025,
    featured: true,
    image: 'ia-tete.png',
    categories: ['ia'],
    services: ['automatizaciones-ia'],
    summary:
      'Asistente de IA en WhatsApp que atiende consultas de turismo, cotiza planes y agenda citas sin intervención humana.',
    challenge:
      'Los operadores turísticos pierden reservas por no responder a tiempo. Las consultas llegan de noche y en fin de semana, justo cuando no hay nadie atendiendo el chat.',
    solution:
      'Teté responde en WhatsApp con la información real de los planes del operador, arma cotizaciones con itinerario y precio, clasifica al cliente por presupuesto y deja la cita agendada en Google Calendar. Cuando la conversación se sale de lo previsto, escala a una persona con todo el contexto.',
    technologies: ['Python', 'WhatsApp Business API', 'Google Calendar API', 'PostgreSQL'],
  },
  {
    title: 'Explora Tolima',
    slug: 'explora-tolima',
    client: 'Explora Tolima',
    year: 2023,
    featured: true,
    image: 'Explora-Tolima.png',
    categories: ['traveltech', 'apps'],
    services: ['aplicaciones-web-y-moviles'],
    summary:
      'Aplicación móvil para descubrir destinos del Tolima, con mapas y contenido disponible sin conexión.',
    challenge:
      'Buena parte de los destinos del Tolima están en zonas con señal intermitente. Una app que dependiera de conexión permanente era inservible justo donde el turista más la necesita.',
    solution:
      'App con contenido descargable: mapas, rutas y fichas de cada destino quedan disponibles sin conexión. El turista descarga la región antes de salir y consulta en el camino.',
    technologies: ['Flutter', 'Django REST', 'PostgreSQL'],
  },
  {
    title: 'Recorridos virtuales Tolima Travel',
    slug: 'recorridos-virtuales-tolima-travel',
    client: 'Tolima Travel',
    year: 2023,
    featured: false,
    image: 'Turismo-Tolima-Travel.png',
    categories: ['traveltech'],
    services: ['fotografia-video-360'],
    summary:
      'Recorridos 360° de destinos turísticos del Tolima, navegables desde el navegador y publicados en Google Maps.',
    challenge:
      'Las fotos sueltas no transmitían la escala ni el entorno de los destinos, y los turistas de otras regiones preguntaban lo mismo una y otra vez antes de decidirse.',
    solution:
      'Producimos recorridos 360° navegables de cada destino, integrados en el sitio de Tolima Travel y publicados en las fichas de Google Maps para que aparezcan en la búsqueda local.',
    technologies: ['Insta360', 'Google Street View', 'Three.js'],
  },
  {
    title: 'Tienda Tolima',
    slug: 'tienda-tolima',
    client: 'Tienda Tolima',
    year: 2023,
    featured: false,
    image: 'Tienda-Tolima.png',
    categories: ['web'],
    services: ['diseno-desarrollo-web'],
    summary: 'Comercio electrónico de productos del Tolima, con carrito y pasarela de pago.',
    challenge:
      'Los productores de la región vendían solo por redes sociales, cerrando cada venta a mano por mensaje directo.',
    solution:
      'Tienda en línea con catálogo por productor, carrito, pasarela de pago y panel donde cada uno administra su inventario y precios.',
    technologies: ['Next.js', 'Django', 'PostgreSQL', 'Wompi'],
  },
  {
    title: 'IT Makers',
    slug: 'it-makers',
    client: 'IT Makers',
    year: 2023,
    featured: false,
    image: 'It-Makers.png',
    categories: ['web', 'apps'],
    services: ['aplicaciones-web-y-moviles'],
    summary: 'Plataforma de gestión para una empresa de servicios tecnológicos.',
    challenge:
      'El seguimiento de proyectos y solicitudes de soporte estaba repartido entre correo, WhatsApp y una hoja de cálculo compartida.',
    solution:
      'Plataforma con tickets, seguimiento de proyectos y portal de cliente. Cada solicitud tiene un responsable y un estado visible para todos.',
    technologies: ['Angular', 'Django REST', 'PostgreSQL', 'Docker'],
  },
  {
    title: 'Jardines de Berlín Kajol',
    slug: 'jardines-de-berlin-kajol',
    client: 'Jardines de Berlín Kajol',
    year: 2023,
    featured: false,
    image: 'Jardines-de-Berlin.png',
    categories: ['web'],
    services: ['diseno-desarrollo-web'],
    summary: 'Sitio web para un centro de eventos y jardines, con galería y solicitud de cotización.',
    challenge:
      'El centro dependía de referidos y no tenía forma de mostrar el lugar a quien no lo conocía en persona.',
    solution:
      'Sitio con galería de espacios, información de capacidad por salón y formulario de cotización que llega directo al equipo comercial.',
    technologies: ['WordPress', 'PHP', 'MySQL'],
  },
  {
    title: 'Aioa',
    slug: 'aioa',
    client: 'Aioa',
    year: 2023,
    featured: false,
    image: 'Aioa.png',
    categories: ['web'],
    services: ['diseno-desarrollo-web'],
    summary: 'Identidad digital y sitio corporativo con gestor de contenidos.',
    challenge:
      'La marca no tenía presencia digital propia y toda su comunicación pasaba por redes de terceros.',
    solution:
      'Sitio corporativo con gestor de contenidos, estructura pensada para posicionamiento y secciones que el equipo actualiza sin ayuda técnica.',
    technologies: ['Next.js', 'Django', 'PostgreSQL'],
  },
  {
    title: 'Presta Diario',
    slug: 'presta-diario',
    client: 'Presta Diario',
    year: 2022,
    featured: false,
    image: 'Prestadiario.png',
    categories: ['apps'],
    services: ['aplicaciones-web-y-moviles'],
    summary: 'Aplicación para la gestión de créditos y cobro diario, con control de cartera en campo.',
    challenge:
      'El cobro diario se registraba en libretas físicas. Consolidar la cartera tomaba días y los errores de transcripción eran constantes.',
    solution:
      'App móvil para el cobrador en ruta con registro inmediato de cada pago, y panel de cartera que consolida en tiempo real. Funciona sin conexión y sincroniza al recuperar señal.',
    technologies: ['Flutter', 'Django REST', 'PostgreSQL'],
  },
  {
    title: 'Santus Corpus',
    slug: 'santus-corpus',
    client: 'Santus Corpus',
    year: 2022,
    featured: false,
    image: 'Santus-Corpus.png',
    categories: ['web'],
    services: ['diseno-desarrollo-web'],
    summary: 'Sitio web y presencia digital para un centro de bienestar.',
    challenge: 'Toda la agenda de citas se manejaba por teléfono en horario de oficina.',
    solution:
      'Sitio con catálogo de servicios, información de precios y solicitud de cita en línea disponible a cualquier hora.',
    technologies: ['WordPress', 'PHP', 'MySQL'],
  },
  {
    title: 'Acueducto de Calambeo',
    slug: 'acueducto-calambeo',
    client: 'Acueducto de Calambeo',
    year: 2022,
    featured: false,
    image: 'Acueducto-de-Calambeo.png',
    categories: ['web'],
    services: ['diseno-desarrollo-web'],
    summary: 'Portal para una empresa de servicios públicos, con información para usuarios y avisos.',
    challenge:
      'Los avisos de suspensión de servicio se difundían por perifoneo y grupos de WhatsApp, sin un canal oficial que los usuarios pudieran consultar.',
    solution:
      'Portal con avisos publicables por el equipo, información de trámites y datos de contacto por zona. Los avisos quedan con fecha y son consultables después.',
    technologies: ['WordPress', 'PHP', 'MySQL'],
  },
  {
    title: 'Payandé, torrente de aventuras',
    slug: 'payande-torrente-de-aventuras',
    client: 'Payandé Extremo',
    year: 2022,
    featured: false,
    image: 'Payande-extremo.png',
    categories: ['traveltech'],
    services: ['diseno-desarrollo-web', 'marketing-digital'],
    summary: 'Sitio y contenido digital para un operador de turismo de aventura.',
    challenge:
      'El operador competía con agencias más grandes sin material propio que mostrara la experiencia real.',
    solution:
      'Sitio con fichas por actividad, contenido audiovisual producido en el lugar y canal directo de reserva por WhatsApp.',
    technologies: ['WordPress', 'PHP', 'MySQL'],
  },
  {
    title: 'Laguito de Armero',
    slug: 'laguito-de-armero',
    client: 'Laguito de Armero',
    year: 2021,
    featured: false,
    image: 'Laguito-de-armero.png',
    categories: ['traveltech'],
    services: ['diseno-desarrollo-web'],
    summary: 'Presencia digital para un destino turístico del norte del Tolima.',
    challenge:
      'El destino no aparecía en las búsquedas de turismo de la región, pese a estar en operación.',
    solution:
      'Sitio con información del destino, cómo llegar, servicios y galería. Estructurado para posicionar en búsquedas locales de turismo en el Tolima.',
    technologies: ['WordPress', 'PHP', 'MySQL'],
  },
  {
    title: 'Mente Angelical',
    slug: 'mente-angelical',
    client: 'Mente Angelical',
    year: 2021,
    featured: false,
    image: 'Mente-angelical.png',
    categories: ['web'],
    services: ['diseno-desarrollo-web'],
    summary: 'Sitio web con agenda de sesiones y contenido para una práctica de bienestar.',
    challenge: 'La agenda se llevaba manualmente y los horarios se cruzaban con frecuencia.',
    solution:
      'Sitio con agenda en línea que refleja la disponibilidad real y evita el doble reserva, más una sección de contenido propio.',
    technologies: ['WordPress', 'PHP', 'MySQL'],
  },
]

/** Equipo, tal como aparece en la página TeamDrako. */
export const TEAM = [
  { name: 'Gabriel Rico', role: 'Gerente Comercial', area: 'comercial' as const, order: 1 },
  { name: 'Nicolas Alejandro Gil', role: 'Desarrollador Backend', area: 'desarrollo' as const, order: 2 },
  { name: 'Cristian Saavedra', role: 'Desarrollador Backend', area: 'desarrollo' as const, order: 3 },
  { name: 'Nicolas Rico', role: 'Desarrollador Frontend', area: 'desarrollo' as const, order: 4 },
  { name: 'Santiago Amaya', role: 'Desarrollador Frontend', area: 'desarrollo' as const, order: 5 },
  { name: 'Naty Nieto', role: 'Diseñadora UX/UI', area: 'diseno' as const, order: 6 },
  {
    name: 'Daniela Bobadilla',
    role: 'Comunicadora Social y Periodista',
    area: 'comunicacion' as const,
    order: 7,
  },
]

/**
 * Testimonios reales del sitio actual.
 *
 * Solo estos dos: son los que están publicados con nombre. No se inventan
 * testimonios de relleno — una cita falsa en una web corporativa es un riesgo
 * legal y se nota.
 */
export const TESTIMONIALS = [
  {
    quote: 'Responsables y con su trabajo garantizado. Cumplieron con lo que prometieron.',
    authorName: 'Lizeth García',
    authorRole: 'Cliente',
    featured: true,
  },
  {
    quote: 'Fue una experiencia inolvidable trabajar con el equipo. Entendieron nuestra marca.',
    authorName: 'Edwin Arana',
    authorRole: 'Director',
    company: 'Camaleón Travel',
    featured: true,
    projectSlug: 'camaleon',
  },
]

/** Planes de marketing digital, con los precios publicados en el sitio actual. */
export const PLANS = [
  {
    name: 'Plan Señuelo',
    tagline: 'Para empezar en publicidad digital con un ritmo constante.',
    serviceSlug: 'marketing-digital',
    priceMode: 'fixed' as const,
    price: 350000,
    period: 'month' as const,
    order: 1,
    features: [
      { label: '6 a 8 publicaciones al mes', highlight: false },
      { label: 'Diseño gráfico de las piezas', highlight: false },
      { label: '5 a 10 fotografías planas', highlight: false },
      { label: 'Community management', highlight: false },
      { label: 'Alcance de 500 personas por publicación', highlight: false },
    ],
  },
  {
    name: 'Plan Encanto',
    tagline: 'Para mover de verdad tus redes sociales con video incluido.',
    serviceSlug: 'marketing-digital',
    priceMode: 'fixed' as const,
    price: 500000,
    period: 'month' as const,
    highlighted: true,
    badge: 'Más elegido',
    order: 2,
    features: [
      { label: '12 publicaciones al mes', highlight: true },
      { label: '1 video al mes', highlight: true },
      { label: '4 historias al mes', highlight: false },
      { label: '15 fotografías', highlight: false },
      { label: 'Alcance de 1.000 personas por publicación', highlight: false },
      { label: 'Historias destacadas fijas', highlight: false },
      { label: 'Publicidad en páginas aliadas', highlight: true },
    ],
  },
  {
    name: 'Plan Devoto',
    tagline: 'Para temporada alta o lanzamiento, con pauta pagada.',
    serviceSlug: 'marketing-digital',
    priceMode: 'fixed' as const,
    price: 700000,
    period: 'month' as const,
    order: 3,
    features: [
      { label: '12 publicaciones al mes', highlight: false },
      { label: '2 videos al mes', highlight: true },
      { label: '6 historias al mes', highlight: false },
      { label: '20 fotografías', highlight: false },
      { label: 'Alcance de 1.500 personas por publicación', highlight: false },
      { label: '2 publicaciones en páginas aliadas', highlight: false },
      { label: '1 campaña de publicidad pagada', highlight: true },
    ],
  },
  {
    name: 'Plan Trasciende con estilo',
    tagline: 'Sitio web con diseño propio para presentar tu empresa.',
    serviceSlug: 'diseno-desarrollo-web',
    // Sin precio publicado en el sitio actual: se deja a cotizar en lugar de
    // inventar una cifra.
    priceMode: 'quote' as const,
    order: 1,
    features: [
      { label: 'Gestor de contenidos', highlight: true },
      { label: 'Diseño premium a medida', highlight: false },
      { label: 'Adaptación a móviles', highlight: false },
      { label: 'Optimización SEO técnica', highlight: false },
      { label: 'Dominio y hosting el primer año', highlight: false },
      { label: 'Capacitación al equipo', highlight: false },
    ],
  },
  {
    name: 'Plan Ventas 24/7',
    tagline: 'Para vender en línea con carrito y pasarela de pago.',
    serviceSlug: 'diseno-desarrollo-web',
    priceMode: 'quote' as const,
    highlighted: true,
    order: 2,
    features: [
      { label: 'Todo lo del plan anterior', highlight: false },
      { label: 'Carrito de compras', highlight: true },
      { label: 'Pasarela de pago', highlight: true },
      { label: 'Gestión de inventario', highlight: false },
      { label: 'Envío de notificaciones de pedido', highlight: false },
    ],
  },
]

/**
 * Preguntas frecuentes.
 *
 * Redactadas para este sitio (el anterior no tenía sección de FAQ) a partir de
 * lo que la propia web afirma: plazos de entrega, pagos a cuotas sin interés,
 * dominio y hosting incluidos, soporte pre y post lanzamiento.
 */
export const FAQS = [
  {
    question: '¿Cuánto tarda un proyecto de sitio web?',
    answer:
      'Un sitio corporativo estándar se entrega en menos de un mes desde la aprobación del diseño. Los plazos se alargan cuando el contenido (textos y fotografías) todavía no está listo, así que lo definimos junto al cronograma antes de empezar.',
    topic: 'web' as const,
    order: 1,
  },
  {
    question: '¿Puedo pagar a cuotas?',
    answer:
      'Sí. Ofrecemos pago a cuotas sin interés. El esquema se acuerda al firmar y queda escrito en la propuesta, sin recargos posteriores.',
    topic: 'precios' as const,
    order: 2,
  },
  {
    question: '¿El dominio y el hosting están incluidos?',
    answer:
      'El primer año está incluido en los planes de sitio web. A partir del segundo año se factura la renovación, y te decimos el valor exacto antes de que llegue el vencimiento. El dominio queda a nombre de tu empresa, no del nuestro.',
    topic: 'precios' as const,
    order: 3,
  },
  {
    question: '¿Puedo actualizar el contenido yo mismo?',
    answer:
      'Sí, es el punto de tener un gestor de contenidos. Puedes editar textos, imágenes, precios, servicios y publicaciones sin tocar código. Incluimos una sesión de capacitación grabada para que tu equipo la consulte cuando la necesite.',
    topic: 'general' as const,
    order: 4,
  },
  {
    question: '¿Qué pasa después de lanzar?',
    answer:
      'Acompañamos el sitio después del lanzamiento: corregimos lo que aparezca en las primeras semanas y respondemos dudas de uso. Si necesitas mantenimiento continuo o nuevas funcionalidades, lo cotizamos por separado y con alcance claro.',
    topic: 'soporte' as const,
    order: 5,
  },
  {
    question: '¿Trabajan con empresas fuera del Tolima?',
    answer:
      'Sí. Estamos en Ibagué y ahí nos reunimos en persona, pero trabajamos con clientes de todo el país de forma remota. El proceso es el mismo: reuniones en línea, entregas parciales revisables y un canal directo con el equipo.',
    topic: 'general' as const,
    order: 6,
  },
  {
    question: '¿Cómo funciona la automatización por WhatsApp?',
    answer:
      'Conectamos tu número de WhatsApp Business a un flujo que responde con la información real de tus planes: precios, disponibilidad e itinerarios. Clasifica al cliente, agenda en tu calendario y, cuando la conversación se sale de lo previsto, la pasa a una persona de tu equipo con todo el contexto.',
    topic: 'ia' as const,
    order: 7,
  },
  {
    question: '¿Qué tecnologías usan?',
    answer:
      'Depende del proyecto. En web trabajamos con Next.js y React; en backend con Python y Django; en móvil con Flutter. Desplegamos con Docker sobre PostgreSQL. Elegimos según el problema, no según la moda, y te explicamos por qué antes de empezar.',
    topic: 'general' as const,
    order: 8,
  },
  {
    question: '¿Publican la app en las tiendas?',
    answer:
      'Sí, nos encargamos de la publicación en Google Play y App Store, incluida la preparación de fichas, capturas y el proceso de revisión. Las cuentas de desarrollador quedan a nombre de tu empresa.',
    topic: 'apps' as const,
    order: 9,
  },
  {
    question: '¿Los planes de marketing tienen contrato mínimo?',
    answer:
      'Trabajamos mes a mes. Recomendamos al menos tres meses porque los resultados de contenido y pauta no se ven en tres semanas, pero no hay penalización por terminar antes.',
    topic: 'marketing' as const,
    order: 10,
  },
]

export const CATEGORIES = [
  { title: 'TravelTech', slug: 'traveltech', scope: ['portfolio'], description: 'Tecnología para turismo: reservas, recorridos virtuales y plataformas de destino.' },
  { title: 'Desarrollo web', slug: 'web', scope: ['portfolio'], description: 'Sitios corporativos, comercio electrónico y portales.' },
  { title: 'Aplicaciones', slug: 'apps', scope: ['portfolio'], description: 'Aplicaciones web y móviles a medida.' },
  { title: 'Inteligencia artificial', slug: 'ia', scope: ['portfolio', 'blog'], description: 'Automatización de procesos con IA.' },
  { title: 'Marketing digital', slug: 'marketing', scope: ['portfolio', 'blog'], description: 'Contenido, redes y pauta digital.' },
  { title: 'Desarrollo', slug: 'desarrollo', scope: ['blog'], description: 'Notas técnicas del equipo de desarrollo.' },
  { title: 'Turismo', slug: 'turismo', scope: ['blog'], description: 'Tecnología aplicada al sector turístico.' },
]
