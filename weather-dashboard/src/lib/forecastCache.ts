import type { WeatherData } from '../types/weather'

export interface CacheStats {
  requests: number
  hits: number
  upstreamCalls: number
  hitRate: number // hits / requests, 3 decimals
}

export interface ForecastCache {
  get(lat: number, lon: number): Promise<{ data: WeatherData; hit: boolean }>
  stats(): CacheStats
}

interface Options {
  fetcher: (lat: number, lon: number) => Promise<WeatherData>
  ttlMs?: number
  now?: () => number
}

// 2 decimals ≈ 1.1 km, so everyone looking at the same town shares one entry.
function cacheKey(lat: number, lon: number): string {
  return `${lat.toFixed(2)},${lon.toFixed(2)}`
}

export function createForecastCache({ fetcher, ttlMs = 15 * 60_000, now = Date.now }: Options): ForecastCache {
  const entries = new Map<string, { data: WeatherData; storedAt: number }>()
  let requests = 0
  let hits = 0
  let upstreamCalls = 0

  return {
    async get(lat, lon) {
      requests++
      const key = cacheKey(lat, lon)
      const entry = entries.get(key)
      if (entry && now() - entry.storedAt <= ttlMs) {
        hits++
        return { data: entry.data, hit: true }
      }
      upstreamCalls++
      const data = await fetcher(lat, lon)
      entries.set(key, { data, storedAt: now() })
      return { data, hit: false }
    },

    stats() {
      const hitRate = requests === 0 ? 0 : Math.round((hits / requests) * 1000) / 1000
      return { requests, hits, upstreamCalls, hitRate }
    },
  }
}
