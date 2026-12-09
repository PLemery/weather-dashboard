import type { City } from '../types/weather'

export const MAX_FAVORITES = 20

const isText = (v: unknown): v is string => typeof v === 'string'
const isCoord = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)

/** The City[] in a request body with unknown keys dropped, or null if it isn't one. */
export function parseCities(body: unknown): City[] | null {
  if (!Array.isArray(body) || body.length > MAX_FAVORITES) return null
  const cities: City[] = []
  for (const item of body) {
    if (typeof item !== 'object' || item === null) return null
    const { id, name, country, latitude, longitude, admin1 } = item as Record<string, unknown>
    if (!isText(id) || !isText(name) || !isText(country) || !isCoord(latitude) || !isCoord(longitude)) return null
    if (admin1 !== undefined && !isText(admin1)) return null
    cities.push({ id, name, country, latitude, longitude, ...(admin1 !== undefined && { admin1 }) })
  }
  return cities
}
