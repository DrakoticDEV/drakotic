/**
 * Seed del contenido inicial.
 *
 * Ejecutar con:  npm run seed
 *
 * Es idempotente: si un documento con el mismo slug ya existe, lo actualiza en
 * lugar de duplicarlo. Se puede correr varias veces sin ensuciar la base.
 *
 * `context.disableRevalidate` en cada escritura evita que los hooks de
 * revalidación de Next se disparen 60 veces durante el seed — fuera del contexto
 * de una request, `revalidateTag` fallaría.
 */

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import dotenv from 'dotenv'
import { getPayload } from 'payload'
import { CATEGORIES, FAQS, PLANS, PROJECTS, SERVICES, TEAM, TESTIMONIALS } from './content'

const dirname = path.dirname(fileURLToPath(import.meta.url))

// `.env.local` primero (es el que usa Next en desarrollo) y `.env` como
// respaldo. Debe cargarse ANTES de importar payload.config, que lee
// process.env al evaluarse.
dotenv.config({ path: path.resolve(dirname, '../../../.env.local'), quiet: true })
dotenv.config({ path: path.resolve(dirname, '../../../.env'), quiet: true })

const { default: config } = await import('../payload.config')

const ASSETS_DIR = path.resolve(dirname, 'assets')

const CONTEXT = { disableRevalidate: true }

/** Convierte texto plano a un árbol Lexical mínimo válido. */
function lexical(text: string) {
  const paragraphs = text.split('\n\n').filter(Boolean)

  return {
    root: {
      type: 'root',
      format: '' as const,
      indent: 0,
      version: 1,
      direction: 'ltr' as const,
      children: paragraphs.map((paragraph) => ({
        type: 'paragraph',
        format: '' as const,
        indent: 0,
        version: 1,
        direction: 'ltr' as const,
        textFormat: 0,
        children: [
          {
            type: 'text',
            detail: 0,
            format: 0,
            mode: 'normal' as const,
            style: '',
            text: paragraph,
            version: 1,
          },
        ],
      })),
    },
  }
}

async function main() {
  const payload = await getPayload({ config })
  const log = (message: string) => payload.logger.info(message)

  log('▸ Iniciando seed de Drakotic')

  /* ── Usuario administrador ──────────────────────────────────────────────── */
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'info@drakotic.co'
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Drakotic2026!'

  const existingUsers = await payload.find({
    collection: 'users',
    where: { email: { equals: adminEmail } },
    limit: 1,
    overrideAccess: true,
  })

  let adminId: number
  if (existingUsers.docs[0]) {
    adminId = existingUsers.docs[0].id
    log(`  usuario admin ya existe: ${adminEmail}`)
  } else {
    const user = await payload.create({
      collection: 'users',
      overrideAccess: true,
      data: {
        email: adminEmail,
        password: adminPassword,
        name: 'Equipo Drakotic',
        role: 'admin',
        jobTitle: 'Equipo editorial',
      },
    })
    adminId = user.id
    log(`  usuario admin creado: ${adminEmail} / ${adminPassword}`)
    log('  ⚠ CAMBIA ESTA CONTRASEÑA al primer inicio de sesión.')
  }

  /* ── Media ──────────────────────────────────────────────────────────────── */
  const mediaByFile = new Map<string, number>()

  async function upload(filename: string, alt: string): Promise<number | undefined> {
    const filePath = path.join(ASSETS_DIR, filename)
    if (!fs.existsSync(filePath)) {
      log(`  ! falta el archivo ${filename}, se omite`)
      return undefined
    }

    if (mediaByFile.has(filename)) return mediaByFile.get(filename)

    // Se busca por nombre de archivo para no volver a subir en cada ejecución.
    const existing = await payload.find({
      collection: 'media',
      where: { filename: { equals: filename } },
      limit: 1,
      overrideAccess: true,
    })

    if (existing.docs[0]) {
      mediaByFile.set(filename, existing.docs[0].id)
      return existing.docs[0].id
    }

    const doc = await payload.create({
      collection: 'media',
      overrideAccess: true,
      context: CONTEXT,
      data: { alt },
      filePath,
    })

    mediaByFile.set(filename, doc.id)
    return doc.id
  }

  const logoDarkId = await upload('Logosblanco-.png', 'Drakotic')
  const logoLightId = await upload('lOGO-NUEVO-01.png', 'Drakotic')

  /* ── Categorías ─────────────────────────────────────────────────────────── */
  const categoryBySlug = new Map<string, number>()

  for (const category of CATEGORIES) {
    const existing = await payload.find({
      collection: 'categories',
      where: { slug: { equals: category.slug } },
      limit: 1,
      overrideAccess: true,
    })

    const data = {
      title: category.title,
      slug: category.slug,
      scope: category.scope as ('blog' | 'portfolio')[],
      description: category.description,
    }

    const doc = existing.docs[0]
      ? await payload.update({
          collection: 'categories',
          id: existing.docs[0].id,
          data,
          overrideAccess: true,
          context: CONTEXT,
        })
      : await payload.create({
          collection: 'categories',
          data,
          overrideAccess: true,
          context: CONTEXT,
        })

    categoryBySlug.set(category.slug, doc.id)
  }
  log(`  ${CATEGORIES.length} categorías`)

  /* ── Servicios ──────────────────────────────────────────────────────────── */
  const serviceBySlug = new Map<string, number>()

  for (const service of SERVICES) {
    const existing = await payload.find({
      collection: 'services',
      where: { slug: { equals: service.slug } },
      limit: 1,
      overrideAccess: true,
      draft: true,
    })

    const data = {
      title: service.title,
      shortTitle: service.shortTitle,
      slug: service.slug,
      icon: service.icon,
      order: service.order,
      featured: service.featured,
      summary: service.summary,
      heroHeading: service.heroHeading,
      heroSubheading: service.heroSubheading,
      intro: lexical(service.intro),
      deliverables: service.deliverables,
      technologies: service.technologies.map((name) => ({ name })),
      _status: 'published' as const,
    }

    const doc = existing.docs[0]
      ? await payload.update({
          collection: 'services',
          id: existing.docs[0].id,
          data,
          overrideAccess: true,
          context: CONTEXT,
        })
      : await payload.create({
          collection: 'services',
          data,
          overrideAccess: true,
          context: CONTEXT,
        })

    serviceBySlug.set(service.slug, doc.id)
  }
  log(`  ${SERVICES.length} servicios`)

  /* ── Equipo ─────────────────────────────────────────────────────────────── */
  for (const member of TEAM) {
    const existing = await payload.find({
      collection: 'team-members',
      where: { name: { equals: member.name } },
      limit: 1,
      overrideAccess: true,
    })

    const data = {
      name: member.name,
      role: member.role,
      area: member.area,
      order: member.order,
    }

    if (existing.docs[0]) {
      await payload.update({
        collection: 'team-members',
        id: existing.docs[0].id,
        data,
        overrideAccess: true,
        context: CONTEXT,
      })
    } else {
      await payload.create({
        collection: 'team-members',
        data,
        overrideAccess: true,
        context: CONTEXT,
      })
    }
  }
  log(`  ${TEAM.length} miembros del equipo (sin foto: subirlas desde el panel)`)

  /* ── Proyectos ──────────────────────────────────────────────────────────── */
  const projectBySlug = new Map<string, number>()

  for (const project of PROJECTS) {
    const coverId = await upload(project.image, `${project.title} — ${project.client}`)
    if (!coverId) {
      log(`  ! ${project.slug} sin portada, se omite`)
      continue
    }

    const existing = await payload.find({
      collection: 'projects',
      where: { slug: { equals: project.slug } },
      limit: 1,
      overrideAccess: true,
      draft: true,
    })

    const data = {
      title: project.title,
      slug: project.slug,
      client: project.client,
      year: project.year,
      featured: project.featured,
      summary: project.summary,
      cover: coverId,
      challenge: lexical(project.challenge),
      solution: lexical(project.solution),
      technologies: project.technologies.map((name) => ({ name })),
      categories: project.categories
        .map((slug) => categoryBySlug.get(slug))
        .filter((id): id is number => typeof id === 'number'),
      services: project.services
        .map((slug) => serviceBySlug.get(slug))
        .filter((id): id is number => typeof id === 'number'),
      _status: 'published' as const,
    }

    const doc = existing.docs[0]
      ? await payload.update({
          collection: 'projects',
          id: existing.docs[0].id,
          data,
          overrideAccess: true,
          context: CONTEXT,
        })
      : await payload.create({
          collection: 'projects',
          data,
          overrideAccess: true,
          context: CONTEXT,
        })

    projectBySlug.set(project.slug, doc.id)
  }
  log(`  ${projectBySlug.size} proyectos`)

  /* ── Testimonios ────────────────────────────────────────────────────────── */
  for (const testimonial of TESTIMONIALS) {
    const existing = await payload.find({
      collection: 'testimonials',
      where: { authorName: { equals: testimonial.authorName } },
      limit: 1,
      overrideAccess: true,
    })

    const data = {
      quote: testimonial.quote,
      authorName: testimonial.authorName,
      authorRole: testimonial.authorRole,
      company: testimonial.company,
      featured: testimonial.featured,
      project: testimonial.projectSlug ? projectBySlug.get(testimonial.projectSlug) : undefined,
    }

    if (existing.docs[0]) {
      await payload.update({
        collection: 'testimonials',
        id: existing.docs[0].id,
        data,
        overrideAccess: true,
        context: CONTEXT,
      })
    } else {
      await payload.create({
        collection: 'testimonials',
        data,
        overrideAccess: true,
        context: CONTEXT,
      })
    }
  }
  log(`  ${TESTIMONIALS.length} testimonios`)

  /* ── Planes ─────────────────────────────────────────────────────────────── */
  for (const plan of PLANS) {
    const existing = await payload.find({
      collection: 'plans',
      where: { name: { equals: plan.name } },
      limit: 1,
      overrideAccess: true,
    })

    const data = {
      name: plan.name,
      tagline: plan.tagline,
      service: serviceBySlug.get(plan.serviceSlug),
      priceMode: plan.priceMode,
      price: 'price' in plan ? plan.price : undefined,
      period: 'period' in plan ? plan.period : undefined,
      highlighted: 'highlighted' in plan ? plan.highlighted : false,
      badge: 'badge' in plan ? plan.badge : undefined,
      order: plan.order,
      features: plan.features,
      link: {
        type: 'custom' as const,
        label: 'Solicitar este plan',
        url: '/contacto',
        newTab: false,
      },
    }

    if (existing.docs[0]) {
      await payload.update({
        collection: 'plans',
        id: existing.docs[0].id,
        data,
        overrideAccess: true,
        context: CONTEXT,
      })
    } else {
      await payload.create({
        collection: 'plans',
        data,
        overrideAccess: true,
        context: CONTEXT,
      })
    }
  }
  log(`  ${PLANS.length} planes`)

  /* ── Preguntas frecuentes ───────────────────────────────────────────────── */
  const TOPIC_TO_SERVICE: Record<string, string | undefined> = {
    web: 'diseno-desarrollo-web',
    apps: 'aplicaciones-web-y-moviles',
    ia: 'automatizaciones-ia',
    marketing: 'marketing-digital',
  }

  for (const faq of FAQS) {
    const existing = await payload.find({
      collection: 'faqs',
      where: { question: { equals: faq.question } },
      limit: 1,
      overrideAccess: true,
    })

    const serviceSlug = TOPIC_TO_SERVICE[faq.topic]

    const data = {
      question: faq.question,
      answer: lexical(faq.answer),
      topic: faq.topic,
      order: faq.order,
      service: serviceSlug ? serviceBySlug.get(serviceSlug) : undefined,
    }

    if (existing.docs[0]) {
      await payload.update({
        collection: 'faqs',
        id: existing.docs[0].id,
        data,
        overrideAccess: true,
        context: CONTEXT,
      })
    } else {
      await payload.create({
        collection: 'faqs',
        data,
        overrideAccess: true,
        context: CONTEXT,
      })
    }
  }
  log(`  ${FAQS.length} preguntas frecuentes`)

  /* ── Globals ────────────────────────────────────────────────────────────── */
  await payload.updateGlobal({
    slug: 'settings',
    overrideAccess: true,
    context: CONTEXT,
    data: {
      email: 'info@drakotic.co',
      phone: '+57 314 2704468',
      whatsappUrl: 'https://wa.link/xy64t9',
      address: {
        street: 'Calle 37 # 13-30, Barrio Gaitán, Edificio TIC, 1er piso',
        locality: 'Ibagué',
        region: 'Tolima',
        postalCode: '730001',
        latitude: 4.4389,
        longitude: -75.2322,
      },
      openingHours: [
        {
          days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
          opens: '08:00',
          closes: '18:00',
        },
        { days: ['Saturday'], opens: '08:00', closes: '12:00' },
      ],
      social: [
        { platform: 'instagram', url: 'https://instagram.com/drakoticsas' },
        { platform: 'facebook', url: 'https://facebook.com/Drakotic/' },
        { platform: 'whatsapp', url: 'https://wa.link/0jotfb' },
      ],
      logoDark: logoDarkId,
      logoLight: logoLightId,
      companyName: 'Drakotic S.A.S',
      foundingYear: '2017',
      shortDescription:
        'Empresa de desarrollo tecnológico de Ibagué. Construimos software, aplicaciones y automatizaciones con IA. Especialistas en TravelTech.',
      defaultTitle: 'Drakotic — Software, apps y automatización con IA',
      titleTemplate: '%s | Drakotic',
      defaultDescription:
        'Desarrollamos software, aplicaciones web y móviles, y automatizaciones con inteligencia artificial. Especialistas en TravelTech. Ibagué, Tolima.',
      noindex: false,
    },
  })

  await payload.updateGlobal({
    slug: 'navigation',
    overrideAccess: true,
    context: CONTEXT,
    data: {
      items: [
        {
          label: 'Servicios',
          kind: 'dropdown',
          description: 'Cuatro líneas de trabajo, con entregables y plazos definidos.',
          children: [{ source: 'services' }],
        },
        { label: 'Portafolio', kind: 'link', href: '/portafolio' },
        { label: 'Equipo', kind: 'link', href: '/equipo' },
        { label: 'Blog', kind: 'link', href: '/blog' },
        { label: 'Contacto', kind: 'link', href: '/contacto' },
      ],
      cta: {
        link: { type: 'custom', label: 'Hablemos', url: '/contacto', newTab: false },
      },
    },
  })

  await payload.updateGlobal({
    slug: 'footer',
    overrideAccess: true,
    context: CONTEXT,
    data: {
      tagline:
        'Desde Ibagué construimos software para empresas de Colombia. Especialistas en tecnología para turismo.',
      columns: [
        {
          title: 'Servicios',
          links: SERVICES.map((service) => ({
            label: service.shortTitle,
            href: `/servicios/${service.slug}`,
            newTab: false,
          })),
        },
        {
          title: 'Empresa',
          links: [
            { label: 'Equipo', href: '/equipo', newTab: false },
            { label: 'Portafolio', href: '/portafolio', newTab: false },
            { label: 'Blog', href: '/blog', newTab: false },
            { label: 'Preguntas frecuentes', href: '/preguntas-frecuentes', newTab: false },
            { label: 'Contacto', href: '/contacto', newTab: false },
          ],
        },
        {
          title: 'Contacto',
          links: [
            { label: 'info@drakotic.co', href: 'mailto:info@drakotic.co', newTab: false },
            { label: '314 270 4468', href: 'tel:+573142704468', newTab: false },
            { label: 'WhatsApp', href: 'https://wa.link/xy64t9', newTab: true },
          ],
        },
      ],
      legalLinks: [
        { label: 'Política de privacidad', href: '/politica-de-privacidad' },
        { label: 'Tratamiento de datos', href: '/tratamiento-de-datos' },
      ],
      copyrightNotice: 'Drakotic S.A.S · Todos los derechos reservados',
    },
  })
  log('  globals: ajustes, menú y footer')

  /* ── Página de inicio ───────────────────────────────────────────────────── */
  /**
   * `slide.png` del sitio anterior solo es opaca en un 36%: al recortarla con
   * object-fit:cover dejaba media tarjeta vacía. Se usa una imagen sin
   * transparencia.
   */
  const heroImageId = await upload('image00003.png', 'decorativa')

  // La celda grande del bento necesita una imagen o queda con un hueco
  // vertical. Se asigna al servicio destacado.
  const featuredServiceMediaId = await upload('image00004.png', 'decorativa')

  // Fondo del CTA de cierre: una foto de destino, no de producto, para que el
  // cierre respire distinto al resto de la página.
  const ctaImageId = await upload('Laguito-de-armero.png', 'decorativa')

  /**
   * Visuales de los dos focos de servicio.
   *
   * Sin imagen, el foco cae a una columna centrada — y dos focos consecutivos
   * con esa misma forma son la repetición de layout que prohíbe DESIGN.md §4.
   * Con imagen se componen a dos columnas alternando el lado, que es la
   * estructura de la referencia.
   *
   * Se usa trabajo real: la captura de IA Teté es el producto propio del que
   * habla ese foco, y Camaleón Travel es un sitio en producción.
   */
  const spotlightWebMediaId = await upload('Camaleon-travel.png', 'decorativa')
  const spotlightIaMediaId = await upload('ia-tete.png', 'decorativa')

  /**
   * Logos de cliente disponibles.
   *
   * Solo tres de los catorce clientes tienen logo digitalizado en el sitio
   * anterior. El resto entra en la banda con su nombre y se sustituye por el
   * archivo en cuanto exista, sin tocar código.
   */
  const logoTolimaTravel = await upload('Turismo-Tolima-Travel.png', 'Tolima Travel')
  const logoIbagueRecomienda = await upload('IR.png', 'Ibagué Recomienda')
  const logoTolimaBuenosDias = await upload('tbd.png', 'Tolima Buenos Días')
  const featuredServiceId = serviceBySlug.get('diseno-desarrollo-web')
  if (featuredServiceId && featuredServiceMediaId) {
    await payload.update({
      collection: 'services',
      id: featuredServiceId,
      // `_status: 'published'` es obligatorio: la colección tiene borradores
      // activados, así que un update sin él crea una versión en borrador y la
      // versión publicada —la que lee el sitio— seguiría sin imagen.
      data: { heroMedia: featuredServiceMediaId, _status: 'published' },
      overrideAccess: true,
      context: CONTEXT,
    })
    log('  imagen asignada al servicio destacado')
  }

  const homeLayout = [
    {
      blockType: 'hero' as const,
      variant: 'split' as const,
      heading: 'Software que resuelve problemas reales',
      highlight: 'problemas reales',
      subheading:
        'Desarrollamos sitios, aplicaciones y automatizaciones con IA. Especialistas en tecnología para turismo.',
      links: [
        {
          link: {
            type: 'custom' as const,
            label: 'Hablemos',
            url: '/contacto',
            newTab: false,
            appearance: 'primary' as const,
          },
        },
        {
          link: {
            type: 'custom' as const,
            label: 'Ver proyectos',
            url: '/portafolio',
            newTab: false,
            appearance: 'secondary' as const,
          },
        },
      ],
      media: heroImageId,
    },
    {
      /*
        Banda de clientes en la posición de Voximplant: inmediatamente bajo el
        hero, sobre fondo claro. Es la primera prueba social que ve el visitante,
        antes de cualquier descripción de servicio.
      */
      blockType: 'logoWall' as const,
      heading: 'Empresas y destinos que ya operan con nuestro software',
      display: 'marquee' as const,
      logos: [
        { name: 'Camaleón Travel' },
        { name: 'Tolima Travel', image: logoTolimaTravel },
        { name: 'Explora Tolima' },
        { name: 'Tienda Tolima' },
        { name: 'IT Makers' },
        { name: 'Presta Diario' },
        { name: 'Ibagué Recomienda', image: logoIbagueRecomienda },
        { name: 'Acueducto de Calambeo' },
        { name: 'Jardines de Berlín' },
        { name: 'Tolima Buenos Días', image: logoTolimaBuenosDias },
        { name: 'Payandé Extremo' },
        { name: 'Santus Corpus' },
        { name: 'Aioa' },
        { name: 'Mente Angelical' },
      ],
    },
    /*
      Flujo animado, justo después del muro de clientes.

      Es lo primero que se ve tras el hero, y va aquí por un motivo: la referencia
      llena esa posición con una pieza visual grande y animada, y sin ella la
      página caía directamente en texto. Dramatiza IA Teté —producto propio— en
      vez de describirlo.
    */
    {
      blockType: 'flow' as const,
      heading: 'Tu negocio responde a las 2 de la mañana',
      intro:
        'IA Teté atiende por WhatsApp, cotiza y agenda sin que nadie del equipo escriba una palabra. Está en producción desde 2025.',
      steps: [
        {
          title: 'Entra la consulta',
          description: 'A cualquier hora, por el canal que tus clientes ya usan.',
        },
        {
          title: 'El asistente responde',
          description: 'Con la información real de tus planes, no con respuestas genéricas.',
        },
        {
          title: 'Cotiza y clasifica',
          description: 'Distingue quién pregunta por curiosidad de quién está listo para comprar.',
        },
        {
          title: 'Queda la cita agendada',
          description: 'Directo en Google Calendar, con confirmación al cliente.',
        },
      ],
      links: [
        {
          link: {
            type: 'custom' as const,
            label: 'Ver cómo funciona',
            url: '/servicios/automatizaciones-ia',
            newTab: false,
            appearance: 'primary' as const,
          },
        },
        {
          link: {
            type: 'custom' as const,
            label: 'Ver el caso',
            url: '/portafolio/ia-tete',
            newTab: false,
            appearance: 'secondary' as const,
          },
        },
      ],
    },
    /*
      Los dos focos de servicio.

      Es el par que da el ritmo de la referencia: una sección de producto clara y
      la siguiente oscura invertida, cambiando el lado del visual. Van aquí, entre
      la banda de clientes y la vitrina, porque el visitante necesita entender la
      línea principal ANTES de ver el catálogo completo.

      Son las dos líneas que PRODUCT.md marca como prioritarias: desarrollo web
      (la destacada) y automatización con IA (el producto propio, IA Teté).
    */
    {
      blockType: 'spotlight' as const,
      heading: 'Tu sitio web publicado en menos de un mes',
      intro:
        'Diseño a medida con gestor de contenidos propio. Tú actualizas textos, fotos y precios sin depender de nadie.',
      tone: 'light' as const,
      reverse: false,
      /*
        Escena animada en vez de la fotografía. La imagen era de archivo y
        genérica: no mostraba ningún sitio real de Drakotic, así que el marco gana
        con un dibujo que se mueve. `media` se mantiene poblado a propósito: si el
        editor pone la escena en «Ninguna» vuelve a aparecer la imagen sin tocar
        nada más.

        `metrics` y no `web`, aunque la sección hable de sitios web: la escena
        `web` ya es la celda grande del bento de servicios en esta MISMA página, y
        repetir el mismo dibujo dos veces se nota. El panel encaja igual de bien
        con lo que promete el texto —gestor de contenidos propio, tú actualizas
        sin depender de nadie— y mantiene una escena distinta por sección.
      */
      scene: 'metrics' as const,
      media: spotlightWebMediaId,
      points: [
        {
          title: 'Entrega en menos de un mes',
          description:
            'Con fecha acordada desde el primer día. Si el contenido llega a tiempo, el sitio sale a tiempo.',
        },
        {
          title: 'Dominio y hosting del primer año incluidos',
          description: 'Sin cargos que aparecen después. Lo que se cotiza es lo que se paga.',
        },
        {
          title: 'Pago a cuotas sin interés',
          description:
            'Para que el presupuesto no sea el motivo de seguir con una web que no funciona.',
        },
      ],
      links: [
        {
          link: {
            type: 'custom' as const,
            label: 'Ver el servicio',
            url: '/servicios/diseno-desarrollo-web',
            newTab: false,
            appearance: 'primary' as const,
          },
        },
      ],
    },
    {
      blockType: 'spotlight' as const,
      heading: 'IA Teté responde por WhatsApp cuando tú no puedes',
      intro:
        'Un asistente que atiende consultas, cotiza y agenda en Google Calendar sin intervención humana. Producto propio, en producción.',
      tone: 'dark' as const,
      reverse: true,
      /*
        `ia-tete.png` es una ilustración de archivo —personas genéricas, logos de
        WhatsApp, un "24/7"— y no una captura del producto, aunque el comentario
        de la subida diga lo contrario. Se sustituye por escena dibujada.

        `mobile` y no `contact`: la sección de flujo justo encima ya dramatiza la
        conversación en sí (mensajes → bot → calendario). Repetir un dibujo de
        chat dejaría dos veces la misma idea en la misma página. El teléfono
        cuenta la otra mitad de la historia —el producto viviendo en WhatsApp— y
        es un dibujo distinto.
      */
      scene: 'mobile' as const,
      media: spotlightIaMediaId,
      points: [
        {
          title: 'Cotiza y clasifica al cliente',
          description: 'Distingue quién pregunta por curiosidad de quién está listo para comprar.',
        },
        {
          title: 'Agenda directo en tu calendario',
          description: 'La cita queda puesta en Google Calendar, sin pasar por nadie del equipo.',
        },
        {
          title: 'Escala a una persona cuando hace falta',
          description: 'El bot sabe cuándo no sabe. Ahí pasa la conversación a quien corresponda.',
        },
      ],
      links: [
        {
          link: {
            type: 'custom' as const,
            label: 'Ver el servicio',
            url: '/servicios/automatizaciones-ia',
            newTab: false,
            appearance: 'primary' as const,
          },
        },
      ],
    },
    {
      blockType: 'servicesShowcase' as const,
      heading: 'Cuatro formas de resolverlo',
      intro:
        'Cada línea de trabajo tiene entregables definidos, plazo y acompañamiento después del lanzamiento.',
      layout: 'bento' as const,
      mode: 'all' as const,
    },
    {
      blockType: 'projectsShowcase' as const,
      heading: 'Proyectos funcionando en producción',
      intro: 'Cada caso cuenta el problema del cliente, qué construimos y qué cambió después.',
      /*
        Rejilla con desfase, no destacado grande.

        Las 14 portadas de portafolio miden 546×396 nativos. En el layout
        destacado la primera se estiraba a ~835px de ancho: un 53% de sobreescala,
        y por eso se veía enorme y pixelada. En la rejilla las tres caen a ~400px,
        por debajo del nativo, así que se ven nítidas.

        La rejilla además desfasa las tarjetas verticalmente, lo que da a la
        sección un movimiento que el destacado no tenía.
      */
      layout: 'grid' as const,
      mode: 'featured' as const,
      limit: 3,
      showAllLink: true,
    },
    /*
      Métricas, después de haber mostrado el trabajo.

      La portada no tenía ninguna cifra, y el bloque existía sin usarse. Las tres
      salen de PRODUCT.md y son verificables: 14 proyectos con cliente y año en el
      CMS, fundación en 2017, equipo de 7. Ninguna lleva el marcador de
      aproximada porque ninguna lo es — y no hay porcentajes de crecimiento ni
      número de clientes, que es justo lo que PRODUCT.md prohíbe afirmar.

      Va aquí a propósito: primero el trabajo, luego los números. Al contrario, las
      cifras piden confianza antes de haberla ganado.
    */
    {
      blockType: 'stats' as const,
      heading: 'Lo que hay detrás',
      items: [
        { value: 14, label: 'proyectos en producción' },
        { value: 9, label: 'años construyendo software' },
        { value: 7, label: 'personas en el equipo' },
      ],
    },
    {
      blockType: 'featureGrid' as const,
      heading: 'Por qué trabajar con nosotros',
      items: [
        {
          icon: 'users' as const,
          title: 'Equipo pequeño, contacto directo',
          description:
            'Hablas con quien construye tu proyecto. Sin capas de gestión intermedias que diluyan lo que pediste.',
        },
        {
          icon: 'map' as const,
          title: 'Especialistas en TravelTech',
          description:
            'Conocemos el sector turístico del Tolima: cómo opera, cuándo es temporada y qué pregunta el viajero.',
        },
        {
          icon: 'lightning' as const,
          title: 'Entrega en menos de un mes',
          description:
            'Para los planes de sitio web estándar, con el contenido listo. El cronograma se acuerda antes de empezar.',
        },
        {
          icon: 'handshake' as const,
          title: 'Pago a cuotas sin interés',
          description:
            'El esquema se define al firmar y queda escrito en la propuesta. Sin recargos posteriores.',
        },
        {
          icon: 'gear' as const,
          title: 'Tú administras el contenido',
          description:
            'Panel propio para editar textos, precios e imágenes. Con capacitación grabada para tu equipo.',
        },
        {
          icon: 'headset' as const,
          title: 'Soporte después de lanzar',
          description:
            'Acompañamos las primeras semanas en producción, que es cuando aparece lo que no se vio en pruebas.',
        },
      ],
    },
    {
      blockType: 'testimonialsBlock' as const,
      heading: 'Lo que dicen nuestros clientes',
      layout: 'grid' as const,
      mode: 'featured' as const,
      limit: 3,
    },
    {
      blockType: 'faq' as const,
      heading: 'Preguntas frecuentes',
      intro: 'Plazos, precios y qué pasa después de lanzar.',
      mode: 'all' as const,
      limit: 6,
    },
    {
      blockType: 'cta' as const,
      // Banda fotográfica a sangre: el cierre de la página con la misma fuerza
      // visual que el hero, en lugar de un panel con borde.
      variant: 'band' as const,
      media: ctaImageId,
      heading: '¿Empezamos?',
      body: 'Cuéntanos qué necesitas y te decimos con claridad si podemos ayudarte, cuánto tomaría y cuánto costaría.',
      links: [
        {
          link: {
            type: 'custom' as const,
            label: 'Hablemos',
            url: '/contacto',
            newTab: false,
            appearance: 'primary' as const,
          },
        },
        {
          link: {
            type: 'custom' as const,
            label: 'Escribir por WhatsApp',
            url: 'https://wa.link/xy64t9',
            newTab: true,
            appearance: 'secondary' as const,
          },
        },
      ],
    },
  ]

  const existingHome = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'home' } },
    limit: 1,
    overrideAccess: true,
    draft: true,
  })

  const homeData = {
    title: 'Inicio',
    slug: 'home',
    layout: homeLayout,
    showBreadcrumbs: false,
    _status: 'published' as const,
  }

  if (existingHome.docs[0]) {
    await payload.update({
      collection: 'pages',
      id: existingHome.docs[0].id,
      data: homeData,
      overrideAccess: true,
      context: CONTEXT,
    })
  } else {
    await payload.create({
      collection: 'pages',
      data: homeData,
      overrideAccess: true,
      context: CONTEXT,
    })
  }
  // Contado del array, no escrito a mano: el número anterior estaba fijo en el
  // texto y se quedó desfasado en cuanto se añadieron secciones.
  log(`  página de inicio con ${homeLayout.length} secciones`)

  /*
    ── Cabeceras de las páginas de listado ────────────────────────────────

    Un documento por ruta, con su slug reservado. El cuerpo de estas páginas lo
    genera el código —la rejilla de servicios, la de proyectos, el formulario—,
    pero el titular y la bajada son decisiones de marketing y estaban escritos
    en los componentes: cambiarlos exigía un despliegue.

    Van SIN bloques a propósito. Por eso `layout` dejó de ser obligatorio en la
    colección: exigir uno obligaba a añadir relleno que nadie renderiza.

    Los textos son los que ya estaban en el código, para que el cambio sea
    invisible en pantalla y solo mueva de sitio quién manda sobre ellos.
  */
  const CABECERAS: { slug: string; title: string; intro: string }[] = [
    {
      slug: 'servicios',
      title: 'Tecnología que resuelve problemas concretos de tu empresa',
      intro:
        'Cuatro líneas de trabajo. Cada una con entregables definidos, plazos claros y acompañamiento después del lanzamiento.',
    },
    {
      slug: 'portafolio',
      title: 'Proyectos que están funcionando en producción',
      intro: 'Cada caso cuenta el problema del cliente, qué construimos y qué cambió después.',
    },
    {
      slug: 'equipo',
      title: 'Un equipo pequeño que responde por su trabajo',
      intro:
        'Desde Ibagué construimos software para empresas de Colombia. Trabajamos de cerca, sin capas intermedias.',
    },
    {
      slug: 'contacto',
      title: 'Cuéntanos qué quieres construir',
      intro:
        'Respondemos en menos de 24 horas hábiles. Si es urgente, WhatsApp es el camino más rápido.',
    },
    {
      slug: 'blog',
      title: 'Lo que aprendemos construyendo',
      intro:
        'Notas técnicas, decisiones de arquitectura y lo que funciona (o no) automatizando procesos con inteligencia artificial.',
    },
    {
      slug: 'preguntas-frecuentes',
      title: 'Lo que nos preguntan antes de empezar',
      intro:
        'Plazos, precios, formas de pago y qué pasa después de lanzar. Si falta algo, escríbenos.',
    },
  ]

  for (const cab of CABECERAS) {
    const existente = await payload.find({
      collection: 'pages',
      where: { slug: { equals: cab.slug } },
      limit: 1,
      overrideAccess: true,
    })

    const datos = {
      title: cab.title,
      slug: cab.slug,
      intro: cab.intro,
      showBreadcrumbs: false,
      _status: 'published' as const,
    }

    if (existente.docs[0]) {
      await payload.update({
        collection: 'pages',
        id: existente.docs[0].id,
        data: datos,
        overrideAccess: true,
        context: CONTEXT,
      })
    } else {
      await payload.create({
        collection: 'pages',
        data: datos,
        overrideAccess: true,
        context: CONTEXT,
      })
    }
  }
  log(`  ${CABECERAS.length} cabeceras de listado editables`)

  log('▸ Seed completado')
  log('')
  log(`  Panel:    http://localhost:3000/admin`)
  log(`  Usuario:  ${adminEmail}`)
  log(`  Autor id: ${adminId}`)
  log('')

  process.exit(0)
}

main().catch((error) => {
  console.error('El seed falló:', error)
  process.exit(1)
})
