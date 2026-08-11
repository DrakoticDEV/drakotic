import type { Metadata } from 'next'
import { PageHeader } from '@/components/layout/page-header'
import { Stagger, StaggerItem } from '@/components/motion/reveal'
import { Section } from '@/components/ui/section'
import { TeamCard } from '@/features/shared/cards'
import { getPageHeader, getSettings, getTeamMembers } from '@/lib/queries'
import { breadcrumbsFor, buildMetadata } from '@/lib/seo'
import { ROUTES } from '@/lib/site'
import { cn } from '@/lib/utils'

export const revalidate = 3600

/**
 * Orden de presentación por área.
 *
 * Ya no hay un mapa de etiquetas: cuando cada área era un titular de sección
 * hacía falta, pero el cargo de cada persona ya dice el área
 * («Desarrollador Backend», «Diseñadora UX/UI») y repetirlo arriba era ruido.
 * Esto solo ordena.
 */
const AREA_ORDER = ['direccion', 'desarrollo', 'diseno', 'comunicacion', 'comercial']

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings().catch(() => null)

  return buildMetadata({
    fallbackTitle: 'Equipo',
    fallbackDescription:
      'El equipo de Drakotic: desarrollo, diseño, comunicación y comercial. Una empresa de tecnología con base en Ibagué, Tolima.',
    path: ROUTES.team,
    settings,
  })
}

export default async function TeamPage() {
  // En paralelo: son dos consultas independientes y en cascada sumaban latencia
  // sin motivo.
  /*
    El respaldo de la bajada sigue siendo `settings.shortDescription`, no una
    cadena suelta: si nadie ha escrito la cabecera en el panel, la descripción
    corta de la empresa es lo más cercano y ya está en el CMS.
  */
  const [members, settings] = await Promise.all([getTeamMembers(), getSettings().catch(() => null)])

  const cabecera = await getPageHeader('equipo', {
    title: 'Un equipo pequeño que responde por su trabajo',
    intro:
      settings?.shortDescription ||
      'Desde Ibagué construimos software para empresas de Colombia. Trabajamos de cerca, sin capas intermedias.',
  })

  /**
   * Una sola rejilla, ordenada por área.
   *
   * Antes había una sección por área, cada una con su titular y su propia
   * rejilla. Con 7 personas repartidas en 4 áreas el resultado eran tres filas
   * de UNA tarjeta con tres cuartos de fila vacíos: unos 1.800px de página casi
   * en blanco.
   *
   * Se conserva el criterio —agrupar por «quién hace qué»— pero como ORDEN
   * dentro de una única rejilla. El área ya viaja en el cargo de cada persona
   * («Desarrollador Backend», «Diseñadora UX/UI»), así que el titular de sección
   * era además información repetida.
   */
  const ordered = [...members].sort((a, b) => {
    const ia = AREA_ORDER.indexOf(a.area ?? '')
    const ib = AREA_ORDER.indexOf(b.area ?? '')
    // Un área no listada va al final en lugar de colarse al principio con -1.
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib)
  })

  return (
    <>
      <PageHeader
        scene="team"
        title={cabecera.title}
        intro={cabecera.intro}
        breadcrumbs={breadcrumbsFor({ name: 'Equipo', href: ROUTES.team })}
      />

      {ordered.length > 0 ? (
        <Section>
          {/*
            `items-start` es lo que permite el desfase: con la alineación por
            defecto la rejilla estira cada fila a la altura de su pieza más alta y
            los `mt` no se notan.
          */}
          <Stagger
            as="ul"
            className="grid grid-cols-2 items-start gap-x-6 gap-y-12 md:grid-cols-3 lg:grid-cols-4"
          >
            {ordered.map((member, index) => (
              /*
                El interés visual sale del DESFASE, no de una capa de color.

                El halo por ficha que había aquí se retiró: siete manchones
                difuminados detrás de las tarjetas no se leían como diseño sino
                como suciedad, y competían con los retratos, que son el contenido.

                En su lugar las columnas arrancan a alturas distintas. El ciclo es
                de cuatro —igual que las columnas de la rejilla— para que cada
                columna tenga SU altura y no se repita el patrón. Solo desde `md`:
                en dos columnas el desfase deja huecos en vez de ritmo.
              */
              <StaggerItem
                as="li"
                key={member.id}
                index={index}
                className={cn(
                  'relative',
                  ['md:mt-0', 'md:mt-10', 'md:mt-4', 'md:mt-14'][index % 4],
                )}
              >
                {/*
                  Flotación desfasada. Va en un envoltorio y no en la tarjeta,
                  porque la tarjeta usa `transform` para el salto al hover: dos
                  animaciones de transform en el mismo elemento se sobrescriben.
                */}
                <div
                  className="scene-layer"
                  style={
                    {
                      '--dur': ['13s', '9s', '17s', '11s'][index % 4],
                      '--lift': ['9px', '6px', '12px', '7px'][index % 4],
                    } as React.CSSProperties
                  }
                >
                  <TeamCard member={member} />
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </Section>
      ) : null}

      {members.length === 0 ? (
        <Section>
          <div className="rounded-card border border-dashed border-[var(--border-default)] px-6 py-16 text-center">
            <p className="font-display text-lg text-[var(--text-primary)]">
              El equipo aún no se ha cargado en el CMS
            </p>
          </div>
        </Section>
      ) : null}
    </>
  )
}
