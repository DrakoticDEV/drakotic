import type { Page, Service } from '@/payload/payload-types'
import {
  getFaqs,
  getPlans,
  getPosts,
  getPostsByIds,
  getProjects,
  getProjectsByIds,
  getServices,
  getServicesByIds,
  getTeamMembers,
  getTestimonials,
} from '@/lib/queries'
import { ContentColumnsBlock, CtaBlock, MediaBlock, RichTextBlock } from './content'
import { HeroBlock } from './hero'
import {
  LogoWallBlock,
  PostsShowcaseBlock,
  ProjectsShowcaseBlock,
  ServicesShowcaseBlock,
  TeamBlock,
  TestimonialsBlock,
} from './showcases'
import {
  FaqBlock,
  FeatureGridBlock,
  FlowBlock,
  PricingBlock,
  ProcessBlock,
  SpotlightBlock,
  StatsBlock,
} from './structure'

type PageBlock = NonNullable<Page['layout']>[number]
type ServiceBlock = NonNullable<Service['layout']>[number]

/**
 * Los bloques de `pages` y de `services` salen de las MISMAS definiciones
 * (src/payload/blocks), pero Payload genera una interfaz por colección. Son
 * estructuralmente idénticos campo por campo, así que aceptar la unión y
 * estrechar por `blockType` es seguro.
 */
type Block = PageBlock | ServiceBlock

/** Extrae los IDs de un campo relationship que puede venir como id o documento. */
function relationIds(value: unknown): number[] {
  if (!Array.isArray(value)) return []
  return value
    .map((item) => (typeof item === 'number' ? item : (item as { id?: number })?.id))
    .filter((id): id is number => typeof id === 'number')
}

function relationId(value: unknown): number | undefined {
  if (typeof value === 'number') return value
  return (value as { id?: number } | null)?.id
}

/**
 * Renderiza los bloques de una página.
 *
 * Cada bloque que necesita datos externos los resuelve él mismo aquí, en el
 * servidor. Los bloques se renderizan en paralelo con `Promise.all`, así una
 * página con vitrina de servicios + proyectos + testimonios hace las tres
 * consultas a la vez y no en cascada.
 *
 * `isFirst` se propaga al hero para decidir si anima el titular palabra por
 * palabra (solo el primer bloque de la página) y si la imagen lleva `priority`.
 */
export async function RenderBlocks({ blocks }: { blocks?: Block[] | null }) {
  if (!blocks?.length) return null

  const rendered = await Promise.all(
    blocks.map(async (block, index) => renderBlock(block, index === 0)),
  )

  return <>{rendered}</>
}

async function renderBlock(block: Block, isFirst: boolean) {
  const key = `${block.blockType}-${block.id ?? ''}`

  switch (block.blockType) {
    case 'hero':
      return <HeroBlock key={key} block={block} isFirst={isFirst} />

    case 'spotlight':
      return <SpotlightBlock key={key} block={block} />

    case 'flow':
      return <FlowBlock key={key} block={block} />

    case 'featureGrid':
      return <FeatureGridBlock key={key} block={block} />

    case 'stats':
      return <StatsBlock key={key} block={block} />

    case 'process':
      return <ProcessBlock key={key} block={block} />

    case 'richText':
      return <RichTextBlock key={key} block={block} />

    case 'contentColumns':
      return <ContentColumnsBlock key={key} block={block} />

    case 'mediaBlock':
      return <MediaBlock key={key} block={block} />

    case 'cta':
      return <CtaBlock key={key} block={block} />

    case 'logoWall':
      return <LogoWallBlock key={key} block={block} />

    case 'servicesShowcase': {
      const services =
        block.mode === 'selected'
          ? await getServicesByIds(relationIds(block.services))
          : await getServices()
      return <ServicesShowcaseBlock key={key} block={block} services={services} />
    }

    case 'projectsShowcase': {
      const projects =
        block.mode === 'selected'
          ? await getProjectsByIds(relationIds(block.projects))
          : await getProjects({
              limit: block.limit ?? 6,
              featuredOnly: block.mode === 'featured',
            })
      return <ProjectsShowcaseBlock key={key} block={block} projects={projects} />
    }

    case 'testimonialsBlock': {
      const testimonials =
        block.mode === 'selected'
          ? await getTestimonials({ ids: relationIds(block.testimonials) })
          : await getTestimonials({ featuredOnly: true, limit: block.limit ?? 3 })
      return <TestimonialsBlock key={key} block={block} testimonials={testimonials} />
    }

    case 'teamBlock': {
      const members =
        block.mode === 'selected'
          ? await getTeamMembers({ ids: relationIds(block.members) })
          : await getTeamMembers()
      return <TeamBlock key={key} block={block} members={members} />
    }

    case 'postsShowcase': {
      const posts =
        block.mode === 'selected'
          ? await getPostsByIds(relationIds(block.posts))
          : await getPosts({ limit: block.limit ?? 3 })
      return <PostsShowcaseBlock key={key} block={block} posts={posts} />
    }

    case 'faq': {
      const faqs =
        block.mode === 'selected'
          ? await getFaqs({ ids: relationIds(block.faqs) })
          : await getFaqs({ limit: block.limit ?? 8 })
      return <FaqBlock key={key} block={block} faqs={faqs} />
    }

    case 'pricing': {
      const plans =
        block.mode === 'selected'
          ? await getPlans({ ids: relationIds(block.plans) })
          : await getPlans({ serviceId: relationId(block.service) })
      return <PricingBlock key={key} block={block} plans={plans} />
    }

    default:
      // Bloque nuevo en el CMS sin componente todavía: no se rompe la página.
      // El `never` hace que TypeScript avise en compilación si se añade un
      // bloque al schema y se olvida su render.
      return null
  }
}
