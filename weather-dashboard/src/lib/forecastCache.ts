import type { WeatherData } from '../types/weather'

/** HIT: served from cache. MISS: fetched upstream. COALESCED: shared a fetch already in flight. */
export type CacheStatus = 'HIT' | 'MISS' | 'COALESCED'

export interface CacheStats {
  requests: number
  hits: number
  coalesced: number
  upstreamCalls: number
  hitRate: number // share of requests answered without a new upstream call, 3 decimals
}

export interface ForecastCache {
  get(lat: number, lon: number): Promise<{ data: WeatherData; status: CacheStatus }>
  stats(): CacheStats
  size(): number
}

interface Options {
  fetcher: (lat: number, lon: number) => Promise<WeatherData>
  ttlMs?: number
  maxEntries?: number // bounds memory: the endpoint is public
  now?: () => number
}

// 2 decimals ≈ 1.1 km, so everyone looking at the same town shares one entry.
function cacheKey(lat: number, lon: number): string {
  return `${lat.toFixed(2)},${lon.toFixed(2)}`
}

export function createForecastCache({
  fetcher,
  ttlMs = 15 * 60_000,
  maxEntries = 1000,
  now = Date.now,
}: Options): ForecastCache {
  const entries = new Map<string, { data: WeatherData; storedAt: number }>()
  // Fetches still running, so simultaneous misses for one location share a single upstream call.
  const inFlight = new Map<string, Promise<WeatherData>>()
  let requests = 0
  let hits = 0
  let coalesced = 0
  let upstreamCalls = 0

  async function fetchAndStore(key: string, lat: number, lon: number): Promise<WeatherData> {
    try {
      const data = await fetcher(lat, lon)
      // Map keeps insertion order, so re-inserting makes this the newest entry
      // and the first key is always the oldest one to evict.
      entries.delete(key)
      entries.set(key, { data, storedAt: now() })
      if (entries.size > maxEntries) entries.delete(entries.keys().next().value!)
      return data
    } finally {
      inFlight.delete(key)
    }
  }

  return {
    async get(lat, lon) {
      requests++
      const key = cacheKey(lat, lon)

      const entry = entries.get(key)
      if (entry && now() - entry.storedAt <= ttlMs) {
        hits++
        return { data: entry.data, status: 'HIT' }
      }

      const pending = inFlight.get(key)
      if (pending) {
        coalesced++
        return { data: await pending, status: 'COALESCED' }
      }

      upstreamCalls++
      const fetching = fetchAndStore(key, lat, lon)
      inFlight.set(key, fetching)
      return { data: await fetching, status: 'MISS' }
    },

    stats() {
      const saved = hits + coalesced
      const hitRate = requests === 0 ? 0 : Math.round((saved / requests) * 1000) / 1000
      return { requests, hits, coalesced, upstreamCalls, hitRate }
    },

    size() {
      return entries.size
    },
  }
}
