import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor, act } from '@testing-library/react'
import { useFavorites } from '../src/hooks/useFavorites'
import type { City } from '../src/types/weather'

const CITIES_KEY = 'weather-dashboard-cities'
const CODE_KEY = 'weather-dashboard-sync-code'
const city = (name: string): City => ({ id: `id-${name}`, name, latitude: 1, longitude: 2, country: 'US' })

// Fake server: profiles keyed by code; records every call
let server: Map<string, City[]>
let calls: { method: string; url: string; body?: unknown }[]

function installFetch() {
  global.fetch = vi.fn(async (url: RequestInfo | URL, init?: RequestInit) => {
    const method = init?.method ?? 'GET'
    const body = init?.body ? JSON.parse(String(init.body)) : undefined
    calls.push({ method, url: String(url), body })
    const code = new Headers(init?.headers).get('x-sync-code') ?? ''
    if (url === '/api/profile' && method === 'POST') {
      server.set('NEW0-CODE', [])
      return Response.json({ code: 'NEW0-CODE' }, { status: 201 })
    }
    if (!server.has(code)) return Response.json({ error: 'Unknown sync code' }, { status: 404 })
    if (method === 'GET') return Response.json(server.get(code))
    server.set(code, body)
    return new Response(null, { status: 204 })
  }) as typeof fetch
}

beforeEach(() => {
  localStorage.clear()
  server = new Map()
  calls = []
  installFetch()
})

describe('useFavorites', () => {
  it('first run uploads existing local cities to a new profile', async () => {
    localStorage.setItem(CITIES_KEY, JSON.stringify([city('Paris'), city('Oslo')]))
    const { result } = renderHook(() => useFavorites())

    await waitFor(() => expect(result.current.syncCode).toBe('NEW0-CODE'))
    await waitFor(() => expect(server.get('NEW0-CODE')).toEqual([city('Paris'), city('Oslo')]))
    expect(result.current.cities.map((c) => c.name)).toEqual(['Paris', 'Oslo'])
    expect(localStorage.getItem(CODE_KEY)).toBe('NEW0-CODE')
  })

  it('with a saved code, the server list replaces the local one', async () => {
    localStorage.setItem(CODE_KEY, 'K7QM-3XRD')
    localStorage.setItem(CITIES_KEY, JSON.stringify([city('Stale')]))
    server.set('K7QM-3XRD', [city('Tokyo')])
    const { result } = renderHook(() => useFavorites())

    await waitFor(() => expect(result.current.cities.map((c) => c.name)).toEqual(['Tokyo']))
    expect(JSON.parse(localStorage.getItem(CITIES_KEY)!)[0].name).toBe('Tokyo')
    expect(calls.some((c) => c.method === 'PUT')).toBe(false)
  })

  it('keeps a city added while the server list was still loading', async () => {
    localStorage.setItem(CODE_KEY, 'K7QM-3XRD')
    server.set('K7QM-3XRD', [city('Tokyo')])
    const { result } = renderHook(() => useFavorites())
    act(() => { result.current.add(city('Columbus')) })

    await waitFor(() => expect(result.current.cities.map((c) => c.name)).toEqual(['Tokyo', 'Columbus']))
    await waitFor(() => expect(server.get('K7QM-3XRD')!.map((c) => c.name)).toEqual(['Tokyo', 'Columbus']))
  })

  it('add returns the existing entry for a city already saved', async () => {
    localStorage.setItem(CITIES_KEY, JSON.stringify([city('Paris')]))
    const { result } = renderHook(() => useFavorites())
    await waitFor(() => expect(result.current.syncCode).not.toBeNull())

    let returned: City | undefined
    act(() => { returned = result.current.add({ ...city('Paris'), id: 'other-id' }) })
    expect(returned!.id).toBe('id-Paris')
    expect(result.current.cities).toHaveLength(1)
  })

  it('pushes adds and removes to the server after a short delay', async () => {
    const { result } = renderHook(() => useFavorites())
    await waitFor(() => expect(result.current.syncCode).toBe('NEW0-CODE'))

    act(() => { result.current.add(city('Lima')) })
    act(() => { result.current.add(city('Quito')) })
    act(() => { result.current.remove('id-Lima') })
    await waitFor(() => expect(server.get('NEW0-CODE')!.map((c) => c.name)).toEqual(['Quito']))
    expect(JSON.parse(localStorage.getItem(CITIES_KEY)!).map((c: City) => c.name)).toEqual(['Quito'])
  })

  it('linkCode rejects a malformed code without calling the server', async () => {
    const { result } = renderHook(() => useFavorites())
    await waitFor(() => expect(result.current.syncCode).not.toBeNull())
    const before = calls.length
    expect(await result.current.linkCode('bad')).toBe('invalid')
    expect(calls.length).toBe(before)
  })

  it('linkCode with an unknown code leaves the list and code unchanged', async () => {
    localStorage.setItem(CITIES_KEY, JSON.stringify([city('Paris')]))
    const { result } = renderHook(() => useFavorites())
    await waitFor(() => expect(result.current.syncCode).toBe('NEW0-CODE'))

    let outcome = ''
    await act(async () => { outcome = await result.current.linkCode('ZZZZ-ZZZZ') })
    expect(outcome).toBe('not-found')
    expect(result.current.syncCode).toBe('NEW0-CODE')
    expect(result.current.cities.map((c) => c.name)).toEqual(['Paris'])
  })

  it('linkCode with a known code switches to that profile and its list', async () => {
    server.set('K7QM-3XRD', [city('Seoul')])
    const { result } = renderHook(() => useFavorites())
    await waitFor(() => expect(result.current.syncCode).toBe('NEW0-CODE'))

    let outcome = ''
    await act(async () => { outcome = await result.current.linkCode('k7qm 3xrd') })
    expect(outcome).toBe('ok')
    expect(result.current.syncCode).toBe('K7QM-3XRD')
    expect(result.current.cities.map((c) => c.name)).toEqual(['Seoul'])
    expect(localStorage.getItem(CODE_KEY)).toBe('K7QM-3XRD')
  })

  it('works locally and reports offline when the server is unreachable', async () => {
    global.fetch = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'))
    localStorage.setItem(CITIES_KEY, JSON.stringify([city('Paris')]))
    const { result } = renderHook(() => useFavorites())

    await waitFor(() => expect(result.current.offline).toBe(true))
    act(() => { result.current.add(city('Oslo')) })
    act(() => { result.current.remove('id-Paris') })
    expect(result.current.cities.map((c) => c.name)).toEqual(['Oslo'])
    expect(JSON.parse(localStorage.getItem(CITIES_KEY)!).map((c: City) => c.name)).toEqual(['Oslo'])
  })
})
