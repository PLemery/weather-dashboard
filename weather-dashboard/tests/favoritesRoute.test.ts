// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { City } from '../src/types/weather'

// In-memory stand-in for the Postgres-backed store
const profiles = new Map<string, City[]>()
vi.mock('../src/lib/db', () => ({
  createProfile: async (code: string) => {
    if (profiles.has(code)) return false
    profiles.set(code, [])
    return true
  },
  getFavorites: async (code: string) => profiles.get(code) ?? null,
  replaceFavorites: async (code: string, cities: City[]) => {
    if (!profiles.has(code)) return false
    profiles.set(code, cities)
    return true
  },
}))

const { POST: createProfile } = await import('../app/api/profile/route')
const { GET, PUT } = await import('../app/api/favorites/route')

const city = (name: string): City => ({ id: `id-${name}`, name, latitude: 1, longitude: 2, country: 'US' })
const get = (code: string) => GET(new Request('http://localhost/api/favorites', { headers: { 'x-sync-code': code } }))
const put = (code: string, body: unknown) =>
  PUT(new Request('http://localhost/api/favorites', {
    method: 'PUT',
    headers: { 'x-sync-code': code, 'content-type': 'application/json' },
    body: JSON.stringify(body),
  }))

beforeEach(() => profiles.clear())

describe('favorites API', () => {
  it('creates a profile, saves cities and returns them in order', async () => {
    const res = await createProfile()
    expect(res.status).toBe(201)
    const { code } = await res.json()
    expect(code).toMatch(/^[0-9A-Z]{4}-[0-9A-Z]{4}$/)

    expect((await put(code, [city('Paris'), city('Oslo')])).status).toBe(204)
    const listed = await get(code)
    expect(listed.status).toBe(200)
    expect((await listed.json()).map((c: City) => c.name)).toEqual(['Paris', 'Oslo'])
  })

  it('accepts the code in lowercase without the dash', async () => {
    const { code } = await (await createProfile()).json()
    expect((await put(code.toLowerCase().replace('-', ''), [city('Rome')])).status).toBe(204)
    expect((await (await get(code)).json())[0].name).toBe('Rome')
  })

  it('returns 404 for an unknown or malformed code', async () => {
    expect((await get('AAAA-BBBB')).status).toBe(404)
    expect((await get('nope')).status).toBe(404)
    expect((await put('AAAA-BBBB', [])).status).toBe(404)
  })

  it('rejects more than 20 cities with 400', async () => {
    const { code } = await (await createProfile()).json()
    const many = Array.from({ length: 21 }, (_, i) => city(`C${i}`))
    expect((await put(code, many)).status).toBe(400)
  })

  it.each([
    ['not an array', { name: 'Paris' }],
    ['missing name', [{ id: 'x', latitude: 1, longitude: 2, country: 'US' }]],
    ['non-numeric latitude', [{ ...city('Paris'), latitude: 'north' }]],
  ])('rejects a body that is %s with 400', async (_label, body) => {
    const { code } = await (await createProfile()).json()
    expect((await put(code, body)).status).toBe(400)
  })

  it('drops unknown keys before storing', async () => {
    const { code } = await (await createProfile()).json()
    await put(code, [{ ...city('Paris'), admin1: 'Île-de-France', extra: 'x' }])
    expect((await (await get(code)).json())[0]).toEqual({ ...city('Paris'), admin1: 'Île-de-France' })
  })
})
