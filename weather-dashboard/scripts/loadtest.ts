/**
 * Replays a repeatable mix of forecast requests against a running server and
 * reports how many of them the cache answered without calling Open-Meteo.
 *
 *   npm start                     # in one terminal (fresh process = empty cache)
 *   npm run loadtest              # in another; BASE_URL, REQUESTS, SEED, CONCURRENCY optional
 */
import { pathToFileURL } from 'node:url'

export interface LoadCity { name: string; lat: number; lon: number }

// The first 10 are the "popular" cities and receive 60% of the traffic.
export const CITIES: LoadCity[] = [
  { name: 'New York', lat: 40.71, lon: -74.01 }, { name: 'London', lat: 51.51, lon: -0.13 },
  { name: 'Tokyo', lat: 35.68, lon: 139.69 }, { name: 'Los Angeles', lat: 34.05, lon: -118.24 },
  { name: 'Chicago', lat: 41.88, lon: -87.63 }, { name: 'Paris', lat: 48.86, lon: 2.35 },
  { name: 'Toronto', lat: 43.65, lon: -79.38 }, { name: 'Sydney', lat: -33.87, lon: 151.21 },
  { name: 'Berlin', lat: 52.52, lon: 13.41 }, { name: 'Columbus', lat: 39.96, lon: -83.0 },
  { name: 'Houston', lat: 29.76, lon: -95.37 }, { name: 'Phoenix', lat: 33.45, lon: -112.07 },
  { name: 'Seattle', lat: 47.61, lon: -122.33 }, { name: 'Denver', lat: 39.74, lon: -104.99 },
  { name: 'Boston', lat: 42.36, lon: -71.06 }, { name: 'Miami', lat: 25.76, lon: -80.19 },
  { name: 'Atlanta', lat: 33.75, lon: -84.39 }, { name: 'Austin', lat: 30.27, lon: -97.74 },
  { name: 'San Francisco', lat: 37.77, lon: -122.42 }, { name: 'Minneapolis', lat: 44.98, lon: -93.27 },
  { name: 'Detroit', lat: 42.33, lon: -83.05 }, { name: 'Nashville', lat: 36.16, lon: -86.78 },
  { name: 'Portland', lat: 45.52, lon: -122.68 }, { name: 'Las Vegas', lat: 36.17, lon: -115.14 },
  { name: 'Vancouver', lat: 49.28, lon: -123.12 }, { name: 'Montreal', lat: 45.5, lon: -73.57 },
  { name: 'Mexico City', lat: 19.43, lon: -99.13 }, { name: 'São Paulo', lat: -23.55, lon: -46.63 },
  { name: 'Buenos Aires', lat: -34.6, lon: -58.38 }, { name: 'Madrid', lat: 40.42, lon: -3.7 },
  { name: 'Rome', lat: 41.9, lon: 12.5 }, { name: 'Amsterdam', lat: 52.37, lon: 4.9 },
  { name: 'Dublin', lat: 53.35, lon: -6.26 }, { name: 'Stockholm', lat: 59.33, lon: 18.07 },
  { name: 'Vienna', lat: 48.21, lon: 16.37 }, { name: 'Istanbul', lat: 41.01, lon: 28.98 },
  { name: 'Cairo', lat: 30.04, lon: 31.24 }, { name: 'Lagos', lat: 6.52, lon: 3.38 },
  { name: 'Nairobi', lat: -1.29, lon: 36.82 }, { name: 'Cape Town', lat: -33.92, lon: 18.42 },
  { name: 'Dubai', lat: 25.2, lon: 55.27 }, { name: 'Mumbai', lat: 19.08, lon: 72.88 },
  { name: 'Delhi', lat: 28.61, lon: 77.21 }, { name: 'Singapore', lat: 1.35, lon: 103.82 },
  { name: 'Hong Kong', lat: 22.32, lon: 114.17 }, { name: 'Seoul', lat: 37.57, lon: 126.98 },
  { name: 'Shanghai', lat: 31.23, lon: 121.47 }, { name: 'Bangkok', lat: 13.76, lon: 100.5 },
  { name: 'Auckland', lat: -36.85, lon: 174.76 }, { name: 'Honolulu', lat: 21.31, lon: -157.86 },
]

// mulberry32: tiny seeded PRNG so every run sends the same sequence
function seededRandom(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function buildRequestPlan(count: number, seed: number): LoadCity[] {
  const weights = CITIES.map((_, i) => (i < 10 ? 6 : 1)) // 10×6 = 60, 40×1 = 40
  const total = weights.reduce((a, b) => a + b, 0)
  const random = seededRandom(seed)
  return Array.from({ length: count }, () => {
    let r = random() * total
    for (let i = 0; i < CITIES.length; i++) {
      r -= weights[i]
      if (r < 0) return CITIES[i]
    }
    return CITIES[CITIES.length - 1]
  })
}

interface Stats { requests: number; hits: number; coalesced: number; upstreamCalls: number }

async function main() {
  const baseUrl = process.env.BASE_URL ?? 'http://localhost:3000'
  const count = Number(process.env.REQUESTS ?? 1000)
  const seed = Number(process.env.SEED ?? 42)
  const concurrency = Number(process.env.CONCURRENCY ?? 10)

  const getStats = async (): Promise<Stats> => (await fetch(`${baseUrl}/api/stats`)).json()
  const before = await getStats()
  const queue = buildRequestPlan(count, seed)
  let failed = 0

  const started = Date.now()
  await Promise.all(
    Array.from({ length: concurrency }, async () => {
      for (let city = queue.shift(); city; city = queue.shift()) {
        const res = await fetch(`${baseUrl}/api/forecast?lat=${city.lat}&lon=${city.lon}`)
        if (!res.ok) failed++
        await res.arrayBuffer()
      }
    }),
  )
  const after = await getStats()

  const requests = after.requests - before.requests
  const upstream = after.upstreamCalls - before.upstreamCalls
  const saved = requests - upstream
  console.log(`requests        ${requests}  (${failed} failed, ${Date.now() - started} ms, concurrency ${concurrency})`)
  console.log(`cache hits      ${after.hits - before.hits}`)
  console.log(`coalesced       ${after.coalesced - before.coalesced}  (shared an in-flight fetch)`)
  console.log(`upstream calls  ${upstream}`)
  console.log(`calls saved     ${saved}`)
  console.log(`saved           ${((saved / requests) * 100).toFixed(1)}%`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error(err)
    process.exit(1)
  })
}
