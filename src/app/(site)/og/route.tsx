import { ImageResponse } from 'next/og'
import { getSettings } from '@/lib/queries'
import { SITE } from '@/lib/site'

/**
 * Imagen de Open Graph por defecto, en una ruta ESTABLE: `/og`.
 *
 * Antes era `opengraph-image.tsx` (file-convention de Next). Se cambió por un
 * route handler por un problema medido: Next sirve la imagen del
 * file-convention en una URL con hash y solo la inyecta en el segmento donde
 * vive el archivo. Las rutas hijas que definen su propio `openGraph` —todas las
 * de este sitio, porque `buildMetadata` lo hace— se quedaban sin `og:image`, y
 * al compartir /equipo o /contacto no aparecía ninguna imagen.
 *
 * Con una ruta fija, `buildMetadata` puede referenciarla siempre y de forma
 * determinista.
 *
 * El texto sale de los ajustes reales: si el editor cambia el título por
 * defecto, la imagen que se ve al compartir cambia con él.
 *
 * Sin fuente personalizada a propósito: cargarla implicaría un fetch del archivo
 * en cada generación, y la ganancia visual no compensa la latencia en una imagen
 * que solo ven los rastreadores sociales.
 */

// Se regenera como máximo una vez al día: el contenido casi nunca cambia.
export const revalidate = 86400

export async function GET() {
  const settings = await getSettings().catch(() => null)

  const title = settings?.defaultTitle || `${SITE.name} — ${SITE.tagline}`
  const description = settings?.defaultDescription || SITE.description

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px',
          backgroundColor: '#08070c',
          // Halo del violeta de marca, coherente con el hero del sitio.
          backgroundImage:
            'radial-gradient(900px 420px at 78% -12%, rgba(98,84,231,0.38), transparent 70%)',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ width: '13px', height: '13px', borderRadius: '50%', backgroundColor: '#ff7426' }} />
          <div style={{ fontSize: '31px', fontWeight: 700, color: '#f6f5fa', letterSpacing: '-0.02em' }}>
            Drakotic
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div
            style={{
              fontSize: '66px',
              fontWeight: 700,
              lineHeight: 1.06,
              letterSpacing: '-0.035em',
              color: '#f6f5fa',
              maxWidth: '940px',
            }}
          >
            {title}
          </div>
          <div style={{ fontSize: '28px', lineHeight: 1.45, color: '#a9a6bb', maxWidth: '820px' }}>
            {description.length > 130 ? `${description.slice(0, 130).trimEnd()}…` : description}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '18px', fontSize: '22px', color: '#7b7891' }}>
          <span>drakotic.co</span>
          <span style={{ color: '#3b3950' }}>·</span>
          <span>Ibagué, Tolima</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  )
}
