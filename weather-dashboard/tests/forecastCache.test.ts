// @vitest-environment node
import { describe, it, expect, vi } from 'vitest'
import { createForecastCache } from '../src/lib/forecastCache'
import { makeWeatherData } from './fixtures/openMeteo'

function setup(ttlMs = 1000) {
  let clock = 0
  const fetcher = vi.fn(async () => makeWeatherData())
  const cache = createForecastCache({ fetcher, ttlMs, now: () => clock })
  return { cache, fetcher, advance: (ms: number) => { clock += ms } }
}

describe('createForecastCache', () => {
  it('serves a second request within the TTL from cache', async () => {
    const { cache, fetcher } = setup()
    expect((await cache.get(41.88, -87.63)).status).toBe('MISS')
    expect((await cache.get(41.88, -87.63)).status).toBe('HIT')
    expect(fetcher).toHaveBeenCalledTimes(1)
  })

  it('refetches once the TTL has passed', async () => {
    const { cache, fetcher, advance } = setup(1000)
    await cache.get(41.88, -87.63)
    advance(1001)
    expect((await cache.get(41.88, -87.63)).status).toBe('MISS')
    expect(fetcher).toHaveBeenCalledTimes(2)
  })

  it('shares one entry between coordinates that round to the same 2 decimals', async () => {
    const { cache, fetcher } = setup()
    await cache.get(40.7128, -74.006)
    expect((await cache.get(40.7131, -74.0059)).status).toBe('HIT')
    expect(fetcher).toHaveBeenCalledTimes(1)
  })

  it('does not cache a failed fetch', async () => {
    const { cache, fetcher } = setup()
    fetcher.mockRejectedValueOnce(new Error('boom'))
    await expect(cache.get(41.88, -87.63)).rejects.toThrow('boom')
    expect((await cache.get(41.88, -87.63)).status).toBe('MISS')
    expect(fetcher).toHaveBeenCalledTimes(2)
  })

  it('counts requests, hits and upstream calls', async () => {
    const { cache } = setup()
    await cache.get(1, 1)
    await cache.get(1, 1)
    await cache.get(1, 1)
    await cache.get(2, 2)
    expect(cache.stats()).toEqual({ requests: 4, hits: 2, coalesced: 0, upstreamCalls: 2, hitRate: 0.5 })
  })

  it('holds at most maxEntries locations, dropping the oldest first', async () => {
    let clock = 0
    const fetcher = vi.fn(async () => makeWeatherData())
    const cache = createForecastCache({ fetcher, maxEntries: 2, now: () => clock++ })
    await cache.get(1, 1)
    await cache.get(2, 2)
    await cache.get(3, 3)
    expect(cache.size()).toBe(2)
    expect((await cache.get(3, 3)).status).toBe('HIT')
    expect((await cache.get(1, 1)).status).toBe('MISS')
  })

  it('shares one upstream fetch between simultaneous requests for the same location', async () => {
    const { cache, fetcher } = setup()
    const results = await Promise.all([cache.get(5, 5), cache.get(5, 5), cache.get(5.001, 5)])
    expect(fetcher).toHaveBeenCalledTimes(1)
    expect(results.map((r) => r.status)).toEqual(['MISS', 'COALESCED', 'COALESCED'])
    expect(cache.stats()).toEqual({ requests: 3, hits: 0, coalesced: 2, upstreamCalls: 1, hitRate: 0.667 })
  })

  it('rejects every waiter when a shared fetch fails, then lets the next request retry', async () => {
    const { cache, fetcher } = setup()
    fetcher.mockRejectedValueOnce(new Error('boom'))
    const results = await Promise.allSettled([cache.get(6, 6), cache.get(6, 6)])
    expect(results.map((r) => r.status)).toEqual(['rejected', 'rejected'])
    expect((await cache.get(6, 6)).status).toBe('MISS')
    expect(fetcher).toHaveBeenCalledTimes(2)
  })

  it('reports a hit rate of 0 before any request', () => {
    expect(setup().cache.stats().hitRate).toBe(0)
  })
})
