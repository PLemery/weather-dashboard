// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { buildRequestPlan, CITIES } from '../scripts/loadtest'

describe('buildRequestPlan', () => {
  it('draws from a list of 50 cities', () => {
    expect(CITIES).toHaveLength(50)
    expect(new Set(CITIES.map((c) => `${c.lat},${c.lon}`)).size).toBe(50)
  })

  it('returns the requested number of requests', () => {
    expect(buildRequestPlan(1000, 42)).toHaveLength(1000)
  })

  it('is identical for the same seed and different for another seed', () => {
    expect(buildRequestPlan(200, 7)).toEqual(buildRequestPlan(200, 7))
    expect(buildRequestPlan(200, 7)).not.toEqual(buildRequestPlan(200, 8))
  })

  it('sends roughly 60% of requests to the 10 most popular cities', () => {
    const top10 = new Set(CITIES.slice(0, 10).map((c) => c.name))
    const share = buildRequestPlan(10_000, 1).filter((c) => top10.has(c.name)).length / 10_000
    expect(share).toBeGreaterThan(0.57)
    expect(share).toBeLessThan(0.63)
  })
})
