import { PageTransition } from '@/components/motion/page-transition'

/**
 * `template.tsx` se vuelve a montar en cada navegación (a diferencia de
 * `layout.tsx`, que persiste). Es el punto exacto donde encaja la transición de
 * entrada entre páginas sin interceptar el router.
 */
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return <PageTransition>{children}</PageTransition>
}
