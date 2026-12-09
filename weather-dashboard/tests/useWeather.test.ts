import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { useWeather } from '../src/hooks/useWeather'
import type { City } from '../src/types/weather'
import { makeWeatherData } from './fixtures/openMeteo'

const MOCK_CITY: City = {
  id: 'test-id',
  name: 'London',
  latitude: 51.5,
  longitude: -0.12,
  country: 'United Kingdom',
}

describe('useWeather', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('returns null data and no loading when city is null', () => {
    const { result } = renderHook(() => useWeather(null))
    expect(result.current.data).toBeNull()
    expect(result.current.loading).toBe(false)
    expect(result.current.error).toBeNull()
  })

  it('fetches the city forecast from /api/forecast', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => makeWeatherData(15),
    } as Response)

    const { result } = renderHook(() => useWeather(MOCK_CITY))
    expect(result.current.loading).toBe(true)

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.data).not.toBeNull()
    expect(global.fetch).toHaveBeenCalledWith('/api/forecast?lat=51.5&lon=-0.12')
    expect(result.current.data!.current.temperature).toBe(15)
    expect(result.current.error).toBeNull()
  })

  it('sets error on fetch failure', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
    } as Response)

    const { result } = renderHook(() => useWeather(MOCK_CITY))
    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.error).toBeTruthy()
    expect(result.current.data).toBeNull()
  })
})
