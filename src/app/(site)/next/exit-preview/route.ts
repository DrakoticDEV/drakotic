import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import type { NextRequest } from 'next/server'

/** Sale del modo borrador y vuelve a la versión publicada. */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const path = searchParams.get('path') || '/'

  const draft = await draftMode()
  draft.disable()

  redirect(path.startsWith('/') && !path.startsWith('//') ? path : '/')
}
