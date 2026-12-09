// @vitest-environment node
import { describe, it, expect, vi, afterEach } from 'vitest'
import { fetchForecast } from '../src/lib/openMeteo'
import { MOCK_API_RESPONSE } from './fixtures/openMeteo'

afterEach(() => vi.restoreAllMocks())

describe('fetchForecast', () => {
  it('requests the forecast endpoint for the given coordinates', async () => {
    const spy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json(MOCK_API_RESPONSE))
    await fetchForecast(51.5, -0.12)
    const url = new URL(String(spy.mock.calls[0][0]))
    expect(url.origin + url.pathname).toBe('https://api.open-meteo.com/v1/forecast')
    expect(url.searchParams.get('latitude')).toBe('51.5')
    expect(url.searchParams.get('longitude')).toBe('-0.12')
    expect(url.searchParams.get('forecast_days')).toBe('7')
  })

  it('maps the raw response into WeatherData', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json(MOCK_API_RESPONSE))
    const data = await fetchForecast(51.5, -0.12)
    expect(data.current.temperature).toBe(15)
    expect(data.current.humidity).toBe(72)
    expect(data.forecast).toHaveLength(7)
    expect(data.forecast[1]).toEqual({ date: '2026-03-12', weatherCode: 61, tempMax: 14, tempMin: 9, precipitationProbability: 70 })
    expect(data.hourly).toHaveLength(24)
  })

  it('rejects with the status when the API returns 503', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('down', { status: 503 }))
    await expect(fetchForecast(51.5, -0.12)).rejects.toThrow('Weather API error: 503')
  })

  it('rejects when the response shape is unexpected', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({ error: true }))
    await expect(fetchForecast(51.5, -0.12)).rejects.toThrow('Unexpected response shape')
  })
})
