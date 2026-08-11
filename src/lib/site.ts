/**
 * Constantes de marca. Son el fallback cuando un Global del CMS todavía no se
 * ha llenado, y la fuente para JSON-LD que no debe depender de la DB (si el
 * editor borra el teléfono, el schema.org no debe quedar inválido).
 *
 * Todo lo editable vive en el CMS. Esto es el suelo, no el contenido.
 */

export const SITE = {
  name: 'Drakotic',
  legalName: 'Drakotic S.A.S',
  locale: 'es-CO',
  lang: 'es',
  founded: '2017',
  tagline: 'Software, apps y automatización con IA',
  description:
    'Empresa de desarrollo tecnológico en Ibagué, Tolima. Construimos software, aplicaciones web y móviles, y automatizaciones con inteligencia artificial. Especialistas en TravelTech.',
  contact: {
    email: 'info@drakotic.co',
    phone: '+57 314 2704468',
    phoneDisplay: '314 270 4468',
    whatsapp: 'https://wa.link/xy64t9',
  },
  address: {
    street: 'Calle 37 # 13-30, Barrio Gaitán, Edificio TIC, 1er piso',
    locality: 'Ibagué',
    region: 'Tolima',
    country: 'CO',
    postalCode: '730001',
    /* Coordenadas aproximadas del Edificio TIC, Ibagué. */
    latitude: 4.4389,
    longitude: -75.2322,
  },
  social: {
    facebook: 'https://facebook.com/Drakotic/',
    instagram: 'https://instagram.com/drakoticsas',
    whatsapp: 'https://wa.link/0jotfb',
  },
  /** Horario para LocalBusiness. Lunes a viernes 8–18, sábado 8–12. */
  openingHours: [
    { days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '08:00', closes: '18:00' },
    { days: ['Saturday'], opens: '08:00', closes: '12:00' },
  ],
} as const

/** Rutas canónicas. Un solo lugar donde cambiar un slug de sección. */
export const ROUTES = {
  home: '/',
  services: '/servicios',
  service: (slug: string) => `/servicios/${slug}`,
  portfolio: '/portafolio',
  project: (slug: string) => `/portafolio/${slug}`,
  blog: '/blog',
  post: (slug: string) => `/blog/${slug}`,
  team: '/equipo',
  contact: '/contacto',
  faq: '/preguntas-frecuentes',
} as const

/**
 * Etiqueta única por intención de CTA. El skill design-taste-frontend marca
 * como fallo tener "Contáctanos" + "Hablemos" + "Escríbenos" en la misma
 * página: son la misma intención con tres nombres.
 */
export const CTA = {
  contact: 'Hablemos',
  services: 'Ver servicios',
  portfolio: 'Ver proyectos',
  whatsapp: 'Escribir por WhatsApp',
} as const
