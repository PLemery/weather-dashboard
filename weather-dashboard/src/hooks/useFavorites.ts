'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import type { City } from '../types/weather'
import { normalizeSyncCode } from '../lib/syncCode'

const CITIES_KEY = 'weather-dashboard-cities'
const CODE_KEY = 'weather-dashboard-sync-code'
const PUSH_DELAY_MS = 500

export type LinkResult = 'ok' | 'invalid' | 'not-found' | 'error'

export function isSameCity(a: City, b: City): boolean {
  return a.name === b.name && a.country === b.country && a.admin1 === b.admin1
}

function readLocalCode(): string | null {
  return typeof window === 'undefined' ? null : localStorage.getItem(CODE_KEY)
}

function readLocalCities(): City[] {
  if (typeof window === 'undefined') return []
  try {
    const parsed = JSON.parse(localStorage.getItem(CITIES_KEY) ?? '[]')
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

/**
 * Favorite cities, local-first: localStorage answers instantly and keeps working
 * offline, while the server copy (keyed by a sync code) makes them follow the
 * person to other devices.
 */
export function useFavorites() {
  // localStorage is read during the first render: the app renders in the browser only.
  const [initial] = useState(() => ({ cities: readLocalCities(), code: readLocalCode() }))
  const [cities, setCities] = useState<City[]>(initial.cities)
  const [syncCode, setSyncCode] = useState<string | null>(initial.code)
  const [offline, setOffline] = useState(false)

  const citiesRef = useRef<City[]>(initial.cities)
  const codeRef = useRef<string | null>(initial.code)
  const loadingRef = useRef(true)
  const addedWhileLoading = useRef<City[]>([])
  const pushTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const started = useRef(false)

  const commit = useCallback((next: City[]) => {
    citiesRef.current = next
    setCities(next)
    localStorage.setItem(CITIES_KEY, JSON.stringify(next))
  }, [])

  const adoptCode = useCallback((code: string) => {
    codeRef.current = code
    setSyncCode(code)
    localStorage.setItem(CODE_KEY, code)
  }, [])

  const push = useCallback(async () => {
    const code = codeRef.current
    if (!code) return
    try {
      const res = await fetch('/api/favorites', {
        method: 'PUT',
        headers: { 'content-type': 'application/json', 'x-sync-code': code },
        body: JSON.stringify(citiesRef.current),
      })
      setOffline(!res.ok)
    } catch {
      setOffline(true)
    }
  }, [])

  const schedulePush = useCallback(() => {
    if (loadingRef.current) return // the initial load pushes the merged list itself
    clearTimeout(pushTimer.current)
    pushTimer.current = setTimeout(push, PUSH_DELAY_MS)
  }, [push])

  useEffect(() => {
    if (started.current) return // StrictMode runs effects twice; load once
    started.current = true
    const savedCode = codeRef.current

    const load = async () => {
      let serverList: City[] | null = null
      if (savedCode) {
        const res = await fetch('/api/favorites', { headers: { 'x-sync-code': savedCode } })
        if (res.ok) serverList = await res.json()
        else if (res.status !== 404) throw new Error(`Favorites API error: ${res.status}`)
      }

      if (serverList) {
        // The server wins, but keep anything added on this page while it loaded.
        const extra = addedWhileLoading.current.filter((c) => !serverList.some((s) => isSameCity(s, c)))
        commit([...serverList, ...extra])
        loadingRef.current = false
        if (extra.length > 0) await push()
        return
      }

      // No profile yet (or it was deleted): create one and upload this device's list.
      const res = await fetch('/api/profile', { method: 'POST' })
      if (!res.ok) throw new Error(`Profile API error: ${res.status}`)
      adoptCode((await res.json()).code)
      loadingRef.current = false
      await push()
    }

    load()
      .catch(() => setOffline(true))
      .finally(() => {
        loadingRef.current = false
      })
  }, [commit, adoptCode, push])

  useEffect(() => () => clearTimeout(pushTimer.current), [])

  const add = useCallback((city: City): City => {
    const existing = citiesRef.current.find((c) => isSameCity(c, city))
    if (existing) return existing
    if (loadingRef.current) addedWhileLoading.current.push(city)
    commit([...citiesRef.current, city])
    schedulePush()
    return city
  }, [commit, schedulePush])

  const remove = useCallback((id: string) => {
    commit(citiesRef.current.filter((c) => c.id !== id))
    schedulePush()
  }, [commit, schedulePush])

  const linkCode = useCallback(async (input: string): Promise<LinkResult> => {
    const code = normalizeSyncCode(input)
    if (!code) return 'invalid'
    try {
      const res = await fetch('/api/favorites', { headers: { 'x-sync-code': code } })
      if (res.status === 404) return 'not-found'
      if (!res.ok) return 'error'
      const list: City[] = await res.json()
      clearTimeout(pushTimer.current)
      adoptCode(code)
      commit(list)
      setOffline(false)
      return 'ok'
    } catch {
      return 'error'
    }
  }, [adoptCode, commit])

  return { cities, add, remove, syncCode, linkCode, offline }
}
