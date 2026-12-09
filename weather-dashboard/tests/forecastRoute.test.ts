// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { makeWeatherData } from './fixtures/openMeteo'

const fetchForecast = vi.fn()
vi.mock('../src/lib/openMeteo', () => ({ fetchForecast: (...a: unknown[]) => fetchForecast(...a) }))

const { GET } = await import('../app/api/forecast/route')
const { GET: getStats } = await import('../app/api/stats/route')

const call = (qs: string) => GET(new Request(`http://localhost/api/forecast?${qs}`))

beforeEach(() => {
  fetchForecast.mockReset()
  fetchForecast.mockResolvedValue(makeWeatherData(21))
})

describe('GET /api/forecast', () => {
  it('returns WeatherData with X-Cache MISS, then HIT', async () => {
    const first = await call('lat=10&lon=20')
    expect(first.status).toBe(200)
    expect(first.headers.get('X-Cache')).toBe('MISS')
    expect((await first.json()).current.temperature).toBe(21)

    const second = await call('lat=10&lon=20')
    expect(second.headers.get('X-Cache')).toBe('HIT')
    expect(fetchForecast).toHaveBeenCalledTimes(1)
  })

  it.each([
    ['lat=abc&lon=20'],
    ['lat=91&lon=20'],
    ['lat=10&lon=-181'],
    ['lat=&lon=20'],
    ['lon=20'],
  ])('rejects %s with 400', async (qs) => {
    const res = await call(qs)
    expect(res.status).toBe(400)
    expect(fetchForecast).not.toHaveBeenCalled()
  })

  it('returns 502 when the weather service fails', async () => {
    fetchForecast.mockRejectedValue(new Error('Weather API error: 503'))
    const res = await call('lat=11&lon=21')
    expect(res.status).toBe(502)
    expect(await res.json()).toEqual({ error: 'Weather service unavailable' })
  })

  it('marks simultaneous requests for an uncached location as COALESCED', async () => {
    const [a, b] = await Promise.all([call('lat=13&lon=23'), call('lat=13&lon=23')])
    expect([a.headers.get('X-Cache'), b.headers.get('X-Cache')]).toEqual(['MISS', 'COALESCED'])
    expect(fetchForecast).toHaveBeenCalledTimes(1)
  })
})

describe('GET /api/stats', () => {
  it('reports the counters of the shared forecast cache', async () => {
    const before = await (await getStats()).json()
    await call('lat=12&lon=22')
    await call('lat=12&lon=22')
    const after = await (await getStats()).json()
    expect(after.requests - before.requests).toBe(2)
    expect(after.hits - before.hits).toBe(1)
    expect(after.upstreamCalls - before.upstreamCalls).toBe(1)
  })
})
