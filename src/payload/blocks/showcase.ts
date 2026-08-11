import type { Block } from 'payload'

/**
 * Bloques que traen contenido de otras colecciones.
 *
 * Todos siguen el mismo patrón `mode`: automático (lo más reciente / destacado)
 * o manual (selección explícita). El modo automático evita que el editor tenga
 * que volver a cada página cada vez que publica un proyecto nuevo.
 */

export const ServicesShowcaseBlock: Block = {
  slug: 'servicesShowcase',
  labels: { singular: 'Vitrina de servicios', plural: 'Vitrinas de servicios' },
  fields: [
    { name: 'heading', type: 'text', required: true, label: 'Titular', maxLength: 80 },
    { name: 'intro', type: 'textarea', label: 'Introducción', maxLength: 220 },
    {
      name: 'layout',
      type: 'select',
      defaultValue: 'bento',
      required: true,
      label: 'Disposición',
      options: [
        { label: 'Bento asimétrico', value: 'bento' },
        { label: 'Lista con divisiones', value: 'list' },
        { label: 'Rejilla uniforme', value: 'grid' },
      ],
    },
    {
      name: 'mode',
      type: 'select',
      defaultValue: 'all',
      required: true,
      label: 'Qué servicios mostrar',
      options: [
        { label: 'Todos, en su orden', value: 'all' },
        { label: 'Solo los seleccionados', value: 'selected' },
      ],
    },
    {
      name: 'services',
      type: 'relationship',
      relationTo: 'services',
      hasMany: true,
      label: 'Servicios',
      admin: { condition: (_, siblingData) => siblingData?.mode === 'selected' },
    },
  ],
}

export const ProjectsShowcaseBlock: Block = {
  slug: 'projectsShowcase',
  labels: { singular: 'Vitrina de proyectos', plural: 'Vitrinas de proyectos' },
  fields: [
    { name: 'heading', type: 'text', required: true, label: 'Titular', maxLength: 80 },
    { name: 'intro', type: 'textarea', label: 'Introducción', maxLength: 220 },
    {
      name: 'layout',
      type: 'select',
      defaultValue: 'featured',
      required: true,
      label: 'Disposición',
      options: [
        { label: 'Destacado grande + secundarios', value: 'featured' },
        { label: 'Rejilla', value: 'grid' },
        { label: 'Carrusel horizontal', value: 'carousel' },
      ],
    },
    {
      name: 'mode',
      type: 'select',
      defaultValue: 'featured',
      required: true,
      label: 'Qué proyectos mostrar',
      options: [
        { label: 'Los marcados como destacados', value: 'featured' },
        { label: 'Los más recientes', value: 'recent' },
        { label: 'Solo los seleccionados', value: 'selected' },
      ],
    },
    {
      name: 'projects',
      type: 'relationship',
      relationTo: 'projects',
      hasMany: true,
      label: 'Proyectos',
      admin: { condition: (_, siblingData) => siblingData?.mode === 'selected' },
    },
    {
      name: 'limit',
      type: 'number',
      defaultValue: 6,
      min: 1,
      max: 12,
      label: 'Máximo a mostrar',
      admin: { condition: (_, siblingData) => siblingData?.mode !== 'selected' },
    },
    {
      name: 'showAllLink',
      type: 'checkbox',
      defaultValue: true,
      label: 'Mostrar enlace a todo el portafolio',
    },
  ],
}

export const TestimonialsBlock: Block = {
  slug: 'testimonialsBlock',
  labels: { singular: 'Testimonios', plural: 'Testimonios' },
  fields: [
    { name: 'heading', type: 'text', required: true, label: 'Titular', maxLength: 80 },
    {
      name: 'layout',
      type: 'select',
      defaultValue: 'grid',
      label: 'Disposición',
      options: [
        { label: 'Rejilla', value: 'grid' },
        { label: 'Uno grande destacado', value: 'single' },
        { label: 'Carrusel', value: 'carousel' },
      ],
    },
    {
      name: 'mode',
      type: 'select',
      defaultValue: 'featured',
      required: true,
      label: 'Qué testimonios mostrar',
      options: [
        { label: 'Los destacados', value: 'featured' },
        { label: 'Solo los seleccionados', value: 'selected' },
      ],
    },
    {
      name: 'testimonials',
      type: 'relationship',
      relationTo: 'testimonials',
      hasMany: true,
      label: 'Testimonios',
      admin: { condition: (_, siblingData) => siblingData?.mode === 'selected' },
    },
    { name: 'limit', type: 'number', defaultValue: 3, min: 1, max: 9, label: 'Máximo a mostrar' },
  ],
}

export const TeamBlock: Block = {
  slug: 'teamBlock',
  labels: { singular: 'Equipo', plural: 'Equipo' },
  fields: [
    { name: 'heading', type: 'text', required: true, label: 'Titular', maxLength: 80 },
    { name: 'intro', type: 'textarea', label: 'Introducción', maxLength: 260 },
    {
      name: 'mode',
      type: 'select',
      defaultValue: 'all',
      required: true,
      label: 'Qué miembros mostrar',
      options: [
        { label: 'Todo el equipo', value: 'all' },
        { label: 'Solo los seleccionados', value: 'selected' },
      ],
    },
    {
      name: 'members',
      type: 'relationship',
      relationTo: 'team-members',
      hasMany: true,
      label: 'Miembros',
      admin: { condition: (_, siblingData) => siblingData?.mode === 'selected' },
    },
  ],
}

export const PostsShowcaseBlock: Block = {
  slug: 'postsShowcase',
  labels: { singular: 'Vitrina de blog', plural: 'Vitrinas de blog' },
  fields: [
    { name: 'heading', type: 'text', required: true, label: 'Titular', maxLength: 80 },
    { name: 'intro', type: 'textarea', label: 'Introducción', maxLength: 200 },
    {
      name: 'mode',
      type: 'select',
      defaultValue: 'recent',
      required: true,
      label: 'Qué artículos mostrar',
      options: [
        { label: 'Los más recientes', value: 'recent' },
        { label: 'Solo los seleccionados', value: 'selected' },
      ],
    },
    {
      name: 'posts',
      type: 'relationship',
      relationTo: 'posts',
      hasMany: true,
      label: 'Artículos',
      admin: { condition: (_, siblingData) => siblingData?.mode === 'selected' },
    },
    { name: 'limit', type: 'number', defaultValue: 3, min: 1, max: 9, label: 'Máximo a mostrar' },
  ],
}
