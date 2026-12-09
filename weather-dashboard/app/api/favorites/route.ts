import { getFavorites, replaceFavorites } from '../../../src/lib/db'
import { normalizeSyncCode } from '../../../src/lib/syncCode'
import { parseCities, MAX_FAVORITES } from '../../../src/lib/validation'

const unknownCode = () => Response.json({ error: 'Unknown sync code' }, { status: 404 })
const codeFrom = (request: Request) => normalizeSyncCode(request.headers.get('x-sync-code') ?? '')

export async function GET(request: Request) {
  const code = codeFrom(request)
  if (!code) return unknownCode()
  const cities = await getFavorites(code)
  if (!cities) return unknownCode()
  return Response.json(cities, { headers: { 'Cache-Control': 'no-store' } })
}

export async function PUT(request: Request) {
  const code = codeFrom(request)
  if (!code) return unknownCode()
  const cities = parseCities(await request.json().catch(() => null))
  if (!cities) {
    return Response.json({ error: `Body must be an array of at most ${MAX_FAVORITES} cities` }, { status: 400 })
  }
  if (!(await replaceFavorites(code, cities))) return unknownCode()
  return new Response(null, { status: 204 })
}
