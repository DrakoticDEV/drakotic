import type { Block } from 'payload'
import {
  ContentColumnsBlock,
  CtaBlock,
  LogoWallBlock,
  MediaBlock,
  RichTextBlock,
} from './content'
import {
  PostsShowcaseBlock,
  ProjectsShowcaseBlock,
  ServicesShowcaseBlock,
  TeamBlock,
  TestimonialsBlock,
} from './showcase'
import {
  FaqBlock,
  FeatureGridBlock,
  FlowBlock,
  HeroBlock,
  PricingBlock,
  ProcessBlock,
  SpotlightBlock,
  StatsBlock,
} from './structure'

export * from './content'
export * from './showcase'
export * from './structure'

/**
 * Bloques disponibles para construir páginas completas desde el CMS.
 * El orden aquí es el orden del selector en el panel: primero lo que se usa más.
 */
export const pageBlocks: Block[] = [
  HeroBlock,
  SpotlightBlock,
  FlowBlock,
  ServicesShowcaseBlock,
  FeatureGridBlock,
  ProjectsShowcaseBlock,
  StatsBlock,
  TestimonialsBlock,
  ProcessBlock,
  PricingBlock,
  FaqBlock,
  RichTextBlock,
  ContentColumnsBlock,
  MediaBlock,
  LogoWallBlock,
  TeamBlock,
  PostsShowcaseBlock,
  CtaBlock,
]

/**
 * Subconjunto para el cuerpo de un servicio: sin hero (lo aporta la plantilla
 * de la página de servicio) y sin vitrina de servicios (evita que un servicio
 * se liste dentro de sí mismo).
 */
export const serviceBlocks: Block[] = [
  SpotlightBlock,
  FeatureGridBlock,
  ProcessBlock,
  PricingBlock,
  ProjectsShowcaseBlock,
  StatsBlock,
  TestimonialsBlock,
  FaqBlock,
  RichTextBlock,
  ContentColumnsBlock,
  MediaBlock,
  CtaBlock,
]
