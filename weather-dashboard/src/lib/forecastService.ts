import { createForecastCache } from './forecastCache'
import { fetchForecast } from './openMeteo'

// One cache per server process, shared by every request the process handles.
export const forecastCache = createForecastCache({ fetcher: fetchForecast })

// Returns null unless both values are finite numbers inside the valid lat/lon ranges.
export function parseCoords(params: URLSearchParams): { lat: number; lon: number } | null {
  const rawLat = params.get('lat')
  const rawLon = params.get('lon')
  if (!rawLat?.trim() || !rawLon?.trim()) return null
  const lat = Number(rawLat)
  const lon = Number(rawLon)
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null
  if (Math.abs(lat) > 90 || Math.abs(lon) > 180) return null
  return { lat, lon }
}
