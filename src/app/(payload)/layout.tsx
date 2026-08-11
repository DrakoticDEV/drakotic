import config from '@payload-config'
import '@payloadcms/next/css'
import { handleServerFunctions, RootLayout } from '@payloadcms/next/layouts'
import type { ServerFunctionClient } from 'payload'
import React from 'react'

import { importMap } from './admin/importMap.js'
import './custom.css'

/**
 * Root layout del panel de administración.
 *
 * Es un root layout independiente (renderiza su propio <html>) gracias a los
 * route groups de Next: `(payload)` y `(site)` no comparten nada. Eso es
 * deliberado — el CSS de Tailwind del sitio no debe filtrarse al panel ni el
 * de Payload al sitio.
 */
const serverFunction: ServerFunctionClient = async function (args) {
  'use server'
  return handleServerFunctions({ ...args, config, importMap })
}

export default function PayloadLayout({ children }: { children: React.ReactNode }) {
  return (
    <RootLayout config={config} importMap={importMap} serverFunction={serverFunction}>
      {children}
    </RootLayout>
  )
}
